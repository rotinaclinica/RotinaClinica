export const dynamic = "force-dynamic";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import ThemeToggle from "@/app/components/ThemeToggle";
import { calcularTier, formatarSince } from "@/lib/tier";
import { canAccessPaidContent, getActiveTrialEnd, getTrialProgress, isTrialRoute } from "@/lib/subscription";
import { gruposNovidades, SECOES_NOVIDADE } from "@/lib/novidades";
import NovidadesCard from "./_components/NovidadesCard";
import TrialChecklist from "./_components/TrialChecklist";
import CancelarTeste from "./_components/CancelarTeste";
import { cobrancaDoTeste, formatarDataCobranca } from "@/lib/teste-cartao";
import TrialFirstStep from "./_components/TrialFirstStep";
import BuscaPainel from "./_components/BuscaPainel";

export const metadata = { title: "Dashboard · Rotina Clínica" };

const sections = [
  {
    href: "/dashboard/evolucoes",
    tile: "bg-[#1a6aad] text-white",
    label: "Modelos de evolução",
    description: "Modelos de evolução prontos para facilitar o atendimento.",
    badge: "Agilidade no atendimento",
    color: "from-[#1a6aad] to-[#3db8d4]",
    icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  },
  {
    href: "/dashboard/prescricoes",
    tile: "bg-[#3db8d4] text-[#0f2d4a]",
    label: "Condutas Clínicas",
    description: "Busque por queixa, diagnóstico, medicamento ou tema.",
    badge: "Atualizações constantes",
    color: "from-[#1a6aad] to-[#3db8d4]",
    icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  },
  {
    href: "/dashboard/casos",
    tile: "bg-[#0f2d4a] text-[#3db8d4] dark:bg-white/10",
    label: "Casos Clínicos",
    description: "Um novo caso toda semana com raciocínio diagnóstico e conduta.",
    badge: "Semanal",
    color: "from-[#1a6aad] to-[#3db8d4]",
    icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  },
  {
    href: "/dashboard/cursos",
    tile: "bg-[#6c5ce7] text-white",
    label: "Cursos e Videoaulas",
    description: "Conteúdo de qualidade, baseado em evidências. Estude no seu ritmo.",
    badge: "Abordagem prática e sistematizada",
    color: "from-[#1a6aad] to-[#3db8d4]",
    icon: "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    href: "/dashboard/materiais",
    tile: "bg-[#e8f4fc] text-[#1a6aad] dark:bg-[#3db8d4]/15 dark:text-[#3db8d4]",
    label: "Ebooks e Materiais",
    description: "PDFs e materiais de apoio para baixar e consultar offline.",
    badge: "Utilize offline em qualquer dispositivo",
    color: "from-[#1a6aad] to-[#3db8d4]",
    icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
  },
  {
    href: "/dashboard/calculadoras",
    tile: "bg-[#f5a524] text-[#0f2d4a]",
    label: "Calculadoras Clínicas",
    description: "Escores, doses e ferramentas interativas para o dia a dia.",
    badge: "Agilidade e praticidade",
    color: "from-[#1a6aad] to-[#3db8d4]",
    icon: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z",
  },
  {
    href: "/dashboard/quiz",
    tile: "bg-[#ff6b6b] text-white",
    label: "Desafio Clínico Diário",
    description: "3 perguntas novas todo dia. Teste seu conhecimento e mantenha sua sequência!",
    badge: "Novo",
    color: "from-[#1a6aad] to-[#3db8d4]",
    icon: "M13 10V3L4 14h7v7l9-11h-7z",
  },
  {
    href: "/dashboard/cid",
    tile: "bg-[#0f2d4a] text-white dark:bg-white/10",
    label: "CID-10",
    description: "Busque por código ou nome da doença/condição.",
    badge: "Classificação Internacional",
    color: "from-[#1a6aad] to-[#3db8d4]",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
  },
  {
    href: "/dashboard/passagem-plantao",
    tile: "bg-[#25d366] text-white",
    label: "Passagem de plantão",
    description: "Organize os pacientes no modelo I-PASS, SBAR ou livre, gere o PDF e envie pelo WhatsApp.",
    badge: "Novidade!",
    color: "from-[#1a6aad] to-[#3db8d4]",
    icon: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4",
  },
  {
    href: "/dashboard/anotacoes",
    tile: "bg-[#e3f4f9] text-[#0f6b86] dark:bg-[#3db8d4]/15 dark:text-[#3db8d4]",
    label: "Anotações",
    description: "Registre casos interessantes ou informações relevantes para consultar depois.",
    badge: "Gerar PDF",
    color: "from-[#1a6aad] to-[#3db8d4]",
    icon: "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
  },
];

