import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import { auth } from "@/lib/auth";
import { canAccessPaidContent, getActiveTrialEnd, trialEligibility, TRIAL_DAYS } from "@/lib/subscription";
import { redirect } from "next/navigation";
import { activateTrialAction } from "./actions";
import { testeExigeCartao } from "@/lib/teste-cartao";
import { bonusAnualAtivo } from "@/lib/promocoes";
import { shareMeta } from "@/lib/seo";
import { DarkBackdrop, Pill, DISPLAY, Seta, Marquee, SiteFooter, BTN_NAVY } from "@/app/_components/site/ui";

export const metadata = {
  title: "Teste grátis por 7 dias",
  description: "Experimente grátis por 7 dias as Condutas Clínicas, os Modelos de evolução e as Calculadoras do Rotina Clínica.",
  ...shareMeta(
    "/teste",
    "Teste grátis o Rotina Clínica por 7 dias",
    "Condutas clínicas, modelos de evolução e calculadoras liberados por 7 dias para usar no seu plantão. Nada é cobrado no teste.",
    "/teste/opengraph-image.jpg"
  ),
};

const ic = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const FEATURES = [
  { title: "Condutas Clínicas", desc: "Mais de 250 temas de emergência, PS/UPA e atenção primária. Busque pela queixa, diagnóstico ou medicamento.", cls: "bg-[#0f2d4a] text-white", sub: "text-[#b8d8ee]", icon: <svg {...ic}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg> },
  { title: "Modelos de evolução", desc: "Evoluções prontas para copiar e adaptar, ganhando tempo no atendimento.", cls: "bg-[#3db8d4] text-[#0f2d4a]", sub: "text-[#0f2d4a]/75", icon: <svg {...ic}><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg> },
  { title: "Calculadoras e escores", desc: "Os cálculos e escores do dia a dia, prontos para usar à beira do leito.", cls: "bg-[#e3f4f9] text-[#0f2d4a]", sub: "text-[#334e68]", icon: <svg {...ic}><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="8" y1="6" x2="16" y2="6" /><line x1="8" y1="11" x2="8" y2="11.01" /><line x1="12" y1="11" x2="12" y2="11.01" /><line x1="16" y1="11" x2="16" y2="11.01" /><line x1="8" y1="15" x2="8" y2="15.01" /><line x1="12" y1="15" x2="12" y2="15.01" /><line x1="16" y1="15" x2="16" y2="18" /></svg> },
];

