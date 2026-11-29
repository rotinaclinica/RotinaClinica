export const revalidate = 300;

import { shareMeta } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Rotina Clínica · Condutas prontas para o plantão" },
  description:
    "Mais de 250 condutas clínicas, modelos de evolução, calculadoras, casos e cursos para médicos e estudantes no plantão, PS, UPA e UBS.",
  ...shareMeta(
    "/",
    "Rotina Clínica · Condutas prontas para o plantão",
    "Mais de 250 condutas clínicas, modelos de evolução, calculadoras, casos e cursos para médicos e estudantes no plantão, PS, UPA e UBS."
  ),
};

import Link from "next/link";
import { readFileSync } from "fs";
import { join } from "path";
import CopyEmailButton from "@/app/components/CopyEmailButton";
import Navbar from "@/app/components/Navbar";
import PrescricaoContent from "@/app/dashboard/prescricoes/PrescricaoContent";
import { prescricoesMeta } from "@/lib/prescricoes-meta";
import Reveal from "@/app/_components/home/Reveal";
import CondutasCarousel, { type CondutaCard } from "@/app/_components/home/CondutasCarousel";
import { Seta, Estrelas, Marquee, RecursosBento, SiteFooter, CtaBand, BTN_NAVY } from "@/app/_components/site/ui";

const TESTE_HERO = "/teste?utm_source=site&utm_medium=home-hero&utm_campaign=teste-gratis";
const TESTE_FINAL = "/teste?utm_source=site&utm_medium=home-final&utm_campaign=teste-gratis";

/** Trecho real de uma conduta (Anafilaxia) para o celular do hero. */
function trechoHero(): string {
  try {
    const all: Record<string, string> = JSON.parse(
      readFileSync(join(process.cwd(), "lib", "prescricoes-content.json"), "utf-8")
    );
    return (all["2"] ?? "").split("\n").slice(0, 9).join("\n");
  } catch {
    return "";
  }
}

/** Mistura as categorias (uma de cada por vez) para o carrossel "Todas". */
function condutasCarrossel(): { condutas: CondutaCard[]; categorias: string[] } {
  const ordem = [
    "Emergência",
    "Temas PS/UPA",
    "UBS/Atenção primária",
    "IOT, Sedação e VM",
    "Medicamento",
    "Clínica Médica",
    "Guias práticos",
  ];
  const porCat = new Map<string, CondutaCard[]>();
  for (const m of prescricoesMeta) {
    if (m.titulo.toLowerCase().startsWith("introdução")) continue;
    const arr = porCat.get(m.categoria) ?? [];
    arr.push({ id: m.id, titulo: m.titulo, categoria: m.categoria });
    porCat.set(m.categoria, arr);
  }
  const categorias = ordem.filter((c) => porCat.has(c));
  const mix: CondutaCard[] = [];
  let i = 0;
  while (mix.length < 120 && categorias.some((c) => (porCat.get(c)?.length ?? 0) > i)) {
    for (const c of categorias) {
      const item = porCat.get(c)?.[i];
      if (item) mix.push(item);
    }
    i++;
  }
  return { condutas: mix, categorias };
}

const DEPOIMENTOS = [
  { nome: "Joana", texto: "Melhor aquisição possível! Está sendo meu amigo fiel em todos os plantões. Não deixa ninguém passar sufoco no plantão." },
  { nome: "Anna", texto: "Indico para todos os médicos recém formados que querem manejar seus pacientes com mais rapidez e com prescrições baseadas em evidências. Vai ser o seu melhor amigo de plantão." },
  { nome: "Leticia", texto: "Indispensável para os plantões. Atualizado, claro e objetivo. Muito prático e com ótimas referências. Realmente facilita e otimiza os atendimentos." },
  { nome: "Mateus", texto: "Produto excelente. O conteúdo é confiável, baseado em evidências, completo e reúne todos os principais tópicos da prática do generalista. O uso também é muito prático e tem uma facilidade na navegação do documento. Recomendo bastante!!!" },
];

