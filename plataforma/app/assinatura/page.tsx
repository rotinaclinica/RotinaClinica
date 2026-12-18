import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import PixelViewContent from "@/app/components/PixelViewContent";
import { auth } from "@/lib/auth";
import { trialEligibility, getActiveTrialEnd } from "@/lib/subscription";
import { shareMeta } from "@/lib/seo";
import { db } from "@/lib/db";
import { prescricoesMeta } from "@/lib/prescricoes-meta";
import { BONUS_ANUAL_ITENS, BONUS_ANUAL_TOTAL } from "@/lib/bonus-anual";
import { janelaBonusAnual } from "@/lib/promocoes";
import Reveal from "@/app/_components/home/Reveal";
import { DarkBackdrop, Pill, DISPLAY, JAKARTA, Seta, Estrelas, Marquee, RecursosBento, SectionHeading, SiteFooter, CtaBand, CARD, BTN_PRIMARY, BTN_GHOST_DARK, BTN_NAVY } from "@/app/_components/site/ui";

export const metadata = {
  title: "Planos e Assinatura",
  description:
    "Assine o Rotina Clínica e tenha acesso a prescrições prontas, calculadoras clínicas, casos, cursos e ebooks para o plantão, a UBS e a emergência. A partir de R$ 33,33/mês.",
  ...shareMeta(
    "/assinatura",
    "Assine o Rotina Clínica · a partir de R$ 33,33/mês",
    "Condutas prontas, modelos de evolução, calculadoras, casos, cursos e ebooks para o plantão, a UBS e a emergência. Garantia de 7 dias."
  ),
};

const monthlyItems = [
  "Condutas Clínicas e prescrições prontas",
  "Casos clínicos em imagem e vídeo",
  "Cursos e aulas online",
  "Ebooks e materiais em PDF",
  "Renovação automática no cartão",
  "Cancele quando quiser",
];

const annualItems = [
  "Tudo do plano mensal incluído",
  "Acesso garantido por 12 meses",
  "Equivale a 2 meses grátis",
  "Economize R$ 79 por ano",
  "Em até 12x sem juros no cartão",
];

const faqs = [
  { q: "O que são os bônus do plano anual?", a: `No anual você leva ${BONUS_ANUAL_TOTAL} em bônus que ficam com você mesmo se não renovar: o Manual Prático de Prescrições e o material de Sedação, Intubação e Ventilação Mecânica em PDF para baixar, e o curso Destravando o Plantão com acesso vitalício.` },
  { q: "Posso cancelar quando quiser?", a: "Sim. No plano mensal você cancela a qualquer momento, sem multa. No plano anual, o acesso se mantém até o fim do período contratado." },
  { q: "O conteúdo é atualizado com frequência?", a: "Sim. Novos casos clínicos toda semana e prescrições revisadas continuamente com base nas diretrizes mais recentes." },
  { q: "Funciona no celular?", a: "Perfeitamente. A plataforma é totalmente responsiva — acesse pelo celular, tablet ou computador, em qualquer lugar." },
  { q: "Como funciona o acesso após o pagamento?", a: "Imediatamente após a confirmação do pagamento você recebe o acesso completo à plataforma." },
];

