import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasBlockingSubscription, trialEligibility } from "@/lib/subscription";
import { z } from "zod";
import { logError } from "@/lib/error-logger";
import {
  createAsaasCustomer,
  createAsaasPixPayment,
  createAsaasCardPayment,
  createAsaasSubscription,
  createAsaasPixSubscription,
  pixMensalRecorrente,
  cancelAsaasSubscription,
  asaasPaymentApproved,
  asaasPaymentRefused,
} from "@/lib/payments/asaas";
import { grantAccess } from "@/lib/entitlements";
import { decryptCpf } from "@/lib/crypto/cpf";
import { captureBuyerSnapshot } from "@/lib/crypto/buyer-snapshot";
import { ciclosDoCupom } from "@/lib/promocoes";
import { motivoCupomRecusado, falharPedidoPendente, MENSAGEM_CUPOM } from "@/lib/cupom-exclusivo";
import { TESTE_CARTAO, datasDoTesteCartao, ativarTesteCartao, pedidoTesteCartaoPendente } from "@/lib/teste-cartao";
import { saveOrderTracking, trackTrialStart } from "@/lib/meta/capi";

// A análise antifraude do Asaas pode levar até ~48h.
const ANALISE_JANELA_MS = 48 * 60 * 60 * 1000;

const baseSchema = z.object({
  productId: z.string(),
  method: z.enum(["pix", "card"]),
  ambassadorCode: z.string().optional(),
  couponCode: z.string().optional(),
  installments: z.number().int().min(1).max(12).optional(),
});

