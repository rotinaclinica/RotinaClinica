import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { grantAccess } from "@/lib/entitlements";
import { grantAnnualBonus } from "@/lib/bonus-anual";
import { sendPurchaseConfirmation, sendNewSubscriberNotification, sendEbookSaleNotification, sendRefundNotification, sendDuplicateChargeAlert } from "@/lib/email";
import { logError } from "@/lib/error-logger";
import { createPendingInvoiceForOrder } from "@/lib/nfe";
import { processReferral } from "@/lib/referral";
import { cancelarTesteCartao, TESTE_CARTAO } from "@/lib/teste-cartao";
import { encerrarDescontoRetencao } from "@/lib/retencao";
import { verifyAsaasWebhook, updateAsaasSubscriptionValue, cancelAsaasSubscription } from "@/lib/payments/asaas";
import { ciclosDoCupom, diasBonusAnual } from "@/lib/promocoes";
import { falharPedidoPendente } from "@/lib/cupom-exclusivo";
import { captureBuyerSnapshot } from "@/lib/crypto/buyer-snapshot";
import { trackPurchase } from "@/lib/meta/capi";
import { sendCobrancaRecusada } from "@/lib/emails/cobranca-recusada";

async function endRecurringDiscountIfDone(orderId: string, asaasSubscriptionId: string, paidCents: number) {
  const original = await db.order.findUnique({
    where: { id: orderId },
    select: { userId: true, couponCode: true, createdAt: true, items: { select: { productId: true, product: { select: { priceCents: true } } } } },
  });
  const ciclos = ciclosDoCupom(original?.couponCode);
  const item = original?.items[0];
  if (!original || !ciclos || !item || paidCents >= item.product.priceCents) return;

  // Cobranças pagas desta assinatura: o pedido original + um pedido por renovação
  const pagas = await db.order.count({
    where: {
      userId: original.userId,
      provider: "ASAAS",
      status: "PAID",
      createdAt: { gte: original.createdAt },
      items: { some: { productId: item.productId } },
    },
  });
  if (pagas >= ciclos) {
    await updateAsaasSubscriptionValue(asaasSubscriptionId, item.product.priceCents);
  }
}

