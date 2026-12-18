"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { activateTrial } from "@/lib/subscription";
import { trackTrialStart } from "@/lib/meta/capi";
import { testeExigeCartao } from "@/lib/teste-cartao";

export async function activateTrialAction() {
  const session = await auth();
  if (!session?.user?.id) redirect("/registro?teste=1");

  if (testeExigeCartao()) redirect("/teste/cartao");
  if (!(await activateTrial(session.user.id))) redirect("/teste");
  await trackTrialStart(session.user.id);
  redirect("/dashboard?teste=ativado");
}