export default async function TestePage() {
  const session = await auth();
  const userId = session?.user?.id;

  const comCartao = testeExigeCartao();
  const natal = bonusAnualAtivo(); // campanha de Natal (mesma janela do anual +2 meses)
  let state: "anon" | "eligible" | "used" = "anon";
  if (userId) {
    if (await canAccessPaidContent(userId)) redirect("/dashboard");
    if (await getActiveTrialEnd(userId)) redirect("/dashboard");
    const elig = await trialEligibility(userId);
    state = elig.ok ? "eligible" : "used";
  }

  return (
    <main data-theme="light" className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />

      <section className="relative overflow-hidden bg-[#0b2238] text-white">
        <DarkBackdrop />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-24 grid lg:grid-cols-[1fr_1fr] gap-10 lg:gap-14 items-center">
          <div className="rc-pop">
            <Pill>{natal ? "🎄 Presente de Natal · " : ""}{TRIAL_DAYS} dias grátis · {comCartao ? "cancele em 1 clique" : "sem cartão"}</Pill>
            <h1 className={`mt-6 ${DISPLAY} text-[2.3rem] sm:text-5xl lg:text-[3.6rem]`}>
              Teste a plataforma que veio para ser <span className="text-[#3db8d4]">sua aliada na prática clínica</span>
            </h1>
            <p className="mt-6 text-[#b8d8ee] text-base sm:text-lg leading-relaxed max-w-xl">
              Durante {TRIAL_DAYS} dias, use no plantão e na UBS as ferramentas que mais fazem diferença no atendimento.
            </p>
          </div>

          {/* Cartão de ativação */}
          <div className="rc-pop relative" style={{ animationDelay: "150ms" }}>
            <div aria-hidden="true" className="absolute inset-4 rounded-[2.5rem] bg-[#3db8d4]/30 blur-3xl" />
            <div className="relative bg-white text-[#0f2d4a] rounded-[2rem] p-5 sm:p-8 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)]">
              <p className="text-xs font-bold tracking-widest uppercase text-[#1a6aad] mb-4">Liberado no teste</p>
              <div className="space-y-3">
                {FEATURES.map((f) => (
                  <div key={f.title} className={`flex gap-4 rounded-2xl p-4 ${f.cls}`}>
                    <span className="shrink-0 mt-0.5">{f.icon}</span>
                    <div>
                      <p className="font-extrabold">{f.title}</p>
                      <p className={`text-sm leading-relaxed ${f.sub}`}>{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-[#e3ebf2]">
                {state === "anon" && (
                  <div className="flex flex-col gap-3">
                    <Link href="/registro?teste=1" className="group flex items-center justify-center gap-2 bg-[#3db8d4] hover:bg-[#5cc8e8] text-[#0f2d4a] font-extrabold py-4 rounded-full transition-colors shadow-[0_12px_30px_-10px_rgba(61,184,212,0.8)]">
                      Criar conta e começar o teste
                      <span className="transition-transform group-hover:translate-x-1"><Seta /></span>
                    </Link>
                    <Link href="/login?teste=1" className="text-center border-2 border-[#0f2d4a]/15 text-[#0f2d4a] font-bold py-3.5 rounded-full hover:border-[#0f2d4a]/40 transition-colors">
                      Já tenho conta
                    </Link>
                  </div>
                )}

                {state === "eligible" && (
                  <form action={activateTrialAction}>
                    <button type="submit" className="w-full bg-[#3db8d4] hover:bg-[#5cc8e8] text-[#0f2d4a] font-extrabold py-4 rounded-full transition-colors shadow-[0_12px_30px_-10px_rgba(61,184,212,0.8)]">
                      Ativar meus {TRIAL_DAYS} dias grátis
                    </button>
                  </form>
                )}

                {state === "used" && (
                  <div className="text-center">
                    <p className="text-[#0f2d4a] font-semibold mb-1">O teste grátis já foi utilizado nesta conta.</p>
                    <p className="text-sm text-[#2b3a4a] mb-4">Assine para ter acesso completo, com renovação automática no cartão.</p>
                    <Link href="/checkout?plano=mensal" className="inline-block bg-[#3db8d4] hover:bg-[#5cc8e8] text-[#0f2d4a] font-extrabold px-6 py-3 rounded-full transition-colors">
                      Assinar agora →
                    </Link>
                  </div>
                )}

                <p className="text-xs text-[#4d6175] text-center mt-4">
                  {comCartao
                    ? `Nada é cobrado nos ${TRIAL_DAYS} dias. Depois, plano mensal de R$ 39,90 no cartão; cancele antes em 1 clique e não paga nada.`
                    : `Ao fim dos ${TRIAL_DAYS} dias, o acesso é pausado e você decide se quer assinar.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Marquee />

      <section className="px-4 sm:px-6 py-14 sm:py-20 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <p className={`${DISPLAY} text-[#0f2d4a] text-2xl sm:text-4xl`}>
            Quer acesso completo <span className="text-[#3db8d4]">desde já?</span>
          </p>
          <p className="mt-3 text-[#334e68]">Cursos, casos clínicos, desafios e materiais estão na assinatura.</p>
          <Link href="/assinatura#planos" className={`mt-6 ${BTN_NAVY}`}>
            Conheça os planos
            <span className="transition-transform group-hover:translate-x-1"><Seta /></span>
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