function Check({ dark = false }: { dark?: boolean }) {
  return (
    <svg className="flex-shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={dark ? "#0f2d4a" : "#3db8d4"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

export default async function AssinaturaPage({
  searchParams,
}: {
  searchParams: Promise<{ motivo?: string }>;
}) {
  const { motivo } = await searchParams;
  const semAcesso = motivo === "acesso";
  const doTeste = motivo === "teste";

  // Teste grátis: visitante sempre pode; logado só se ainda não usou
  const session = await auth();
  let podeTestar = !session?.user?.id;
  if (session?.user?.id && !(await getActiveTrialEnd(session.user.id))) {
    podeTestar = (await trialEligibility(session.user.id)).ok;
  }
  // Quem perdeu o acesso (assinatura vencida ou teste terminado) via só um aviso genérico
  // e precisava rolar até os planos: agora vê o próprio caso e um botão direto para voltar.
  let exAssinatura: { venceu: string; plano: "mensal" | "anual" } | null = null;
  let testeTerminou = false;
  if (semAcesso && session?.user?.id && !podeTestar) {
    const u = await db.user.findUnique({
      where: { id: session.user.id },
      select: { trialStartedAt: true, subscription: { select: { plan: true, currentPeriodEnd: true } } },
    });
    if (u?.subscription) {
      const fim = u.subscription.currentPeriodEnd;
      exAssinatura = {
        // Cancelada antes do fim do período: não dá para dizer "venceu em" uma data futura
        venceu: fim > new Date() ? "" : fim.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }),
        plano: u.subscription.plan === "ANNUAL" ? "anual" : "mensal",
      };
    } else if (u?.trialStartedAt) {
      testeTerminou = true;
    }
  }
  const testeHref = (medium: string) => `/teste?utm_source=site&utm_medium=${medium}&utm_campaign=teste-gratis`;
  return (
    <main data-theme="light" className="min-h-screen bg-white overflow-x-hidden">
      <PixelViewContent name="Planos" />
      <Navbar />
      {doTeste && (
        <div className="bg-[#e8f6fa] border-b border-[#3db8d4]/40 px-4 py-3 text-center">
          <p className="text-[#0f2d4a] text-sm font-medium">
            Esta área é exclusiva para assinantes.{" "}
            <span className="font-bold">Assine no cartão e tenha acesso completo, com renovação automática.</span>
          </p>
        </div>
      )}
      {semAcesso && podeTestar && session?.user?.id && (
        <div className="bg-[#0f2d4a] border-b border-[#3db8d4]/40 px-4 py-4">
          <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <p className="text-white text-sm sm:text-base font-semibold">
              🎁 Você ainda pode testar grátis por 7 dias.
              <span className="block text-[#a9bccd] text-xs sm:text-sm font-normal">Condutas, modelos de evolução e calculadoras liberadas na hora!</span>
            </p>
            <Link href={testeHref("planos-topo")} className="shrink-0 bg-[#3db8d4] hover:bg-[#2fa6c2] text-[#0a1626] font-bold text-sm px-5 py-2.5 rounded-lg transition-colors">
              Ativar meus 7 dias grátis →
            </Link>
          </div>
        </div>
      )}
      {(exAssinatura || testeTerminou) && (
        <div className="bg-[#0f2d4a] border-b border-[#3db8d4]/40 px-4 py-4">
          <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <p className="text-white text-sm sm:text-base font-semibold">
              {exAssinatura
                ? exAssinatura.venceu ? `Sua assinatura venceu em ${exAssinatura.venceu}.` : "Sua assinatura foi encerrada."
                : "Seu teste grátis terminou."}
              <span className="block text-[#a9bccd] text-xs sm:text-sm font-normal">
                {exAssinatura
                  ? "Suas anotações e seu histórico continuam salvos. Reative e volte de onde parou."
                  : "Gostou? Assine e continue com condutas, modelos de evolução e calculadoras no plantão."}
              </span>
            </p>
            <Link
              href={`/checkout?plano=${exAssinatura?.plano ?? "mensal"}`}
              className="shrink-0 bg-[#3db8d4] hover:bg-[#2fa6c2] text-[#0a1626] font-bold text-sm px-5 py-2.5 rounded-lg transition-colors"
            >
              {exAssinatura ? "Reativar meu acesso →" : "Continuar com o Rotina Clínica →"}
            </Link>
          </div>
        </div>
      )}
      {semAcesso && !(podeTestar && session?.user?.id) && !exAssinatura && !testeTerminou && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 text-center">
          <p className="text-amber-800 text-sm font-medium">
            Sua conta não possui uma assinatura ativa.{" "}
            <span className="font-bold">Assine um plano para acessar a plataforma.</span>
          </p>
        </div>
      )}

      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden bg-[#0b2238] text-white">
        <DarkBackdrop />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-24 grid lg:grid-cols-[1.15fr_0.85fr] gap-12 items-center">
          <div className="rc-pop">
            <Pill>Acesso completo à plataforma</Pill>
            <h1 className={`mt-6 ${DISPLAY} text-[2.6rem] sm:text-6xl lg:text-7xl`}>
              Tudo para atender <span className="text-[#3db8d4]">com segurança</span>
            </h1>
            <p className="mt-6 text-[#b8d8ee] text-base sm:text-lg leading-relaxed max-w-xl">
              Prescrições prontas, casos clínicos, videoaulas e materiais de apoio — uma plataforma completa para quem atua na linha de frente.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <a href="#planos" className={BTN_PRIMARY}>
                Ver planos
                <span className="transition-transform group-hover:translate-x-1"><Seta /></span>
              </a>
              {podeTestar && (
                <Link href={testeHref("planos-hero")} className={BTN_GHOST_DARK}>
                  Testar grátis por 7 dias
                </Link>
              )}
            </div>
          </div>

          {/* Números em cards flutuando */}
          <div className="grid grid-cols-3 lg:grid-cols-1 gap-3 lg:gap-4 lg:max-w-xs lg:ml-auto w-full rc-pop" style={{ animationDelay: "150ms" }}>
            {[
              { value: "900+", label: "Alunos", cls: "bg-white text-[#0f2d4a]", rot: "-3deg" },
              { value: "50k+", label: "Seguidores", cls: "bg-[#3db8d4] text-[#0f2d4a]", rot: "2deg" },
              { value: "2023", label: "Fundado em", cls: "bg-[#1a6aad] text-white", rot: "-2deg" },
            ].map(({ value, label, cls, rot }, i) => (
              <div key={label} className={`rc-float rounded-[1.5rem] px-4 py-4 sm:px-6 sm:py-5 shadow-xl ${cls}`} style={{ ["--rc-rot" as string]: rot, animationDelay: `${i * 0.8}s` }}>
                <p className={`${JAKARTA} text-2xl sm:text-4xl font-extrabold leading-none`}>{value}</p>
                <p className="text-[11px] sm:text-sm font-semibold mt-1.5 opacity-80">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Marquee />

      {/* ───────── BENEFÍCIOS ───────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <SectionHeading eyebrow="O que você recebe" title="Tudo em" highlight="um só lugar" />
          <RecursosBento totalCondutas={prescricoesMeta.length} />
        </div>
      </section>

      {/* ───────── DEPOIMENTOS ───────── */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6 bg-[#0b2238] text-white">
        <div aria-hidden="true" className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] rounded-full bg-[#1a6aad]/30 blur-[120px]" />
        <div className="relative max-w-6xl mx-auto">
          <SectionHeading dark center eyebrow="Quem conhece, confia" title="Avaliado por" highlight="centenas de alunos" subtitle="Os ebooks e cursos que fazem parte da plataforma já foram avaliados por centenas de alunos." />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { nome: "Ruth", texto: "Pensado exatamente para o que é mais necessário na prática clínica — seja no pronto-socorro, na enfermaria ou nos ambulatórios. As referências são de fontes sérias e atualizadas." },
              { nome: "Felipe", texto: "Muito completo! Tem tudo que a gente precisa. O material descomplica esse assunto. Muito bom mesmo!" },
              { nome: "José", texto: "Muito bom." },
              { nome: "Leticia", texto: "Material super completo. Atualizado, claro e objetivo. Muito prático e com ótimas referências. Indispensável para os plantões, realmente facilita e otimiza os atendimentos. Excelente!!" },
            ].map(({ nome, texto }, i) => (
              <Reveal key={nome} delay={(i % 4) * 80}>
                <figure className={`h-full rounded-[1.75rem] p-6 flex flex-col gap-4 ${i % 3 === 0 ? "bg-white text-[#0f2d4a]" : "bg-white/[0.06] border border-white/10 text-white"}`}>
                  <div className="flex items-center justify-between">
                    <Estrelas size={14} />
                    <span className={`${JAKARTA} text-4xl leading-none text-[#3db8d4]`}>&ldquo;</span>
                  </div>
                  <blockquote className={`text-sm leading-relaxed flex-1 ${i % 3 === 0 ? "text-[#334e68]" : "text-[#cfe3f0]"}`}>{texto}</blockquote>
                  <figcaption className="text-xs font-extrabold uppercase tracking-widest">{nome}</figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-[#9ec4de] font-semibold mr-1">Também avaliaram com 5 estrelas:</span>
            {["Cinthia", "Amanda", "Marlon", "Beatriz", "Susanna", "Larissa", "Mariza"].map((nome) => (
              <span key={nome} className="inline-flex items-center gap-1 bg-white/5 border border-white/10 rounded-full px-3 py-1 text-xs text-white/85 font-medium">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="#f59e0b"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
                {nome}
              </span>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ───────── STACK DE VALOR ───────── */}
      <section className="px-4 sm:px-6 py-16 sm:py-24 bg-[#eef6fb]">
        <Reveal className="max-w-3xl mx-auto">
          <p className="text-[#1a6aad] text-sm font-bold uppercase tracking-widest text-center mb-3">Tudo isso está dentro da sua assinatura</p>
          <h2 className={`${DISPLAY} text-center text-[#0f2d4a] text-3xl sm:text-5xl mb-10`}>
            Separado, sairia <span className="text-[#1a6aad] line-through decoration-[#3db8d4] decoration-4">R$ 541</span>
          </h2>
          <div className="space-y-3">
            {[
              { title: "Manual Prático de Prescrições: Da UBS à Emergência", price: "R$ 97", cls: "bg-[#0f2d4a] text-white" },
              { title: "Sedação, Intubação e Ventilação Mecânica", price: "R$ 47", cls: "bg-[#3db8d4] text-[#0f2d4a]" },
              { title: "Destravando o Plantão (Curso Online)", price: "R$ 397", cls: "bg-[#1a6aad] text-white" },
            ].map((p) => (
              <div key={p.title} className={`flex items-center justify-between gap-4 rounded-2xl px-5 py-4 ${p.cls}`}>
                <span className="text-sm sm:text-base font-semibold">{p.title}</span>
                <span className={`${JAKARTA} text-lg sm:text-xl font-extrabold shrink-0`}>{p.price}</span>
              </div>
            ))}
          </div>
          <div className={`mt-4 ${CARD} px-5 py-6 text-center`}>
            <p className="text-[#0f2d4a] font-bold text-sm sm:text-base">
              + calculadoras e escores, casos clínicos detalhados, aulas online e novos conteúdos adicionados constantemente, sempre baseados nas melhores evidências da literatura médica.
            </p>
            <p className={`${JAKARTA} text-[#1a6aad] font-extrabold text-2xl sm:text-3xl mt-3`}>a partir de R$ 33,33/mês</p>
          </div>
        </Reveal>
      </section>

      {/* ───────── PLANOS ───────── */}
      <section id="planos" className="relative overflow-hidden bg-[#0b2238] py-16 sm:py-24 px-4 sm:px-6 scroll-mt-16">
        <DarkBackdrop />
        <div className="relative max-w-4xl mx-auto">
          <SectionHeading dark center eyebrow="Escolha seu plano" title="Invista na" highlight="sua carreira" />

          <div className="flex flex-col gap-6">
            {/* Anual — destaque principal */}
            <Reveal>
              <div className="relative rounded-[2.25rem] bg-gradient-to-br from-[#163f68] to-[#0f2d4a] p-6 sm:p-10 shadow-[0_40px_80px_-30px_rgba(61,184,212,0.55)] ring-2 ring-[#3db8d4]/60">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#3db8d4] text-[#0f2d4a] text-xs font-extrabold px-5 py-1.5 rounded-full uppercase tracking-wider shadow-md whitespace-nowrap">
                  {janelaBonusAnual() ? "🎄 Natal: 14 meses pelo preço de 12 · até 31/12" : "⭐ Recomendado — Melhor valor"}
                </div>
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mt-2">
                  <div>
                    <p className="text-[#9ec4de] text-sm font-bold uppercase tracking-widest mb-3">Plano Anual</p>
                    <div className="flex items-end gap-1 text-white">
                      <span className="text-[#9ec4de] text-xl font-semibold leading-none pb-2">R$</span>
                      <span className={`${JAKARTA} text-7xl sm:text-8xl font-extrabold leading-none tracking-tight`}>33</span>
                      <span className={`${JAKARTA} text-3xl sm:text-4xl font-extrabold leading-none pb-1`}>,33</span>
                      <span className="text-[#9ec4de] text-lg pb-2 ml-1">/mês</span>
                    </div>
                    <p className="text-[#9ec4de] text-sm mt-2">R$ 400/ano · em até 12x sem juros no cartão</p>
                  </div>
                  <div className="flex flex-wrap gap-2 md:justify-end">
                    <span className="bg-[#3db8d4] text-[#0f2d4a] text-xs font-extrabold px-3.5 py-1.5 rounded-full">Economize R$ 79/ano</span>
                    <span className="bg-white/10 text-white text-xs font-bold px-3.5 py-1.5 rounded-full">2 meses grátis</span>
                  </div>
                </div>
                <ul className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  {annualItems.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm sm:text-base text-white/90">
                      <Check />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 rounded-2xl border border-[#3db8d4]/50 bg-[#3db8d4]/10 px-5 py-4">
                  <p className="text-[#7fd6ea] text-xs font-extrabold uppercase tracking-wider">
                    🎁 Bônus exclusivos do anual · {BONUS_ANUAL_TOTAL} que ficam com você para sempre
                  </p>
                  <ul className="mt-3 space-y-2">
                    {BONUS_ANUAL_ITENS.map((b) => (
                      <li key={b.titulo} className="flex items-start justify-between gap-3 text-sm text-white/90 leading-snug">
                        <span>
                          <span className="font-semibold text-white">{b.titulo}</span> · {b.detalhe}
                        </span>
                        <span className="font-semibold whitespace-nowrap text-white/70">{b.preco}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-white/70">Mesmo se você não renovar, os bônus continuam na sua conta.</p>
                </div>
                <Link
                  href="/checkout?plano=anual"
                  className="mt-8 group flex items-center justify-center gap-2 bg-[#3db8d4] hover:bg-[#5cc8e8] text-[#0f2d4a] font-extrabold py-4 rounded-full transition-all shadow-[0_12px_30px_-8px_rgba(61,184,212,0.7)] text-base sm:text-lg"
                >
                  Assinar agora — R$ 33,33/mês
                  <span className="transition-transform group-hover:translate-x-1"><Seta /></span>
                </Link>
                <p className="flex items-center justify-center gap-2 mt-3 text-xs text-white/70">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  Garantia de 7 dias — se não gostar, devolvemos 100%
                </p>
              </div>
            </Reveal>

            {/* Mensal — secundário */}
            <Reveal delay={100}>
              <div className="relative bg-white rounded-[2rem] p-6 sm:p-8 flex flex-col md:flex-row md:items-center gap-6">
                <span className="absolute -top-3 left-6 bg-[#3db8d4] text-[#0f2d4a] text-xs font-bold px-3 py-1 rounded-full">Sem compromisso</span>
                <div className="md:flex-1">
                  <p className="text-[#1a6aad] text-xs font-bold uppercase tracking-widest mb-3">Plano Mensal</p>
                  <div className="flex items-end gap-1 text-[#0f2d4a]">
                    <span className={`${JAKARTA} text-5xl font-extrabold leading-none`}>R$ 39</span>
                    <span className={`${JAKARTA} text-2xl font-extrabold leading-none pb-0.5 opacity-70`}>,90</span>
                    <span className="text-zinc-500 text-sm pb-1 ml-1">/mês</span>
                  </div>
                  <p className="text-zinc-500 text-sm mt-1">no cartão, sem se preocupar com o vencimento</p>
                </div>
                <ul className="md:flex-1 space-y-2">
                  {monthlyItems.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-[#334e68]">
                      <Check dark />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="md:w-44 flex-shrink-0">
                  <Link href="/checkout?plano=mensal" className="block text-center bg-[#0f2d4a] text-white font-bold py-3.5 rounded-full hover:bg-[#1a3d5c] transition-all shadow text-sm">
                    Assinar mensal
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          <p className="text-center text-[#9ec4de] text-xs mt-8 font-medium">Pagamento seguro · Acesso imediato após confirmação</p>

          {podeTestar && (
            <Reveal className="mt-10 rounded-[1.75rem] border border-[#3db8d4]/40 bg-[#3db8d4]/10 px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <p className={`${JAKARTA} text-white font-extrabold text-xl uppercase tracking-tight`}>Ainda em dúvida?</p>
                <p className="text-[#a9bccd] text-sm mt-1">Teste grátis por 7 dias: condutas, modelos de evolução e calculadoras liberadas!</p>
              </div>
              <Link href={testeHref("planos-rodape")} className="shrink-0 bg-white hover:bg-[#e8f6fa] text-[#0f2d4a] font-bold px-6 py-3 rounded-full transition-colors">
                Testar grátis →
              </Link>
            </Reveal>
          )}
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section className="px-4 sm:px-6 py-16 sm:py-24 bg-white">
        <div className="max-w-3xl mx-auto">
          <SectionHeading center title="Dúvidas" highlight="frequentes" />
          <div className="space-y-3">
            {faqs.map(({ q, a }) => (
              <Reveal key={q}>
                <details className="group rounded-[1.5rem] bg-[#f4f8fc] open:bg-[#0f2d4a] transition-colors overflow-hidden">
                  <summary className="flex items-center justify-between px-6 py-5 cursor-pointer font-bold text-[#0f2d4a] group-open:text-white list-none select-none">
                    {q}
                    <span className="flex-shrink-0 ml-4 w-8 h-8 rounded-full bg-white group-open:bg-[#3db8d4] text-[#0f2d4a] flex items-center justify-center transition-transform duration-200 group-open:rotate-45">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                    </span>
                  </summary>
                  <div className="px-6 pb-6">
                    <p className="text-[#b8d8ee] text-sm sm:text-base leading-relaxed">{a}</p>
                  </div>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        flushTop
        title={<>Pronto para dar<br />o próximo passo?</>}
        subtitle="Junte-se aos mais de 900 alunos que já estão atendendo com mais segurança e efetividade."
      >
        <a href="#planos" className={BTN_NAVY}>
          Escolher meu plano
          <span className="transition-transform group-hover:translate-x-1"><Seta /></span>
        </a>
      </CtaBand>

      <SiteFooter />
    </main>
  );
}