export async function POST(req: NextRequest) {
  const token = req.headers.get("asaas-access-token");
  if (!verifyAsaasWebhook(token)) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  const body = await req.json();
  const event: string = body.event ?? "";
  const payment = body.payment ?? {};
  const paymentId: string = payment.id ?? "";
  const orderId: string = payment.externalReference ?? "";
  const asaasSubscriptionId: string = payment.subscription ?? "";

  if (!paymentId) return NextResponse.json({ ok: true });

  // Idempotência: usa paymentId (sem evento) para que PAYMENT_RECEIVED e
  // PAYMENT_CONFIRMED não processem o mesmo pagamento duas vezes.
  const isPayment = event === "PAYMENT_RECEIVED" || event === "PAYMENT_CONFIRMED";
  const eventKey = isPayment ? `asaas_paid_${paymentId}` : `asaas_${event}_${paymentId}`;
  // Chaves legadas (antes de 13/09/2026) eram por evento; cartão recebe
  // PAYMENT_CONFIRMED na aprovação e PAYMENT_RECEIVED ~30 dias depois.
  const keys = isPayment
    ? [eventKey, `asaas_PAYMENT_CONFIRMED_${paymentId}`, `asaas_PAYMENT_RECEIVED_${paymentId}`]
    : [eventKey];
  const existing = await db.webhookEvent.findFirst({ where: { externalId: { in: keys } } });
  if (existing) return NextResponse.json({ ok: true });

  try {
    // 1ª cobrança do teste com cartão (8º dia) recusada, reprovada ou vencida: encerra a
    // assinatura no Asaas (sem nova tentativa de cobrança depois) e a pessoa segue a
    // sequência de "teste terminou". Ainda não há Subscription para avisar.
    if (
      orderId && asaasSubscriptionId &&
      (event === "PAYMENT_REPROVED_BY_RISK_ANALYSIS" || event === "PAYMENT_CREDIT_CARD_CAPTURE_REFUSED" || event === "PAYMENT_OVERDUE")
    ) {
      const pedidoTeste = await db.order.findFirst({ where: { id: orderId, status: "PENDING", paymentMethod: TESTE_CARTAO }, select: { id: true } });
      if (pedidoTeste) {
        await cancelAsaasSubscription(asaasSubscriptionId).catch(() => {});
        await falharPedidoPendente(pedidoTeste.id);
        return NextResponse.json({ ok: true });
      }
    }

    // Cartão reprovado pelo antifraude/captura depois da criação: libera o aluno
    // para tentar de novo (o checkout bloqueia nova compra com cobrança em análise).
    if (
      orderId &&
      (event === "PAYMENT_REPROVED_BY_RISK_ANALYSIS" || event === "PAYMENT_CREDIT_CARD_CAPTURE_REFUSED")
    ) {
      await falharPedidoPendente(orderId);
    }

    if (event === "PAYMENT_RECEIVED" || event === "PAYMENT_CONFIRMED") {
      await db.webhookEvent.create({ data: { provider: "ASAAS", externalId: eventKey } });

      // ── Renovação automática de assinatura recorrente ──────────────────────
      // Quando o Asaas cobra automaticamente (mês 2+), o payment.subscription
      // existe mas não há uma Order nova — apenas estendemos o período.
      if (asaasSubscriptionId) {
        const existingSub = await db.subscription.findUnique({
          where: { asaasSubscriptionId },
          include: { user: true },
        });
        if (existingSub) {
          const now = new Date();
          const base =
            existingSub.status === "ACTIVE" && existingSub.currentPeriodEnd > now
              ? new Date(existingSub.currentPeriodEnd)
              : new Date(now);
          const periodEnd = new Date(base);
          periodEnd.setDate(periodEnd.getDate() + (existingSub.plan === "ANNUAL" ? 365 : 30));

          await db.subscription.update({
            where: { asaasSubscriptionId },
            data: {
              status: "ACTIVE",
              currentPeriodStart: now,
              currentPeriodEnd: periodEnd,
              providerRef: paymentId,
              cancelledAt: null,
            },
          });

          // Cada cobrança recorrente vira um pedido próprio (PAID) para gerar a
          // nota fiscal da renovação — obrigação fiscal por pagamento recebido.
          // O pedido original (externalReference) fornece o produto.
          const renewalCents = Math.round((payment.value ?? 0) * 100);
          const alreadyRecorded = await db.order.findFirst({
            where: { provider: "ASAAS", providerRef: paymentId },
            select: { id: true },
          });
          if (!alreadyRecorded && renewalCents > 0) {
            const original = orderId
              ? await db.order.findUnique({ where: { id: orderId }, include: { items: true } })
              : null;
            const productId =
              original?.items[0]?.productId ??
              (await db.product.findFirst({
                where: { slug: existingSub.plan === "ANNUAL" ? "assinatura-anual" : "assinatura-mensal" },
                select: { id: true },
              }))?.id;

            if (productId) {
              const renewal = await db.order.create({
                data: {
                  userId: existingSub.userId,
                  status: "PAID",
                  provider: "ASAAS",
                  providerRef: paymentId,
                  totalCents: renewalCents,
                  paymentMethod: payment.billingType === "PIX" ? "pix" : "credit_card",
                  paidAt: new Date(),
                  buyerSnapshot:
                    (await captureBuyerSnapshot(existingSub.userId)) ?? original?.buyerSnapshot ?? null,
                  items: { create: { productId, priceCents: renewalCents } },
                },
              });
              await createPendingInvoiceForOrder(renewal.id).catch(() => {});
            }
          }

          // Desconto por tempo limitado (ex.: Black Week, 12 meses no mensal):
          // ao pagar a última cobrança com desconto, as próximas voltam ao preço cheio.
          if (existingSub.plan === "MONTHLY" && orderId) {
            await endRecurringDiscountIfDone(orderId, asaasSubscriptionId, renewalCents).catch((err) =>
              logError({ route: "/api/webhooks/asaas#promo", method: "POST", error: err })
            );
          }

          // Mensalidade com 50% de retenção paga: as próximas voltam ao preço cheio
          if (existingSub.plan === "MONTHLY") {
            await encerrarDescontoRetencao(existingSub.userId, asaasSubscriptionId, renewalCents).catch((err) =>
              logError({ route: "/api/webhooks/asaas#retencao", method: "POST", error: err })
            );
          }

          // Não envia email de boas-vindas na renovação, só na primeira compra
          return NextResponse.json({ ok: true });
        }
      }

      // ── Primeiro pagamento (criado via checkout) ────────────────────────────
      if (!orderId) return NextResponse.json({ ok: true });

      // Pedido já liberado por este pagamento (ou por outra parcela do mesmo
      // parcelamento — cada parcela chega como um payment próprio): não
      // reprocessa (evita estender assinatura e reenviar boas-vindas).
      const current = await db.order.findUnique({ where: { id: orderId } });
      if (current?.status === "PAID" && (current.providerRef === paymentId || payment.installment)) {
        return NextResponse.json({ ok: true });
      }

      // Cobrança recorrente de uma assinatura Asaas que a plataforma não acompanha
      // (o pedido de origem já está pago): sinal de assinatura duplicada esquecida
      // ativa no Asaas. Mantém o comportamento (estende o acesso), mas avisa o admin.
      const orphanRenewal = !!asaasSubscriptionId && current?.status === "PAID";
      let duplicateOf: string | null = null;

      const order = await db.order.update({
        where: { id: orderId },
        data: {
          status: "PAID",
          paidAt: new Date(),
          paymentMethod: payment.billingType === "PIX" ? "pix" : "credit_card",
          providerRef: paymentId,
        },
        include: { items: { include: { product: true } } },
      });

      const user = await db.user.findUnique({ where: { id: order.userId } });
      const now = new Date();

      for (const item of order.items) {
        await grantAccess(order.userId, item.productId, order.id);

        if (item.product.type === "SUBSCRIPTION") {
          const isAnnual = item.product.slug === "assinatura-anual";
          if (isAnnual) await grantAnnualBonus(order.userId, order.id);
          const existingSub = await db.subscription.findUnique({ where: { userId: order.userId } });
          // Já existe outra assinatura recorrente ativa: esta é uma 2ª assinatura no
          // Asaas (ex.: o aluno pagou de novo enquanto a 1ª estava em análise).
          // Não troca a assinatura registrada — senão a anterior fica cobrando sem
          // que a plataforma saiba.
          const isDuplicate =
            !!asaasSubscriptionId &&
            !!existingSub?.asaasSubscriptionId &&
            existingSub.asaasSubscriptionId !== asaasSubscriptionId &&
            existingSub.status === "ACTIVE" &&
            existingSub.currentPeriodEnd > now;
          if (isDuplicate || orphanRenewal) duplicateOf = existingSub?.asaasSubscriptionId ?? null;
          const base =
            existingSub && existingSub.status === "ACTIVE" && existingSub.currentPeriodEnd > now
              ? new Date(existingSub.currentPeriodEnd)
              : new Date(now);
          const periodEnd = new Date(base);
          periodEnd.setDate(periodEnd.getDate() + (isAnnual ? 365 + diasBonusAnual(order.createdAt) : 30));

          // Mensal recorrente que comprou o anual (pagamento único): o anual começa ao fim do
          // mês já pago e a cobrança mensal no Asaas é encerrada. Antes ela seguia ativa e
          // cada mensalidade estendia a assinatura (já registrada como anual) em 365 dias.
          const trocaMensalParaAnual = isAnnual && !asaasSubscriptionId && !!existingSub?.asaasSubscriptionId && existingSub.plan === "MONTHLY";
          if (trocaMensalParaAnual) {
            await cancelAsaasSubscription(existingSub!.asaasSubscriptionId!).catch((err) =>
              logError({ route: "/api/webhooks/asaas#mensal-para-anual", method: "POST", error: err })
            );
          }

          await db.subscription.upsert({
            where: { userId: order.userId },
            create: {
              userId: order.userId,
              plan: isAnnual ? "ANNUAL" : "MONTHLY",
              status: "ACTIVE",
              currentPeriodStart: now,
              currentPeriodEnd: periodEnd,
              provider: "ASAAS",
              providerRef: paymentId,
              asaasSubscriptionId: asaasSubscriptionId || null,
            },
            update: {
              plan: isAnnual ? "ANNUAL" : "MONTHLY",
              status: "ACTIVE",
              currentPeriodStart: now,
              currentPeriodEnd: periodEnd,
              provider: "ASAAS",
              providerRef: paymentId,
              asaasSubscriptionId: trocaMensalParaAnual ? null : isDuplicate ? undefined : asaasSubscriptionId || undefined,
              cancelledAt: null,
            },
          });
        }
      }

      if (orphanRenewal || duplicateOf) {
        await sendDuplicateChargeAlert({
          customerName: user?.name ?? "Cliente",
          customerEmail: user?.email ?? "—",
          orderId: order.id,
          paymentId,
          incomingSubscriptionId: asaasSubscriptionId,
          trackedSubscriptionId: duplicateOf,
          valueCents: Math.round((payment.value ?? 0) * 100),
          motivo: orphanRenewal
            ? "Chegou uma cobrança recorrente de uma assinatura do Asaas que não é a registrada na plataforma, para um pedido que já estava pago."
            : "Chegou o pagamento de uma nova assinatura mensal para um aluno que já tem outra assinatura recorrente ativa.",
        }).catch((err) => logError({ route: "/api/webhooks/asaas#duplicate", method: "POST", error: err }));
        // Não reenvia boas-vindas nem conta como novo assinante.
        await createPendingInvoiceForOrder(order.id).catch(() => {});
        return NextResponse.json({ ok: true });
      }

      if (user?.email) {
        const product = order.items[0]?.product;
        if (product) {
          await sendPurchaseConfirmation({
            to: user.email,
            customerName: user.name ?? "Cliente",
            productTitle: product.title,
            productType: product.type,
            dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
          }).catch(() => {});

          if (product.type === "SUBSCRIPTION") {
            const isAnnual = product.slug === "assinatura-anual";
            const method = payment.billingType === "PIX" ? "pix" : "asaas";
            await sendNewSubscriberNotification({
              customerName: user.name ?? "Cliente",
              customerEmail: user.email,
              paymentMethod: method,
              subscriptionPeriod: isAnnual ? "Anual (1 ano)" : "Mensal",
            }).catch(() => {});
          } else {
            await sendEbookSaleNotification({
              customerName: user.name ?? "Cliente",
              customerEmail: user.email,
              productTitle: product.title,
              valueCents: order.totalCents,
              paymentMethod: order.paymentMethod ?? "asaas",
            }).catch(() => {});
          }
        }
      }

      await createPendingInvoiceForOrder(order.id).catch(() => {});
      // Assinou (ex.: anual) durante o teste com cartão: a cobrança futura do teste não acontece
      await cancelarTesteCartao(order.userId, order.id).catch((err) => console.error("[teste-cartao] falha ao cancelar", err));
      await processReferral(order.id).catch(() => {});
      trackPurchase(order.id);
    } else if (event === "PAYMENT_REFUNDED" || event === "PAYMENT_CHARGEBACK_REQUESTED") {
      const order = await db.order.findUnique({ where: { id: orderId }, include: { user: true } });
      if (order?.user?.email) {
        await sendRefundNotification({
          customerName: order.user.name ?? "Cliente",
          customerEmail: order.user.email,
          amountCents: Math.round((payment.value ?? 0) * 100),
          paymentMethod: "asaas",
        }).catch(() => {});
      }
    } else if (
      asaasSubscriptionId &&
      (event === "PAYMENT_CREDIT_CARD_CAPTURE_REFUSED" || event === "PAYMENT_OVERDUE")
    ) {
      // Renovação recorrente que não passou: o pedido original já está PAID, então
      // o bloco abaixo não fazia nada e o assinante só perdia o acesso no vencimento.
      // Um aviso por cobrança (recusa e atraso da mesma cobrança não duplicam).
      const dunningKey = `asaas_dunning_${paymentId}`;
      const already = await db.webhookEvent.findFirst({ where: { externalId: dunningKey } });
      const sub = already
        ? null
        : await db.subscription.findUnique({
            where: { asaasSubscriptionId },
            include: { user: { select: { email: true, name: true, role: true, isCourtesy: true, anonymizedAt: true } } },
          });
      if (sub?.user?.email && sub.user.role === "CUSTOMER" && !sub.user.isCourtesy && !sub.user.anonymizedAt && payment.invoiceUrl) {
        await db.webhookEvent.create({ data: { provider: "ASAAS", externalId: dunningKey } });
        await sendCobrancaRecusada({
          to: sub.user.email,
          name: sub.user.name ?? "",
          valueCents: Math.round((payment.value ?? 0) * 100),
          invoiceUrl: String(payment.invoiceUrl),
          motivo: event === "PAYMENT_OVERDUE" ? "vencido" : "recusado",
        }).catch((err) => logError({ route: "/api/webhooks/asaas#dunning", method: "POST", error: err }));
      }
    } else if (event === "PAYMENT_OVERDUE" || event === "PAYMENT_DELETED") {
      await falharPedidoPendente(orderId);
    }
  } catch (err) {
    await logError({ route: "/api/webhooks/asaas", method: "POST", error: err });
  }

  return NextResponse.json({ ok: true });
}
