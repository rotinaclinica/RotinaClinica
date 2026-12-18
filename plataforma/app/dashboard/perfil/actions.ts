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

type RespostaRetencao = { ok: true; mensagem: string } | { ok: false; error: string };

/** Tela de cancelamento: aceita a oferta mostrada para o motivo escolhido. */
export async function aceitarOfertaAction(motivo: string, oferta: "desconto" | "pausa", comentario?: string): Promise<RespostaRetencao> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Faça login novamente." };
  const r = await import("@/lib/retencao");
  if (!r.motivoValido(motivo)) return { ok: false, error: "Escolha um motivo." };
  try {
    await r.registrarMotivo(session.user.id, motivo, comentario);
    if (oferta === "desconto") {
      const d = await r.aplicarDescontoRetencao(session.user.id, motivo);
      const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
      revalidatePath("/dashboard/perfil");
      return { ok: true, mensagem: `Pronto! Sua próxima mensalidade sai por ${brl(d.valorCents)}. Depois volta a ${brl(d.precoCents)}.` };
    }
    const p = await r.pausarAssinatura(session.user.id, motivo);
    revalidatePath("/dashboard/perfil");
    return {
      ok: true,
      mensagem: `Assinatura pausada. Seu acesso segue até ${r.formatarData(p.acessoAte)}, nada é cobrado no mês seguinte e a assinatura volta em ${r.formatarData(p.volta)}.`,
    };
  } catch (err) {
    console.error("[retencao] oferta falhou", err);
    return { ok: false, error: err instanceof Error ? err.message : "Não foi possível agora. Tente de novo." };
  }
}

/** Cancela a renovação automática; o acesso segue até o fim do período pago. */
export async function cancelarAssinaturaAction(motivo: string, comentario?: string): Promise<RespostaRetencao> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Faça login novamente." };
  const r = await import("@/lib/retencao");
  if (!r.motivoValido(motivo)) return { ok: false, error: "Escolha um motivo." };
  try {
    await r.registrarMotivo(session.user.id, motivo, comentario);
    const c = await r.cancelarAssinatura(session.user.id, motivo);
    revalidatePath("/dashboard/perfil");
    return { ok: true, mensagem: `Assinatura cancelada. Nada mais será cobrado e seu acesso continua até ${r.formatarData(c.acessoAte)}.` };
  } catch (err) {
    console.error("[retencao] cancelamento falhou", err);
    return { ok: false, error: "Não foi possível cancelar agora. Tente de novo ou responda qualquer e-mail nosso." };
  }
}
