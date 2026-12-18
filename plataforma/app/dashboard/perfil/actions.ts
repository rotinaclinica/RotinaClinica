"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

/** Liga/desliga a exibição do usuário no ranking do Desafio Diário. */
export async function definirParticipacaoRanking(participa: boolean): Promise<boolean> {
  const session = await auth();
  if (!session?.user?.id) return false;
  await db.user.update({
    where: { id: session.user.id },
    data: { rankingOptOut: !participa },
  });
  revalidatePath("/dashboard/quiz");
  return true;
}

/**
 * Cancela o teste grátis com cartão em 1 clique: a cobrança futura no Asaas é
 * cancelada e nada é cobrado. O acesso do teste segue até o fim dos 7 dias.
 */
export async function cancelarTesteAction(): Promise<{ ok: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Faça login novamente." };
  const { cancelarTesteCartao } = await import("@/lib/teste-cartao");
  try {
    const n = await cancelarTesteCartao(session.user.id);
    if (n === 0) return { ok: false, error: "Não encontramos cobrança agendada para cancelar." };
  } catch (err) {
    console.error("[teste-cartao] cancelamento pelo usuário falhou", err);
    return { ok: false, error: "Não foi possível cancelar agora. Tente de novo ou responda qualquer e-mail nosso." };
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/perfil");
  return { ok: true };
}
