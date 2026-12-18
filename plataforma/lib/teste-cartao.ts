// Teste grátis com cartão: a pessoa informa o cartão, nada é cobrado na hora e a
// assinatura mensal (Asaas, recorrente) tem a 1ª cobrança no 8º dia. Até lá, o acesso
// é o do teste (User.trialStartedAt/trialEndsAt). Quem cancela durante o teste não paga.
//
// O pedido do teste fica PENDING com paymentMethod = TESTE_CARTAO e providerRef = id da
// assinatura no Asaas. Quando a 1ª cobrança passa, o webhook do Asaas marca o pedido como
// pago e cria a Subscription pelo fluxo normal do mensal.
import { db } from "@/lib/db";
import { TRIAL_DAYS, trialEligibility } from "@/lib/subscription";
import { cancelAsaasSubscriptionStrict } from "@/lib/payments/asaas";
import { falharPedidoPendente } from "@/lib/cupom-exclusivo";

export const TESTE_CARTAO = "teste_cartao";

const DIA_MS = 86_400_000;
const ymdBrt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });

/**
 * Datas do teste a partir de agora: a 1ª cobrança cai no 8º dia (data no fuso de Brasília)
 * e o acesso do teste vai até o meio-dia desse dia, para não haver buraco entre o fim do
 * teste e a cobrança, que o Asaas processa logo cedo.
 */
export function datasDoTesteCartao(agora = new Date()) {
  const dataCobranca = ymdBrt.format(new Date(agora.getTime() + TRIAL_DAYS * DIA_MS)); // AAAA-MM-DD
  const fimDoTeste = new Date(`${dataCobranca}T12:00:00-03:00`);
  return { dataCobranca, fimDoTeste };
}

export function formatarDataCobranca(ymd: string) {
  const [a, m, d] = ymd.split("-");
  return `${d}/${m}/${a}`;
}

/** Pedido do teste com cartão ainda aguardando a 1ª cobrança. */
export async function pedidoTesteCartaoPendente(userId: string) {
  return db.order.findFirst({
    where: { userId, status: "PENDING", paymentMethod: TESTE_CARTAO },
    orderBy: { createdAt: "desc" },
    select: { id: true, providerRef: true, totalCents: true, createdAt: true },
  });
}

/** Data (AAAA-MM-DD) da 1ª cobrança do teste com cartão, se houver um em andamento. */
export async function cobrancaDoTeste(userId: string): Promise<{ data: string; valorCents: number } | null> {
  const [pedido, user] = await Promise.all([
    pedidoTesteCartaoPendente(userId),
    db.user.findUnique({ where: { id: userId }, select: { trialEndsAt: true } }),
  ]);
  if (!pedido || !user?.trialEndsAt) return null;
  return { data: ymdBrt.format(user.trialEndsAt), valorCents: pedido.totalCents };
}

/** Liga o teste com as datas do cartão. Uma vez por conta (trialStartedAt null). */
export async function ativarTesteCartao(userId: string, agora = new Date()): Promise<boolean> {
  if (!(await trialEligibility(userId)).ok) return false;
  const { fimDoTeste } = datasDoTesteCartao(agora);
  const { count } = await db.user.updateMany({
    where: { id: userId, trialStartedAt: null },
    data: { trialStartedAt: agora, trialEndsAt: fimDoTeste },
  });
  return count > 0;
}

/**
 * Cancela a assinatura do teste no Asaas (a cobrança futura some) e marca o pedido como
 * FAILED. O acesso do teste continua até o fim dos 7 dias. Devolve quantos cancelou.
 * exceptOrderId: o pedido que acabou de ser pago (ex.: trocou para o anual) não entra.
 */
export async function cancelarTesteCartao(userId: string, exceptOrderId?: string): Promise<number> {
  const pedidos = await db.order.findMany({
    where: { userId, status: "PENDING", paymentMethod: TESTE_CARTAO, ...(exceptOrderId ? { id: { not: exceptOrderId } } : {}) },
    select: { id: true, providerRef: true },
  });
  for (const p of pedidos) {
    if (p.providerRef && p.providerRef !== "pending") await cancelAsaasSubscriptionStrict(p.providerRef);
    await falharPedidoPendente(p.id);
  }
  return pedidos.length;
}

/** Teste exige cartão. Volta ao teste sem cartão com TESTE_SEM_CARTAO=1 (válvula de escape). */
export function testeExigeCartao(): boolean {
  return process.env.TESTE_SEM_CARTAO !== "1";
}
