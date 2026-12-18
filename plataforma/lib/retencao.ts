// Retenção do mensal recorrente: o assinante cancela sozinho pelo perfil, depois de dizer
// o motivo e ver uma oferta que combina com ele (50% no próximo mês, pausar 1 mês ou
// trocar para o anual). Tudo fica em RetentionEvent para o admin ver os motivos.
import { db } from "@/lib/db";
import {
  cancelAsaasSubscriptionStrict,
  pauseAsaasSubscription,
  updateAsaasSubscriptionValue,
} from "@/lib/payments/asaas";
import { ciclosDoCupom } from "@/lib/promocoes";

const DIA_MS = 86_400_000;
const ymdBrt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });

export const MOTIVOS = [
  { id: "caro", label: "Está caro para mim agora", oferta: "desconto" },
  { id: "sem_uso", label: "Não estou usando agora (férias, poucos plantões…)", oferta: "pausa" },
  { id: "pagar_menos", label: "Quero continuar, mas pagando menos", oferta: "anual" },
  { id: "faltou", label: "Faltou conteúdo que eu precisava", oferta: null },
  { id: "outro", label: "Outro motivo", oferta: null },
] as const;
export type MotivoId = (typeof MOTIVOS)[number]["id"];
export type Oferta = "desconto" | "pausa" | "anual";

export function motivoValido(m: string): m is MotivoId {
  return MOTIVOS.some((x) => x.id === m);
}

export function formatarData(d: Date | string) {
  const ymd = typeof d === "string" ? d : ymdBrt.format(d);
  const [a, m, dd] = ymd.split("-");
  return `${dd}/${m}/${a}`;
}

async function precoMensalCents() {
  const p = await db.product.findUnique({ where: { slug: "assinatura-mensal" }, select: { priceCents: true } });
  return p?.priceCents ?? 3990;
}

/** Assinatura mensal recorrente que o próprio assinante pode cancelar. */
async function assinaturaCancelavel(userId: string) {
  const sub = await db.subscription.findUnique({ where: { userId } });
  if (!sub || sub.plan !== "MONTHLY" || !sub.asaasSubscriptionId || sub.cancelledAt) return null;
  if (sub.status !== "ACTIVE" && sub.status !== "EXPIRED") return null;
  return sub as typeof sub & { asaasSubscriptionId: string };
}

/** Pausa em andamento: data (AAAA-MM-DD) em que a cobrança volta. */
export async function pausaAtiva(userId: string): Promise<string | null> {
  const ev = await db.retentionEvent.findFirst({
    where: { userId, type: "pausa", createdAt: { gte: new Date(Date.now() - 70 * DIA_MS) } },
    orderBy: { createdAt: "desc" },
    select: { detail: true },
  });
  if (!ev?.detail || ev.detail < ymdBrt.format(new Date())) return null;
  return ev.detail;
}

/** O que o assinante pode fazer na tela de cancelamento. */
export async function opcoesDeRetencao(userId: string) {
  const sub = await assinaturaCancelavel(userId);
  if (!sub) return null;
  const [jaDesconto, pausaRecente, cupomAtivo, pausadaAte, preco] = await Promise.all([
    db.retentionEvent.count({ where: { userId, type: "desconto" } }),
    db.retentionEvent.count({ where: { userId, type: "pausa", createdAt: { gte: new Date(Date.now() - 180 * DIA_MS) } } }),
    descontoDeCupomEmAndamento(userId),
    pausaAtiva(userId),
    precoMensalCents(),
  ]);
  return {
    periodoAte: sub.currentPeriodEnd,
    pausadaAte,
    precoCents: preco,
    descontoCents: Math.round(preco / 2),
    ofertas: {
      desconto: jaDesconto === 0 && !cupomAtivo && !pausadaAte,
      pausa: pausaRecente === 0 && !pausadaAte,
      anual: true,
    } as Record<Oferta, boolean>,
  };
}