const cardSchema = baseSchema.extend({
  method: z.literal("card"),
  card: z.object({
    holderName: z.string().min(1),
    number: z.string().min(13).max(19).transform((v) => v.replace(/\s/g, "")),
    expiryMonth: z.string().length(2),
    expiryYear: z.string().min(2).max(4),
    ccv: z.string().min(3).max(4),
  }),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const body = await req.json();
  const base = baseSchema.safeParse(body);
  if (!base.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const [product, user] = await Promise.all([
    db.product.findUnique({ where: { id: base.data.productId, active: true } }),
    db.user.findUnique({
      where: { id: session.user.id },
      select: { cpf: true, name: true, email: true, phone: true, cep: true },
    }),
  ]);

  if (!product) return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 });
  if (!user?.cpf) {
    return NextResponse.json(
      { error: "CPF é necessário para emitir a nota fiscal.", code: "CPF_REQUIRED" },
      { status: 400 }
    );
  }

  if (product.type === "SUBSCRIPTION") {
    const isAnnual = product.slug === "assinatura-anual";
    // Mensal só no cartão (assinatura recorrente). Pix fica para o anual.
    if (!isAnnual && base.data.method === "pix" && !pixMensalRecorrente()) {
      return NextResponse.json({ error: "O plano mensal é válido apenas no cartão de crédito. No Pix, escolha o plano anual." }, { status: 400 });
    }
    if (await hasBlockingSubscription(session.user.id, isAnnual ? "ANNUAL" : "MONTHLY")) {
      return NextResponse.json({ error: "Você já possui esta assinatura ativa." }, { status: 409 });
    }
  }

  // Celular do titular: o Asaas recusa pagamento único no cartão (anual, curso, ebook)
  // sem telefone ("Informe o número de contato com DDD do titular do cartão").
  // Quem não tem celular no cadastro o informa no formulário do cartão; salvamos aqui.
  if (base.data.method === "card" && !user.phone) {
    const informado = typeof body?.phone === "string" ? body.phone.replace(/\D/g, "") : "";
    if (informado.length === 10 || informado.length === 11) {
      await db.user.update({ where: { id: session.user.id }, data: { phone: informado } });
      user.phone = informado;
    } else {
      const recorrente = product.type === "SUBSCRIPTION" && product.slug !== "assinatura-anual";
      if (!recorrente && body?.trial !== true) {
        return NextResponse.json(
          { error: "Informe o celular com DDD do titular do cartão.", code: "PHONE_REQUIRED" },
          { status: 400 }
        );
      }
    }
  }

  // Teste grátis com cartão (lib/teste-cartao.ts): nada cobrado hoje, mensal no 8º dia
  if (body?.trial === true) {
    return iniciarTesteCartao(req, body, { product, user, userId: session.user.id, email: session.user.email! });
  }

  // Cartão já cobrado e retido na análise antifraude: sem acesso liberado, o aluno
  // tentava de novo e cada tentativa virava uma cobrança aprovada horas depois
  // (caso de 04/12/2026: 4 mensalidades no mesmo cartão). Enquanto houver uma
  // cobrança em análise, não abrimos outra — nem por Pix.
  const emAnalise = await db.order.findFirst({
    where: {
      userId: session.user.id,
      status: "PENDING",
      paymentMethod: "credit_card",
      createdAt: { gte: new Date(Date.now() - ANALISE_JANELA_MS) },
      items: {
        some: product.type === "SUBSCRIPTION" ? { product: { type: "SUBSCRIPTION" } } : { productId: product.id },
      },
    },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });
  if (emAnalise) {
    return NextResponse.json(
      {
        error:
          "Seu pagamento anterior está em análise pelo banco. Não é preciso pagar de novo: você recebe um e-mail assim que for aprovado.",
        code: "PAYMENT_IN_ANALYSIS",
        orderId: emAnalise.id,
      },
      { status: 409 }
    );
  }

  const code = base.data.ambassadorCode?.trim().toUpperCase() || undefined;
  if (code) {
    const amb = await db.user.findUnique({
      where: { ambassadorCode: code, isAmbassador: true },
      select: { id: true },
    });
    if (!amb) {
      return NextResponse.json(
        { error: "Código de embaixador inválido.", code: "INVALID_AMBASSADOR_CODE" },
        { status: 400 }
      );
    }
  }

  const couponCode = base.data.couponCode?.trim().toUpperCase() || undefined;
  let couponId: string | undefined;
  let discountCents = 0;

  if (couponCode) {
    const coupon = await db.coupon.findUnique({
      where: { code: couponCode },
      include: { products: { select: { id: true } } },
    });
    if (!coupon || !coupon.active) {
      return NextResponse.json({ error: "Cupom inválido ou inativo.", code: "INVALID_COUPON" }, { status: 400 });
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json({ error: "Este cupom expirou.", code: "INVALID_COUPON" }, { status: 400 });
    }
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ error: "Este cupom já atingiu o limite de usos.", code: "INVALID_COUPON" }, { status: 400 });
    }
    if (coupon.products.length > 0 && !coupon.products.some((p) => p.id === product.id)) {
      return NextResponse.json({ error: "Este cupom não é válido para este produto.", code: "INVALID_COUPON" }, { status: 400 });
    }
    if (coupon.minValueCents && product.priceCents < coupon.minValueCents) {
      return NextResponse.json({ error: "Valor mínimo não atingido para este cupom.", code: "INVALID_COUPON" }, { status: 400 });
    }
    const recusa = await motivoCupomRecusado(couponCode, { id: session.user.id, email: user.email });
    if (recusa) {
      return NextResponse.json({ error: MENSAGEM_CUPOM[recusa], code: "INVALID_COUPON" }, { status: 400 });
    }
    discountCents =
      coupon.discountType === "PERCENT"
        ? Math.round((product.priceCents * coupon.discountValue) / 100)
        : coupon.discountValue;
    discountCents = Math.min(discountCents, product.priceCents);
    couponId = coupon.id;
    // Desconto recorrente (ex.: Black Week no mensal) só existe no cartão: no Pix
    // não há assinatura para manter o preço pelos 12 meses.
    if (ciclosDoCupom(couponCode) && product.slug === "assinatura-mensal" && base.data.method === "pix" && !pixMensalRecorrente()) {
      return NextResponse.json({ error: "Esta oferta do plano mensal é válida apenas no cartão de crédito.", code: "INVALID_COUPON" }, { status: 400 });
    }
  }

  const finalPriceCents = product.priceCents - discountCents;

  let orderId: string | undefined;
  try {
    const buyerSnapshot = await captureBuyerSnapshot(session.user.id);
    const [order] = await db.$transaction([
      db.order.create({
        data: {
          userId: session.user.id,
          provider: "ASAAS",
          providerRef: "pending",
          totalCents: finalPriceCents,
          currency: product.currency,
          ambassadorCode: code,
          couponId,
          couponCode,
          discountCents: discountCents > 0 ? discountCents : undefined,
          buyerSnapshot,
          items: { create: [{ productId: product.id, priceCents: product.priceCents }] },
        },
      }),
      ...(couponId
        ? [db.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } })]
        : []),
    ]);
    orderId = order.id;

    if (finalPriceCents === 0) {
      await db.order.update({
        where: { id: order.id },
        data: { status: "PAID", providerRef: `coupon-free-${order.id}`, paidAt: new Date(), paymentMethod: "coupon" },
      });
      if (product.type !== "SUBSCRIPTION") {
        await grantAccess(session.user.id, product.id, order.id);
      }
      return NextResponse.json({ orderId: order.id, status: "confirmed" });
    }

    await saveOrderTracking(order.id);

    const userCpfPlain = decryptCpf(user.cpf) ?? "";
    if (!userCpfPlain) {
      await falharPedidoPendente(order.id);
      return NextResponse.json({ error: "CPF não pôde ser lido", code: "CPF_REQUIRED" }, { status: 422 });
    }
    const customerId = await createAsaasCustomer({
      name: user.name ?? session.user.name ?? "Cliente",
      email: session.user.email!,
      cpfCnpj: userCpfPlain,
      externalReference: session.user.id,
    });

    // Mensal no Pix com cobrança recorrente (só com a chave ligada)
    if (
      base.data.method === "pix" &&
      product.type === "SUBSCRIPTION" &&
      product.slug !== "assinatura-anual" &&
      pixMensalRecorrente()
    ) {
      const pixSub = await createAsaasPixSubscription({
        customerId,
        orderId: order.id,
        valueCents: finalPriceCents,
      });
      await db.order.update({ where: { id: order.id }, data: { providerRef: pixSub.paymentId } });
      return NextResponse.json({ orderId: order.id, qrCodeBase64: pixSub.qrCodeBase64, pixCode: pixSub.pixCode });
    }

    if (base.data.method === "pix") {
      const pix = await createAsaasPixPayment({
        customerId,
        orderId: order.id,
        valueCents: finalPriceCents,
      });

      await db.order.update({
        where: { id: order.id },
        data: { providerRef: pix.paymentId },
      });

      return NextResponse.json({
        orderId: order.id,
        qrCodeBase64: pix.qrCodeBase64,
        pixCode: pix.pixCode,
      });
    }

    // Cartão
    const parsed = cardSchema.safeParse(body);
    if (!parsed.success) {
      await falharPedidoPendente(order.id);
      return NextResponse.json({ error: "Dados do cartão inválidos" }, { status: 400 });
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      req.headers.get("x-real-ip") ??
      "0.0.0.0";

    const cleanCep = user.cep?.replace(/\D/g, "") || undefined;
    const cardParams = {
      customerId,
      orderId: order.id,
      valueCents: finalPriceCents,
      card: parsed.data.card,
      holderInfo: {
        name: parsed.data.card.holderName,
        email: session.user.email!,
        cpfCnpj: userCpfPlain,
        phone: user.phone ?? undefined,
        postalCode: cleanCep && cleanCep.length === 8 ? cleanCep : undefined,
      },
      remoteIp: ip,
    };

    const installments = parsed.data.installments ?? 1;

    // Mensal: assinatura recorrente no cartão (renovação automática, sem parcelas).
    // Anual e produtos avulsos: pagamento único parcelado em até 12x — o anual não
    // renova sozinho; a renovação fica com os lembretes de vencimento.
    if (product.type === "SUBSCRIPTION" && product.slug !== "assinatura-anual") {
      const sub = await createAsaasSubscription({
        ...cardParams,
        cycle: "MONTHLY",
      });

      await db.order.update({
        where: { id: order.id },
        data: { providerRef: sub.subscriptionId, paymentMethod: "credit_card" },
      });

      if (sub.status === "ACTIVE" && asaasPaymentApproved(sub.firstPaymentStatus)) {
        return NextResponse.json({ orderId: order.id, status: "confirmed" });
      }

      if (sub.status !== "ACTIVE" || asaasPaymentRefused(sub.firstPaymentStatus)) {
        await cancelAsaasSubscription(sub.subscriptionId).catch(() => {});
        await falharPedidoPendente(order.id);
        return NextResponse.json(
          { error: sub.failReason ?? "Cartão recusado. Verifique os dados e tente novamente." },
          { status: 422 }
        );
      }

      // 1ª cobrança em análise antifraude: o acesso sai pelo webhook quando aprovar.
      return NextResponse.json({ orderId: order.id, status: "analysis" });
    }

    // Anual ou produto avulso (curso, ebook): pagamento único com parcelamento
    const payment = await createAsaasCardPayment({
      ...cardParams,
      installments,
    });

    await db.order.update({
      where: { id: order.id },
      data: { providerRef: payment.paymentId, paymentMethod: "credit_card" },
    });

    if (asaasPaymentApproved(payment.status)) {
      return NextResponse.json({ orderId: order.id, status: "confirmed" });
    }

    if (asaasPaymentRefused(payment.status)) {
      await falharPedidoPendente(order.id);
      return NextResponse.json(
        { error: payment.failReason ?? "Cartão recusado. Verifique os dados e tente novamente." },
        { status: 422 }
      );
    }

    return NextResponse.json({ orderId: order.id, status: "analysis" });
  } catch (err) {
    // Cartão recusado na criação (o Asaas responde com erro): o pedido não fica
    // PENDING para sempre.
    if (orderId) {
      await falharPedidoPendente(orderId, { providerRef: "pending" }).catch(() => {});
    }
    await logError({ route: "/api/checkout/asaas", method: "POST", error: err, userId: session.user.id });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao processar pagamento." },
      { status: 500 }
    );
  }
}

