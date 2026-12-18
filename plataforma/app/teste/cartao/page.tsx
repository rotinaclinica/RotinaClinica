import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import CheckoutButton from "@/app/checkout/CheckoutButton";
import { canAccessPaidContent, getActiveTrialEnd, trialEligibility, TRIAL_DAYS } from "@/lib/subscription";
import { datasDoTesteCartao, formatarDataCobranca } from "@/lib/teste-cartao";

export const dynamic = "force-dynamic";
export const metadata = { title: "Comece seu teste grátis · Rotina Clínica", robots: { index: false } };

const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Teste grátis com cartão: o cartão é cadastrado aqui, nada é cobrado hoje e a
// assinatura mensal começa no 8º dia (lib/teste-cartao.ts).
export default async function TesteCartaoPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/registro?teste=1");
  if (await canAccessPaidContent(userId)) redirect("/dashboard");
  if (await getActiveTrialEnd(userId)) redirect("/dashboard");
  if (!(await trialEligibility(userId)).ok) redirect("/teste");

  const [product, user] = await Promise.all([
    db.product.findUnique({ where: { slug: "assinatura-mensal", active: true }, select: { id: true, priceCents: true } }),
    db.user.findUnique({ where: { id: userId }, select: { cpf: true, phone: true, cep: true } }),
  ]);
  if (!product) redirect("/teste");

  const data = formatarDataCobranca(datasDoTesteCartao().dataCobranca);
  const valor = brl(product.priceCents);

  return (
    <div data-theme="light" className="min-h-screen relative flex flex-col items-center justify-start px-4 py-8">
      <div className="fixed inset-0 -z-10 bg-[#0b2238]" />
      <div className="relative w-full max-w-sm bg-white rounded-[2rem] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] overflow-hidden">
        <div className="rc-dark-glow px-6 py-6">
          <p className="text-[#7fd6ea] text-[11px] font-extrabold uppercase tracking-wider">Teste grátis</p>
          <p className="text-white text-3xl font-extrabold tracking-tight mt-1">{TRIAL_DAYS} dias por R$ 0</p>
          <ol className="mt-4 space-y-2.5 text-sm text-white/90">
            <li className="flex gap-2.5"><span className="font-extrabold text-[#3db8d4]">Hoje</span><span>Acesso liberado às condutas, evoluções e calculadoras. Nada é cobrado.</span></li>
            <li className="flex gap-2.5"><span className="font-extrabold text-[#3db8d4]">5º dia</span><span>Enviamos um e-mail lembrando da data da cobrança.</span></li>
            <li className="flex gap-2.5"><span className="font-extrabold text-[#3db8d4] whitespace-nowrap">{data}</span><span>Começa o plano mensal de {valor}, se você não cancelar.</span></li>
          </ol>
          <p className="mt-4 text-xs text-white/75 leading-snug">Cancele em 1 clique no seu perfil até {data} e não paga nada.</p>
        </div>
        <div className="px-6 py-6 space-y-4">
          <p className="text-zinc-700 text-xs text-center">
            Logado como <span className="font-semibold text-zinc-900">{session?.user?.email}</span>
          </p>
          <CheckoutButton
            trial
            productId={product.id}
            userCpf={user?.cpf}
            userPhone={user?.phone}
            userHasCep={!!user?.cep}
            plano="mensal"
            priceCents={product.priceCents}
            cardOnly
            mensalNote={`Nada é cobrado hoje. Em ${data} começa o plano mensal de ${valor}, renovado automaticamente. Cancele antes, em 1 clique, e não paga nada.`}
          />
          <p className="text-center text-xs text-zinc-600">
            Prefere já garantir o anual com bônus?{" "}
            <Link href="/checkout?plano=anual" className="font-bold text-[#0f2d4a] underline underline-offset-2">Ver o anual</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
