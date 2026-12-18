// Bônus exclusivos do plano anual: ficam com o aluno mesmo se ele não renovar.
// - PDFs do Manual de Prescrições e de Sedação/IOT/VM (aparecem em "Meus ebooks", com marca d'água)
// - Curso Destravando o Plantão com acesso vitalício (o layout de cursos aceita Enrollment)
// Liberados via Enrollment com sourceOrderId = pedido do anual, para o reembolso desse pedido revogá-los.
import { db } from "@/lib/db";
import { grantAccess } from "@/lib/entitlements";

export const ANNUAL_SLUG = "assinatura-anual";

export const BONUS_ANUAL_SLUGS = ["manual-prescricoes", "sedacao-iot-vm", "destravando-o-plantao"] as const;

/** Como os bônus aparecem nas páginas de venda. */
export const BONUS_ANUAL_ITENS = [
  { titulo: "Manual Prático de Prescrições em PDF", detalhe: "para baixar e guardar", preco: "R$ 97" },
  { titulo: "Sedação, Intubação e Ventilação Mecânica em PDF", detalhe: "para baixar e guardar", preco: "R$ 47" },
  { titulo: "Curso Destravando o Plantão", detalhe: "acesso vitalício", preco: "R$ 397" },
] as const;
export const BONUS_ANUAL_TOTAL = "R$ 541";

export function isAnnualSlug(slug: string | null | undefined) {
  return slug === ANNUAL_SLUG;
}

/** Libera os bônus do anual. Idempotente (grantAccess faz upsert); nunca lança. */
export async function grantAnnualBonus(userId: string, orderId: string): Promise<void> {
  try {
    const produtos = await db.product.findMany({
      where: { slug: { in: [...BONUS_ANUAL_SLUGS] } },
      select: { id: true },
    });
    for (const p of produtos) await grantAccess(userId, p.id, orderId);
  } catch (err) {
    console.error("[bonus-anual] falha ao liberar bônus", { userId, orderId, err });
  }
}