// Sugestão de primeiro uso nos cartões liberados do teste grátis
const TRIAL_TIPS: Record<string, string> = {
  "/dashboard/prescricoes": "Busque a conduta de um paciente que você atendeu hoje: queixa, diagnóstico ou medicamento.",
  "/dashboard/evolucoes": "Abra o modelo de evolução de um caso comum do seu plantão e veja quanto tempo economiza.",
  "/dashboard/calculadoras": "Calcule um escore ou uma dose que você usa no dia a dia, direto na tela.",
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

// MARKER_RC_2026_07_28
export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  const isAdmin = user?.role === "ADMIN";
  const isTester = user?.role === "TESTER";
  const hasPaid = isAdmin || isTester || (await canAccessPaidContent(session.user.id));
  const trialEndsAt = hasPaid ? null : await getActiveTrialEnd(session.user.id);
  const isTrial = trialEndsAt != null;
  if (!hasPaid && !isTrial) {
    redirect("/assinatura?motivo=acesso");
  }

  const trialStart = isTrial ? user?.trialStartedAt ?? null : null;
  const trialProgress = trialStart ? await getTrialProgress(session.user.id, trialStart) : null;
  const cobrancaTeste = isTrial ? await cobrancaDoTeste(session.user.id) : null;

  const subscription =
    user && !isAdmin && !isTester
      ? await db.subscription.findUnique({ where: { userId: user.id } })
      : null;

  const firstName = (session.user.name ?? "").split(" ")[0];

  const planLabel = isAdmin ? "Administrador" : isTester ? "Conta de testes" : isTrial ? "Teste grátis" : subscription?.plan === "ANNUAL" ? "Plano Anual" : "Plano Mensal";
  const isActive = isAdmin || isTester || isTrial || subscription?.status === "ACTIVE";
  const expiresAt = subscription?.currentPeriodEnd;

  // Tier de gamificação: usa data da assinatura ou, para admin/tester, a data de criação da conta
  const sinceDate = subscription?.createdAt ?? (isAdmin || isTester ? user?.createdAt : null) ?? null;
  const tier = sinceDate ? calcularTier(sinceDate) : null;

  // Novidades dos últimos dias; no teste, seções fechadas aparecem como "Para assinantes"
  const novidades = gruposNovidades().map((g) => ({
    ...g,
    bloqueado: isTrial && g.secao !== "plataforma" && !isTrialRoute(SECOES_NOVIDADE[g.secao].rota),
  }));

  return (
    <div className="flex-1 flex flex-col">
      {/* Header: saudação + busca única (o que o médico mais faz no plantão) */}
      <header className="relative z-20 rc-dark-glow text-white px-4 sm:px-8 pt-6 pb-7 sm:pt-8 sm:pb-9">
        <div className="max-w-5xl">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[#9ec4de] text-sm font-medium">{greeting()},</p>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-tight truncate">{firstName}</h1>
            </div>

            {/* Status da assinatura */}
            {(isAdmin || isTester || isTrial || subscription) ? (
              <div className={`shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border ${
                isAdmin
                  ? "bg-white/5 text-[#3db8d4] border-[#3db8d4]/30"
                  : isTester
                    ? "bg-amber-400/10 text-amber-300 border-amber-300/30"
                    : isActive
                      ? "bg-emerald-400/10 text-emerald-300 border-emerald-300/30"
                      : "bg-red-400/10 text-red-300 border-red-300/30"
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isAdmin ? "bg-[#3db8d4]" : isTester ? "bg-amber-400" : isActive ? "bg-emerald-400" : "bg-red-400"}`} />
                {planLabel}
              </div>
            ) : (
              <Link
                href="/assinatura"
                className="shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#3db8d4] text-[#0f2d4a] hover:bg-[#5cc8e8] transition-colors"
              >
                Assinar agora
              </Link>
            )}
          </div>

          {(tier && sinceDate) || (expiresAt && isActive) ? (
            <div className="mt-2 flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-[#b8d8ee]">
              {tier && sinceDate && (
                <span className="flex items-center gap-1.5">
                  <span className="text-base leading-none">{tier.emoji}</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold ${tier.badge}`}>{tier.nome}</span>
                  <span>desde {formatarSince(sinceDate)}</span>
                </span>
              )}
              {expiresAt && isActive && (
                <span>Acesso até {expiresAt.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}</span>
              )}
            </div>
          ) : null}

          {/* No teste, antes da 1ª conduta, o cartão "Comece por aqui" já faz a busca */}
          {!(trialProgress && !trialProgress.conduta) && (
            <div className="mt-6">
              <BuscaPainel />
            </div>
          )}
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 py-6 sm:p-8">
        {/* Teste: antes da 1ª conduta, uma tarefa direta; depois, o checklist */}
        {trialProgress && !trialProgress.conduta && <TrialFirstStep />}
        {trialProgress && trialProgress.conduta && <TrialChecklist progress={trialProgress} />}
        {cobrancaTeste && (
          <div className="mb-8">
            <CancelarTeste data={formatarDataCobranca(cobrancaTeste.data)} valor={(cobrancaTeste.valorCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} />
          </div>
        )}
        {novidades.length > 0 && <NovidadesCard grupos={novidades} />}

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base sm:text-lg font-bold text-[#0f2d4a] dark:text-white">
            {isTrial ? "Liberado no seu teste grátis" : "Por onde vamos começar hoje?"}
          </h2>
          <ThemeToggle variant="switch" />
        </div>

        {isTrial && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
            {sections.filter((s) => isTrialRoute(s.href)).map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="group bg-white dark:bg-[#172741] ring-2 ring-[#3db8d4]/60 rounded-[1.5rem] overflow-hidden hover:shadow-lg hover:ring-[#3db8d4] hover:-translate-y-0.5 transition-all flex flex-col"
              >
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl ${s.tile} flex items-center justify-center flex-shrink-0`}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d={s.icon} />
                      </svg>
                    </div>
                    <h3 className="font-extrabold text-[#0f2d4a] dark:text-[#e8edf5] text-base group-hover:text-[#1a6aad] dark:group-hover:text-[#3db8d4] transition-colors">
                      {s.label}
                    </h3>
                  </div>
                  <p className="text-[#0f2d4a] dark:text-[#bccbd8] text-sm leading-relaxed flex-1">
                    {TRIAL_TIPS[s.href] ?? s.description}
                  </p>
                  <span className="mt-4 text-sm font-bold text-[#1a6aad] dark:text-[#3db8d4]">Experimentar agora →</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {isTrial && (
          <h2 className="text-sm font-bold text-[#0f2d4a] dark:text-[#bccbd8] mb-3">Na assinatura completa você também tem</h2>
        )}

        <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
          {sections.filter((s) => !isTrial || !isTrialRoute(s.href)).map((s) => {
            const locked = isTrial && !isTrialRoute(s.href);
            return (
            <Link
              key={s.href}
              href={locked ? "/assinatura?motivo=teste" : s.href}
              className={`${locked ? "opacity-60 " : ""}group bg-white dark:bg-[#172741] ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 rounded-[1.5rem] overflow-hidden hover:shadow-[0_20px_40px_-25px_rgba(15,45,74,0.5)] hover:ring-[#3db8d4] hover:-translate-y-0.5 transition-all`}
            >
              <div className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl ${s.tile} flex items-center justify-center flex-shrink-0`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d={s.icon} />
                    </svg>
                  </div>
                  {locked ? (
                    <span className="text-[10px] font-bold bg-zinc-200 dark:bg-white/10 text-zinc-600 dark:text-[#bccbd8] px-2 py-1 rounded-lg leading-tight whitespace-nowrap w-fit">
                      🔒 Para assinantes
                    </span>
                  ) : s.badge && (
                    <span className="hidden sm:inline text-[10px] font-bold bg-[#3db8d4]/15 dark:bg-[#3db8d4]/20 text-[#1a6aad] dark:text-[#3db8d4] px-2.5 py-1 rounded-lg leading-tight whitespace-nowrap w-fit">
                      {s.badge}
                    </span>
                  )}
                </div>
                <h2 className="font-extrabold text-[#0f2d4a] dark:text-[#e8edf5] text-sm sm:text-base leading-snug mb-1 group-hover:text-[#1a6aad] dark:group-hover:text-[#3db8d4] transition-colors">
                  {s.label}
                </h2>
                <p className="hidden sm:block text-[#334e68] dark:text-[#bccbd8] text-sm leading-relaxed">{s.description}</p>
              </div>
            </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