/**
 * Teste grátis de 7 dias com cartão: cria a assinatura mensal no Asaas com a 1ª cobrança
 * no 8º dia (nada é cobrado hoje) e libera o teste. O pedido fica PENDING (TESTE_CARTAO)
 * até a 1ª cobrança; o webhook do Asaas o marca como pago e cria a Subscription.
 */
async function iniciarTesteCartao(
  req: NextRequest,
  body: unknown,
  ctx: {
    product: { id: string; slug: string; priceCents: number; currency: string };
    user: { cpf: string | null; name: string | null; phone: string | null; cep: string | null };
    userId: string;
    email: string;
  }
) {
  const { product, user, userId, email } = ctx;
  if (product.slug !== "assinatura-mensal") {
    return NextResponse.json({ error: "O teste grátis vale para o plano mensal." }, { status: 400 });
  }
  const elig = await trialEligibility(userId);
  if (!elig.ok) {
    return NextResponse.json(
      { error: elig.reason === "used" ? "Você já usou o seu teste grátis. Para continuar, escolha um plano." : "Sua conta já tem acesso à plataforma.", code: "TRIAL_UNAVAILABLE" },
      { status: 409 }
    );
  }
  if (await pedidoTesteCartaoPendente(userId)) {
    return NextResponse.json({ error: "Seu teste grátis já está ativo.", code: "TRIAL_UNAVAILABLE" }, { status: 409 });
  }
  const parsed = cardSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Dados do cartão inválidos" }, { status: 400 });

  const userCpfPlain = decryptCpf(user.cpf) ?? "";
  if (!userCpfPlain) return NextResponse.json({ error: "CPF não pôde ser lido", code: "CPF_REQUIRED" }, { status: 422 });

  const code = parsed.data.ambassadorCode?.trim().toUpperCase() || undefined;
  const agora = new Date();
  const { dataCobranca } = datasDoTesteCartao(agora);

  let orderId: string | undefined;
  let asaasSubId: string | undefined;
  try {
    const buyerSnapshot = await captureBuyerSnapshot(userId);
    const order = await db.order.create({
      data: {
        userId,
        provider: "ASAAS",
        providerRef: "pending",
        totalCents: product.priceCents,
        currency: product.currency,
        paymentMethod: TESTE_CARTAO,
        ambassadorCode: code,
        buyerSnapshot,
        items: { create: [{ productId: product.id, priceCents: product.priceCents }] },
      },
    });
    orderId = order.id;

    const customerId = await createAsaasCustomer({
      name: user.name ?? "Cliente",
      email,
      cpfCnpj: userCpfPlain,
      externalReference: userId,
    });
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? req.headers.get("x-real-ip") ?? "0.0.0.0";
    const cleanCep = user.cep?.replace(/\D/g, "") || undefined;
    const sub = await createAsaasSubscription({
      customerId,
      orderId: order.id,
      valueCents: product.priceCents,
      cycle: "MONTHLY",
      firstDueDate: dataCobranca,
      card: parsed.data.card,
      holderInfo: {
        name: parsed.data.card.holderName,
        email,
        cpfCnpj: userCpfPlain,
        phone: user.phone ?? undefined,
        postalCode: cleanCep && cleanCep.length === 8 ? cleanCep : undefined,
      },
      remoteIp: ip,
    });
    asaasSubId = sub.subscriptionId;

    if (sub.status !== "ACTIVE") {
      await cancelAsaasSubscription(sub.subscriptionId).catch(() => {});
      await falharPedidoPendente(order.id);
      return NextResponse.json({ error: sub.failReason ?? "Cartão recusado. Verifique os dados e tente novamente." }, { status: 422 });
    }

    await db.order.update({ where: { id: order.id }, data: { providerRef: sub.subscriptionId } });

    if (!(await ativarTesteCartao(userId, agora))) {
      // Corrida (outra aba ativou o teste): não deixa uma cobrança futura sem teste correspondente
      await cancelAsaasSubscription(sub.subscriptionId).catch(() => {});
      await falharPedidoPendente(order.id);
      return NextResponse.json({ error: "Seu teste grátis já está ativo.", code: "TRIAL_UNAVAILABLE" }, { status: 409 });
    }
    await trackTrialStart(userId).catch(() => {});
    return NextResponse.json({ orderId: order.id, status: "trial", dataCobranca });
  } catch (err) {
    if (asaasSubId) await cancelAsaasSubscription(asaasSubId).catch(() => {});
    if (orderId) await falharPedidoPendente(orderId).catch(() => {});
    await logError({ route: "/api/checkout/asaas#teste", method: "POST", error: err, userId });
    return NextResponse.json({ error: err instanceof Error ? err.message : "Erro ao iniciar o teste." }, { status: 500 });
  }
}
