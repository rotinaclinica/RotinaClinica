import { db } from "@/lib/db";
import { ofertaPorCupom } from "@/lib/promocoes";

export type MotivoCupom = "NAO_CONVIDADO" | "JA_USADO";

export const MENSAGEM_CUPOM: Record<MotivoCupom, string> = {
  NAO_CONVIDADO:
    "Este cupom vale só para o e-mail que recebeu o convite. Entre com esse e-mail ou responda a nossa mensagem que ajudamos você.",
  JA_USADO: "Você já usou este cupom. Ele vale uma vez por pessoa.",
};

/**
 * Cupom de campanha: vale uma vez por pessoa e só para quem recebeu o e-mail.
 * Devolve o motivo da recusa, ou null se a pessoa pode usar (ou se o cupom não
 * é restrito). Quem foi reembolsado também já usou.
 */
export async function motivoCupomRecusado(
  code: string,
  user: { id: string; email: string }
): Promise<MotivoCupom | null> {
  const prefixo = ofertaPorCupom(code)?.campanhaPrefixo;
  if (!prefixo) return null;

  const [convite, usado] = await Promise.all([
    db.brevoQueueSent.findFirst({
      where: {
        campaignId: { startsWith: prefixo },
        email: { equals: user.email.trim(), mode: "insensitive" },
      },
      select: { id: true },
    }),
    db.order.findFirst({
      where: { userId: user.id, couponCode: code.toUpperCase(), status: { in: ["PAID", "REFUNDED"] } },
      select: { id: true },
    }),
  ]);
  if (!convite) return "NAO_CONVIDADO";
  return usado ? "JA_USADO" : null;
}

/**
 * Marca como FAILED um pedido ainda pendente e devolve o uso do cupom, que é
 * contado na criação do pedido: sem isso, cada cartão recusado gastava um uso.
 * O updateMany com status PENDING garante que o uso volta uma única vez.
 */
export async function falharPedidoPendente(orderId: string, extra: { providerRef?: string } = {}) {
  const { count } = await db.order.updateMany({
    where: { id: orderId, status: "PENDING", ...extra },
    data: { status: "FAILED" },
  });
  if (count === 0) return;
  const order = await db.order.findUnique({ where: { id: orderId }, select: { couponId: true } });
  if (order?.couponId) {
    await db.coupon.updateMany({
      where: { id: order.couponId, usedCount: { gt: 0 } },
      data: { usedCount: { decrement: 1 } },
    });
  }
}
