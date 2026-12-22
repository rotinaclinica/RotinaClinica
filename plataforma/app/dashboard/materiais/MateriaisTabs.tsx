"use client";

import { useState } from "react";
import DownloadButton from "./DownloadButton";
import { AULAS_TEMAS, AULAS_MATERIAIS, EBOOKS, type Aula } from "@/lib/materiais-data";

type Tab = "ebooks" | "aulas";

function IconePdf({ s = 20 }: { s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h4" />
    </svg>
  );
}

function AvisoEmail({ email }: { email: string }) {
  return (
    <p className="flex items-start gap-1.5 text-[11.5px] leading-snug text-[#1a6aad] dark:text-[#8fdcec]">
      <svg className="mt-px shrink-0" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
      O arquivo será vinculado ao seu e-mail{email ? ` (${email})` : ""} em cada página.
    </p>
  );
}

/* Linha de PDF dentro de um tema (ou avulso) */
function AulaLinha({ aula, n }: { aula: Aula; n: number }) {
  return (
    <li className="group flex items-center gap-3 sm:gap-4 rounded-[18px] bg-white dark:bg-[#0b2238] p-3 sm:p-4 ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 hover:ring-[#1a6aad]/40 dark:hover:ring-[#3db8d4]/40 transition-[box-shadow]">
      <div className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#0f2d4a] text-[#8fdcec]">
        <IconePdf />
        <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#3db8d4] px-1 text-[10px] font-extrabold text-[#06131f] tabular-nums">{n}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-[family-name:var(--font-jakarta)] text-[15px] font-bold leading-snug tracking-[-.01em] text-[#0f2d4a] dark:text-white">{aula.titulo}</p>
        <p className="mt-0.5 text-[13px] leading-snug text-[#0f2d4a]/70 dark:text-[#9ec0d8] line-clamp-2">{aula.descricao}</p>
        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[.1em] text-[#5f86a3]">PDF · {aula.tamanho}</p>
      </div>
      <DownloadButton ebookId={aula.id} filename={`${aula.titulo}.pdf`} compacto />
    </li>
  );
}

function TemaCard({ tema, onClick }: { tema: (typeof AULAS_TEMAS)[number]; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col overflow-hidden rounded-[24px] bg-[#0b2238] text-left text-white ring-1 ring-white/10 hover:ring-[#3db8d4]/60 shadow-[0_24px_50px_-30px_rgba(6,19,31,.8)] hover:-translate-y-0.5 transition-[transform,box-shadow] duration-300"
    >
      <div className="relative h-44 overflow-hidden bg-[#06131f]">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_55%,rgba(61,184,212,.25),transparent_70%)]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tema.logo} alt="" className="relative h-full w-full object-contain p-5 transition-transform duration-500 group-hover:scale-[1.06]" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="font-[family-name:var(--font-jakarta)] text-lg font-extrabold leading-tight tracking-[-.02em]">{tema.nome.replace("/", "/\u200b")}</p>
        <p className="mt-1 text-[13px] leading-snug text-[#9ec0d8]">{tema.descricao}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[.06] px-2.5 py-1 text-[11.5px] font-bold text-[#8fdcec] ring-1 ring-white/10">
            <IconePdf s={13} /> {tema.aulas.length} {tema.aulas.length === 1 ? "material" : "materiais"}
          </span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white/[.06] text-[#8fdcec] group-hover:bg-[#3db8d4] group-hover:text-[#06131f] transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
          </span>
        </div>
      </div>
    </button>
  );
}

export default function MateriaisTabs({ email }: { email: string }) {
  const [tab, setTab] = useState<Tab>("ebooks");
  const [temaAberto, setTemaAberto] = useState<string | null>(null);

  const temaSelecionado = AULAS_TEMAS.find((t) => t.id === temaAberto) ?? null;
  const totalPdfs = AULAS_TEMAS.reduce((t, x) => t + x.aulas.length, 0) + AULAS_MATERIAIS.length;
  const exclusivos = EBOOKS.filter((e) => !e.downloadUrl);
  const gratuitos = EBOOKS.filter((e) => e.downloadUrl);

  function switchTab(t: Tab) {
    setTab(t);
    setTemaAberto(null); // volta ao topo ao trocar de aba
  }

  function Estante({ titulo, lista }: { titulo: string; lista: typeof EBOOKS }) {
    if (!lista.length) return null;
    return (
      <section>
        <h2 className="text-[11px] font-bold uppercase tracking-[.2em] text-[#1a6aad] dark:text-[#3db8d4]">{titulo}</h2>
        <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((ebook) => (
            <article
              key={ebook.id}
              className="group flex flex-col overflow-hidden rounded-[24px] bg-white dark:bg-[#0b2238] ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 shadow-[0_24px_50px_-34px_rgba(15,45,74,.6)]"
            >
              <div className="relative h-64 overflow-hidden bg-[#06131f]">
                <div aria-hidden className="absolute inset-0 bg-[radial-gradient(55%_65%_at_50%_60%,rgba(61,184,212,.3),transparent_70%),radial-gradient(40%_50%_at_0%_100%,rgba(26,106,173,.4),transparent_70%)]" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ebook.capa}
                  alt={ebook.titulo}
                  className="relative h-full w-full object-contain p-5 drop-shadow-[0_24px_30px_rgba(0,0,0,.55)] transition-transform duration-500 group-hover:scale-[1.04] group-hover:-rotate-1"
                />
                <span className={`absolute left-4 top-4 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[.14em] ${ebook.downloadUrl ? "bg-emerald-400 text-[#06131f]" : "bg-[#3db8d4] text-[#06131f]"}`}>
                  {ebook.downloadUrl ? "Gratuito" : "Exclusivo"}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div>
                  <h3 className="font-[family-name:var(--font-jakarta)] text-[17px] font-extrabold leading-snug tracking-[-.02em] text-[#0f2d4a] dark:text-white">{ebook.titulo}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#0f2d4a]/70 dark:text-[#9ec0d8]">{ebook.descricao}</p>
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[.1em] text-[#5f86a3]">
                  {ebook.paginas === "Gratuito" ? ebook.formato : `${ebook.paginas} · ${ebook.formato}`}
                </p>
                {!ebook.downloadUrl && <AvisoEmail email={email} />}
                <DownloadButton ebookId={ebook.id} filename={`${ebook.titulo}.pdf`} url={ebook.downloadUrl} />
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <>
      {/* Abas */}
      <div className="mb-6 flex flex-wrap gap-2">
        {([
          ["ebooks", "Ebooks", EBOOKS.length],
          ["aulas", "Aulas em PDF", totalPdfs],
        ] as const).map(([k, rotulo, n]) => (
          <button
            key={k}
            onClick={() => switchTab(k)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
              tab === k
                ? "bg-[#0f2d4a] text-white dark:bg-[#3db8d4] dark:text-[#06131f]"
                : "bg-white text-[#0f2d4a] ring-1 ring-[#0f2d4a]/12 hover:ring-[#1a6aad]/50 dark:bg-white/[.05] dark:text-[#b5cfe2] dark:ring-white/10 dark:hover:text-white"
            }`}
          >
            {rotulo}
            <span className={`rounded-full px-1.5 text-[11px] font-extrabold tabular-nums ${tab === k ? "bg-white/15 dark:bg-[#06131f]/15" : "bg-[#0f2d4a]/8 dark:bg-white/10"}`}>{n}</span>
          </button>
        ))}
      </div>

      {tab === "ebooks" && (
        <div className="flex flex-col gap-8">
          {/* Estante() é chamada como função para não recriar o componente a cada render */}
          {Estante({ titulo: "Do Rotina Clínica", lista: exclusivos })}
          {Estante({ titulo: "Gratuitos", lista: gratuitos })}
        </div>
      )}

      {tab === "aulas" && !temaSelecionado && (
        <div className="flex flex-col gap-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AULAS_TEMAS.map((tema) => (
              <TemaCard key={tema.id} tema={tema} onClick={() => setTemaAberto(tema.id)} />
            ))}
          </div>
          {AULAS_MATERIAIS.length > 0 && (
            <ul className="flex flex-col gap-3">
              {AULAS_MATERIAIS.map((aula, i) => <AulaLinha key={aula.id} aula={aula} n={i + 1} />)}
            </ul>
          )}
        </div>
      )}

      {tab === "aulas" && temaSelecionado && (
        <div className="flex flex-col gap-5">
          <div className="relative overflow-hidden rounded-[24px] bg-[#0b2238] p-4 sm:p-5 text-white ring-1 ring-white/10 flex items-center gap-4">
            <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[#3db8d4]/15 blur-3xl" />
            <button
              onClick={() => setTemaAberto(null)}
              aria-label="Voltar aos temas"
              className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 text-[#8fdcec] hover:border-[#3db8d4] hover:bg-[#3db8d4] hover:text-[#06131f] transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="m11 6-6 6 6 6" /></svg>
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={temaSelecionado.logo} alt="" className="relative hidden sm:block h-14 w-14 shrink-0 rounded-2xl bg-[#06131f] object-contain p-1.5" />
            <div className="relative min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#3db8d4]">Aulas em PDF</p>
              <h2 className="font-[family-name:var(--font-jakarta)] text-lg sm:text-2xl font-extrabold leading-tight tracking-[-.03em]">{temaSelecionado.nome.replace("/", "/\u200b") /* permite quebrar depois da barra */}</h2>
            </div>
            <span className="relative hidden sm:inline-flex shrink-0 rounded-full bg-white/[.06] px-3 py-1 text-xs font-bold text-[#8fdcec] ring-1 ring-white/10">
              {temaSelecionado.aulas.length} {temaSelecionado.aulas.length === 1 ? "material" : "materiais"}
            </span>
          </div>
          <AvisoEmail email={email} />
          <ul className="flex flex-col gap-3">
            {temaSelecionado.aulas.map((aula, i) => <AulaLinha key={aula.id} aula={aula} n={i + 1} />)}
          </ul>
        </div>
      )}
    </>
  );
}
