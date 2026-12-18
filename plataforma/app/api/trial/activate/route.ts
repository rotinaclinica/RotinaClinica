import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { activateTrial } from "@/lib/subscription";
import { trackTrialStart } from "@/lib/meta/capi";
import { testeExigeCartao } from "@/lib/teste-cartao";

// Chamado pelo login/cadastro quando a pessoa veio do caminho do teste (?teste=1)
export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  // Teste com cartão: o teste só começa depois do cartão cadastrado em /teste/cartao
  if (testeExigeCartao()) return NextResponse.json({ activated: false, next: "/teste/cartao" });
  const activated = await activateTrial(session.user.id);
  if (activated) await trackTrialStart(session.user.id);
  return NextResponse.json({ activated });
}