// Quem assinou com cupom de mensalidades com desconto (ex.: EXCLUSIVO50) ainda está
// pagando menos: não acumula com o desconto de retenção.
async function descontoDeCupomEmAndamento(userId: string) {
  const pedidos = await db.order.findMany({
    where: { userId, status: "PAID", couponCode: { not: null }, items: { some: { product: { slug: "assinatura-mensal" } } } },
    select: { couponCode: true, paidAt: true },
  });
  return pedidos.some((p) => {
    const ciclos = ciclosDoCupom(p.couponCode);
    return !!ciclos && !!p.paidAt && p.paidAt.getTime() > Date.now() - ciclos * 31 * DIA_MS;
  });
}

export async function registrarMotivo(userId: string, motivo: MotivoId, comentario?: string) {
  await db.retentionEvent.create({
    data: { userId, type: "motivo", reason: motivo, detail: comentario?.trim().slice(0, 1000) || null },
  });
}

/** 50% na próxima mensalidade; o webhook volta ao preço cheio quando ela for paga. */
export async function aplicarDescontoRetencao(userId: string, motivo: MotivoId) {
  const op = await opcoesDeRetencao(userId);
  const sub = await assinaturaCancelavel(userId);
  if (!op?.ofertas.desconto || !sub) throw new Error("Oferta indisponível para a sua assinatura.");
  await updateAsaasSubscriptionValue(sub.asaasSubscriptionId, op.descontoCents);
  await db.retentionEvent.create({
    data: { userId, type: "desconto", reason: motivo, detail: sub.asaasSubscriptionId },
  });
  return { valorCents: op.descontoCents, precoCents: op.precoCents };
}

/**
 * Chamado pelo webhook a cada renovação paga: se a mensalidade com desconto de
 * retenção acabou de ser paga, as próximas voltam ao preço cheio.
 */
export async function encerrarDescontoRetencao(userId: string, asaasSubscriptionId: string, pagoCents: number) {
  const ev = await db.retentionEvent.findFirst({
    where: { userId, type: "desconto", detail: asaasSubscriptionId },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (!ev) return;
  const fim = await db.retentionEvent.count({
    where: { userId, type: "desconto_fim", detail: asaasSubscriptionId, createdAt: { gte: ev.createdAt } },
  });
  const preco = await precoMensalCents();
  if (fim > 0 || pagoCents >= preco) return;
  await updateAsaasSubscriptionValue(asaasSubscriptionId, preco);
  await db.retentionEvent.create({ data: { userId, type: "desconto_fim", detail: asaasSubscriptionId } });
}

/**
 * Pausa 1 mês: o acesso segue até o fim do período pago, nada é cobrado no mês
 * seguinte e a cobrança volta 30 dias depois (o acesso volta junto, pelo webhook).
 */
export async function pausarAssinatura(userId: string, motivo: MotivoId) {
  const op = await opcoesDeRetencao(userId);
  const sub = await assinaturaCancelavel(userId);
  if (!op?.ofertas.pausa || !sub) throw new Error("Pausa indisponível para a sua assinatura.");
  const base = Math.max(sub.currentPeriodEnd.getTime(), Date.now());
  const volta = ymdBrt.format(new Date(base + 30 * DIA_MS));
  await pauseAsaasSubscription(sub.asaasSubscriptionId, volta);
  await db.retentionEvent.create({ data: { userId, type: "pausa", reason: motivo, detail: volta } });
  return { acessoAte: sub.currentPeriodEnd, volta };
}

/**
 * Cancela a renovação: a assinatura no Asaas é encerrada e o acesso continua até o
 * fim do período já pago (status segue ACTIVE até vencer; cancelledAt marca o pedido).
 */
export async function cancelarAssinatura(userId: string, motivo: MotivoId) {
  const sub = await assinaturaCancelavel(userId);
  if (!sub) throw new Error("Não encontramos uma assinatura com renovação automática para cancelar.");
  await cancelAsaasSubscriptionStrict(sub.asaasSubscriptionId);
  await db.subscription.update({
    where: { id: sub.id },
    data: { cancelledAt: new Date(), asaasSubscriptionId: null },
  });
  await db.retentionEvent.create({
    data: { userId, type: "cancelou", reason: motivo, detail: sub.asaasSubscriptionId },
  });
  return { acessoAte: sub.currentPeriodEnd };
}