export default function HomePage() {
  const totalCondutas = prescricoesMeta.length;
  const trecho = trechoHero();
  const { condutas, categorias } = condutasCarrossel();

  return (
    <main data-theme="light" className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />

      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden bg-[#0b2238] text-white">
        {/* brilhos e grade */}
        <div aria-hidden="true" className="absolute -top-40 -right-40 w-[620px] h-[620px] rounded-full bg-[#3db8d4]/25 blur-[120px]" />
        <div aria-hidden="true" className="absolute -bottom-52 -left-40 w-[520px] h-[520px] rounded-full bg-[#1a6aad]/40 blur-[120px]" />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "56px 56px" }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 md:pt-16 md:pb-24 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-8 items-center">
          {/* Texto */}
          <div className="rc-pop">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#9fdcec] backdrop-blur">
              <span className="w-2 h-2 rounded-full bg-[#3db8d4] animate-pulse" />
              {totalCondutas} condutas · UBS · UPA · PS · Emergência
            </span>

            <h1 className="mt-6 font-extrabold uppercase tracking-[-0.03em] leading-[0.92] text-[3.1rem] sm:text-6xl lg:text-7xl xl:text-[5rem]">
              Nunca mais
              <br />
              trave <span className="ml-[0.4em] text-[#3db8d4]">no</span>
              <br />
              <span className="relative inline-block text-[#3db8d4]">
                plantão
                <svg aria-hidden="true" viewBox="0 0 300 20" className="absolute left-0 -bottom-2 sm:-bottom-3 w-full h-3 sm:h-4" preserveAspectRatio="none"><path d="M3 14 C 80 4, 200 4, 297 12" stroke="#3db8d4" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.55" /></svg>
              </span>
            </h1>

            <p className="mt-8 text-[#b8d8ee] text-base sm:text-lg leading-relaxed max-w-xl">
              O <span className="font-semibold text-white">Rotina Clínica</span> acompanha você desde o internato, passando por UBS, plantões em UPA e no PS, até os plantões na emergência. Condutas práticas, baseadas em evidências, na palma da sua mão.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href={TESTE_HERO}
                className="group inline-flex items-center justify-center gap-2 bg-[#3db8d4] hover:bg-[#5cc8e8] text-[#0f2d4a] font-extrabold px-8 py-4 rounded-full transition-all shadow-[0_12px_30px_-8px_rgba(61,184,212,0.7)] text-base sm:text-lg"
              >
                Testar grátis por 7 dias
                <span className="transition-transform group-hover:translate-x-1"><Seta /></span>
              </Link>
              <Link
                href="/assinatura#planos"
                className="inline-flex items-center justify-center gap-2 border-2 border-white/30 hover:border-white hover:bg-white/10 text-white font-bold px-8 py-4 rounded-full transition-all text-base sm:text-lg"
              >
                Ver planos
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-[#9ec4de]">
              <span className="flex items-center gap-2">
                <Estrelas size={14} />
                <span><strong className="text-white">900+ alunos</strong> na comunidade</span>
              </span>
              <span className="hidden sm:inline text-white/20">|</span>
              <span>
                Já tem conta?{" "}
                <Link href="/login" className="text-[#3db8d4] font-bold hover:underline">Entrar →</Link>
              </span>
            </div>
          </div>

          {/* Celular + elementos flutuando */}
          <div className="relative mx-auto w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[400px] rc-pop" style={{ animationDelay: "150ms" }}>
            <div aria-hidden="true" className="absolute inset-6 rounded-[3rem] bg-[#3db8d4]/30 blur-3xl" />

            {/* Celular */}
            <div className="relative mx-auto w-[78%] sm:w-[80%] rounded-[2.6rem] bg-[#050f1a] p-2.5 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/10 rotate-[-3deg]">
              <div className="relative rounded-[2.1rem] overflow-hidden bg-white h-[440px] sm:h-[500px]">
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-5 rounded-full bg-[#050f1a] z-10" />
                <div className="bg-[#0f2d4a] px-4 pt-10 pb-3">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-red-300">Emergência</p>
                  <p className="font-[family-name:var(--font-jakarta)] text-white text-lg font-extrabold leading-tight">Anafilaxia</p>
                </div>
                <div data-theme="light" className="pointer-events-none select-none px-3 pt-3 text-[0.8rem] origin-top-left">
                  <div className="scale-[0.82] origin-top-left w-[122%]">
                    <PrescricaoContent conteudo={trecho} />
                  </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white via-white/90 to-transparent" />
              </div>
            </div>

            {/* Chips flutuando */}
            <div className="rc-float absolute -left-1 sm:-left-14 lg:-left-20 top-0 sm:top-36 rounded-2xl bg-white text-[#0f2d4a] px-3.5 py-2.5 shadow-xl" style={{ ["--rc-rot" as string]: "-6deg", animationDelay: "0s" }}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1a6aad]">Calculadora</p>
              <p className="font-[family-name:var(--font-jakarta)] font-extrabold text-sm">CURB-65</p>
            </div>
            <div className="rc-float absolute -right-1 sm:-right-6 top-28 rounded-2xl bg-[#3db8d4] text-[#0f2d4a] px-3.5 py-2.5 shadow-xl" style={{ ["--rc-rot" as string]: "5deg", animationDelay: "1.2s" }}>
              <p className="text-[10px] font-bold uppercase tracking-wider">Busca</p>
              <p className="font-[family-name:var(--font-jakarta)] font-extrabold text-sm">CID-10</p>
            </div>
            <div className="rc-float absolute -left-3 sm:-left-14 lg:-left-20 bottom-10 rounded-2xl bg-[#1a6aad] text-white px-3.5 py-2.5 shadow-xl" style={{ ["--rc-rot" as string]: "4deg", animationDelay: "2.1s" }}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#bfe3f5]">Modelo de evolução</p>
              <p className="font-[family-name:var(--font-jakarta)] font-extrabold text-sm">Urticária</p>
            </div>
            <div className="rc-float absolute -right-2 sm:-right-8 bottom-8 rounded-2xl bg-white text-[#0f2d4a] px-4 py-3 shadow-xl flex items-center gap-2.5" style={{ ["--rc-rot" as string]: "-4deg", animationDelay: "0.6s" }}>
              <span className="font-[family-name:var(--font-jakarta)] text-2xl font-extrabold text-[#1a6aad] leading-none">{totalCondutas}</span>
              <span className="text-[11px] font-semibold leading-tight">condutas<br />prontas</span>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── FAIXA CONTÍNUA ───────── */}
      <Marquee />

      {/* ───────── TUDO EM UM SÓ LUGAR (bento colorido) ───────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <Reveal className="max-w-2xl mb-10 sm:mb-14">
            <span className="text-[#1a6aad] text-sm font-bold tracking-widest uppercase">Tudo em um só lugar</span>
            <h2 className="mt-3 font-extrabold uppercase tracking-[-0.03em] leading-[0.95] text-[#0f2d4a] text-4xl sm:text-5xl lg:text-6xl">
              Uma plataforma,<br /><span className="text-[#3db8d4]">o plantão inteiro</span>
            </h2>
            <p className="mt-4 text-[#334e68] text-base sm:text-lg">Projetada para te acompanhar em todos os cenários — do internato à emergência.</p>
          </Reveal>

          <RecursosBento totalCondutas={totalCondutas} />
        </div>
      </section>

      {/* ───────── CARROSSEL DE CONDUTAS ───────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-[#eef6fb]">
        <div className="max-w-6xl mx-auto">
          <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
            <div>
              <span className="text-[#1a6aad] text-sm font-bold tracking-widest uppercase">Do PS à UBS</span>
              <h2 className="mt-3 font-extrabold uppercase tracking-[-0.03em] leading-[0.95] text-[#0f2d4a] text-4xl sm:text-5xl lg:text-6xl">
                Achou o tema,<br /><span className="text-[#1a6aad]">achou a conduta</span>
              </h2>
            </div>
            <p className="text-[#334e68] max-w-sm md:text-right">Alguns dos {totalCondutas} temas que você encontra em segundos na plataforma.</p>
          </Reveal>
          <Reveal>
            <CondutasCarousel condutas={condutas} categorias={categorias} />
          </Reveal>
        </div>
      </section>

      {/* ───────── DEPOIMENTOS ───────── */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6 bg-[#0b2238] text-white">
        <div aria-hidden="true" className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] rounded-full bg-[#1a6aad]/30 blur-[120px]" />
        <div className="relative max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[#3db8d4] text-sm font-bold tracking-widest uppercase">Quem conhece, confia</span>
            <h2 className="mt-3 font-extrabold uppercase tracking-[-0.03em] leading-[0.95] text-4xl sm:text-5xl lg:text-6xl">
              Seu melhor amigo <span className="text-[#3db8d4]">de plantão</span>
            </h2>
            <p className="mt-4 text-[#9ec4de]">Os ebooks e cursos que fazem parte da plataforma já foram avaliados por centenas de alunos.</p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DEPOIMENTOS.map(({ nome, texto }, i) => (
              <Reveal key={nome} delay={(i % 2) * 100}>
                <figure className={`h-full rounded-[1.75rem] p-6 sm:p-7 flex flex-col gap-4 ${i === 0 || i === 3 ? "bg-white text-[#0f2d4a]" : "bg-white/[0.06] border border-white/10 text-white"}`}>
                  <div className="flex items-center justify-between">
                    <Estrelas size={15} />
                    <span className={`font-[family-name:var(--font-jakarta)] text-5xl leading-none ${i === 0 || i === 3 ? "text-[#3db8d4]" : "text-[#3db8d4]/70"}`}>&ldquo;</span>
                  </div>
                  <blockquote className={`text-base leading-relaxed flex-1 ${i === 0 || i === 3 ? "text-[#334e68]" : "text-[#cfe3f0]"}`}>{texto}</blockquote>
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

      {/* ───────── POR QUE O ROTINA CLÍNICA ───────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <Reveal>
            <span className="text-[#1a6aad] text-sm font-bold tracking-widest uppercase">Por que o Rotina Clínica?</span>
            <h2 className="mt-3 font-extrabold uppercase tracking-[-0.03em] leading-[0.95] text-[#0f2d4a] text-4xl sm:text-5xl lg:text-6xl">
              Uma comunidade<br /><span className="text-[#3db8d4]">que cresce com você</span>
            </h2>
            <ul className="mt-8 space-y-5">
              {[
                { t: "Fundado em 2023", d: "Desde 2023 formando estudantes, médicas e médicos mais preparados. Mais de 127 alunos já passaram pelos nossos cursos presenciais — parte de uma comunidade de 900+ alunos." },
                { t: "Conteúdo produzido por especialistas", d: "Todo o conteúdo é desenvolvido por especialistas em clínica médica, com foco em aplicação prática e segurança no atendimento." },
                { t: "Adaptado para sua realidade", d: "Do internato à emergência: conteúdo pensado para quem atua na UBS, PS, UPA e emergência. Discussão de casos clínicos reais toda semana." },
              ].map((x, i) => (
                <li key={x.t} className="flex gap-4">
                  <span className="shrink-0 w-10 h-10 rounded-full bg-[#e3f4f9] text-[#1a6aad] font-[family-name:var(--font-jakarta)] font-extrabold flex items-center justify-center">{i + 1}</span>
                  <div>
                    <p className="font-extrabold text-[#0f2d4a] text-lg">{x.t}</p>
                    <p className="text-[#334e68] text-sm sm:text-base leading-relaxed mt-1">{x.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120} className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative rounded-[2.25rem] overflow-hidden aspect-[4/5] sm:aspect-[5/5] shadow-[0_30px_60px_-20px_rgba(15,45,74,0.45)] rotate-[1.5deg]">
              <img src="/images/turma.jpg" alt="Turma de curso presencial do Rotina Clínica" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b2238]/80 via-transparent to-transparent" />
              <p className="absolute left-5 bottom-5 right-5 text-white font-[family-name:var(--font-jakarta)] font-extrabold uppercase text-xl sm:text-2xl leading-tight">Cursos presenciais<br /><span className="text-[#3db8d4]">127+ alunos</span></p>
            </div>
            <a
              href="https://instagram.com/rotina.clinica"
              target="_blank"
              rel="noopener noreferrer"
              className="rc-float absolute -top-5 -left-3 sm:-left-8 rounded-2xl bg-white px-4 py-3 shadow-xl flex items-center gap-3"
              style={{ ["--rc-rot" as string]: "-5deg" }}
            >
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#833ab4] via-[#e1306c] to-[#fcb045] flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 2H7a5 5 0 0 0-5 5v10a5 5 0 0 0 5 5h10a5 5 0 0 0 5-5V7a5 5 0 0 0-5-5Z" /><circle cx="12" cy="12" r="3" /><circle cx="17.5" cy="6.5" r="1" fill="white" stroke="none" /></svg>
              </span>
              <span className="leading-tight">
                <span className="block font-[family-name:var(--font-jakarta)] font-extrabold text-[#0f2d4a]">+50 mil</span>
                <span className="block text-xs text-[#334e68]">no Instagram</span>
              </span>
            </a>
            <a
              href="https://www.youtube.com/@RotinaClinica"
              target="_blank"
              rel="noopener noreferrer"
              className="rc-float absolute -bottom-5 -right-2 sm:-right-6 rounded-2xl bg-[#0f2d4a] px-4 py-3 shadow-xl flex items-center gap-3"
              style={{ ["--rc-rot" as string]: "4deg", animationDelay: "1.5s" }}
            >
              <span className="w-10 h-10 rounded-xl bg-[#ff0000] flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8Z" /><polygon points="9.75,15.5 15.5,12 9.75,8.5" fill="#ff0000" /></svg>
              </span>
              <span className="leading-tight">
                <span className="block font-[family-name:var(--font-jakarta)] font-extrabold text-white">+3 mil</span>
                <span className="block text-xs text-[#9ec4de]">no YouTube</span>
              </span>
            </a>
          </Reveal>
        </div>
      </section>

      {/* ───────── REDES ───────── */}
      <section className="pb-16 sm:pb-24 px-4 sm:px-6 bg-white">
        <Reveal className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { href: "https://instagram.com/rotina.clinica", rede: "Instagram", user: "@rotina.clinica", sub: "Segurança no plantão começa aqui.", cls: "bg-gradient-to-br from-[#6a0dad] via-[#e1306c] to-[#fcb045]" },
            { href: "https://www.youtube.com/@RotinaClinica", rede: "YouTube", user: "@RotinaClinica", sub: "Videoaulas e casos clínicos em vídeo.", cls: "bg-gradient-to-br from-[#c4302b] to-[#ff0000]" },
            { href: "https://www.tiktok.com/@rotina.clinica", rede: "TikTok", user: "@rotina.clinica", sub: "Conteúdo clínico em formato curto.", cls: "bg-gradient-to-br from-[#010101] to-[#1a1a2e]" },
          ].map((r) => (
            <a key={r.rede} href={r.href} target="_blank" rel="noopener noreferrer" className={`group rounded-[1.75rem] p-6 text-white flex items-center justify-between gap-4 transition-transform hover:-translate-y-1 ${r.cls}`}>
              <span>
                <span className="block text-[11px] font-bold uppercase tracking-widest text-white/70">{r.rede}</span>
                <span className="block font-[family-name:var(--font-jakarta)] text-xl font-extrabold">{r.user}</span>
                <span className="block text-sm text-white/80 mt-0.5">{r.sub}</span>
              </span>
              <span className="shrink-0 w-11 h-11 rounded-full bg-white/20 flex items-center justify-center transition-transform group-hover:translate-x-1"><Seta /></span>
            </a>
          ))}
        </Reveal>
      </section>

      {/* ───────── CTA FINAL ───────── */}
      <CtaBand
        flushTop
        title={<>Seu próximo plantão<br />começa mais seguro</>}
        subtitle="Condutas, modelos de evolução e calculadoras liberados por 7 dias, sem compromisso."
      >
        <Link href={TESTE_FINAL} className={BTN_NAVY}>
          Testar grátis por 7 dias
          <span className="transition-transform group-hover:translate-x-1"><Seta /></span>
        </Link>
        <Link href="/tour" className="inline-flex items-center justify-center gap-2 border-2 border-[#0f2d4a]/30 hover:border-[#0f2d4a] text-[#0f2d4a] font-bold px-8 py-4 rounded-full transition-all text-base sm:text-lg">
          Fazer o tour da plataforma
        </Link>
      </CtaBand>

      {/* ───────── CONTATO ───────── */}
      <section className="py-14 bg-[#f4f8fc]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl font-extrabold text-[#0f2d4a] mb-3">Dúvidas? Fale conosco</h2>
          <p className="text-zinc-700 mb-6">Nossa equipe está disponível para ajudar com suporte, dúvidas sobre a plataforma ou qualquer outra questão.</p>
          <CopyEmailButton email="contato@rotinaclinica.com" />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
