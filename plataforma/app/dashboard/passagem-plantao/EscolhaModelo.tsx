"use client";

// Tela de escolha do modelo de passagem: cartões escuros com sigla grande,
// brilho que segue o dedo/mouse e letras que acendem em sequência no hover/foco.

import type { CSSProperties, PointerEvent } from "react";

export type ModeloEscolha = "ipass" | "sbar" | "livre";

interface Opcao {
  id: ModeloEscolha;
  sigla: string[];
  titulo: string;
  desc: string;
  itens: { k: string; v: string }[];
  cor: string; // cor de destaque (hex)
  rgb: string; // mesma cor em "r, g, b" para os brilhos
  selo?: string;
}

const OPCOES: Opcao[] = [
  {
    id: "ipass",
    sigla: ["I", "P", "A", "S", "S"],
    titulo: "I-PASS",
    desc: "O modelo de passagem médica mais estudado. Começa pela gravidade e fecha com o receptor repetindo o plano.",
    itens: [
      { k: "I", v: "Gravidade" },
      { k: "P", v: "Resumo do paciente" },
      { k: "A", v: "Ações e pendências" },
      { k: "S", v: "Situação e contingência" },
      { k: "S", v: "Síntese pelo receptor" },
    ],
    cor: "#3db8d4",
    rgb: "61, 184, 212",
    selo: "Mais estudado",
  },
  {
    id: "sbar",
    sigla: ["S", "B", "A", "R"],
    titulo: "SBAR",
    desc: "Estrutura rápida, conhecida por toda a equipe multiprofissional. Boa para casos objetivos.",
    itens: [
      { k: "S", v: "Situação" },
      { k: "B", v: "Breve histórico" },
      { k: "A", v: "Avaliação" },
      { k: "R", v: "Recomendação" },
    ],
    cor: "#a29bfe",
    rgb: "162, 155, 254",
  },
  {
    id: "livre",
    sigla: ["L", "i", "v", "r", "e"],
    titulo: "Livre",
    desc: "Sem sigla, no formato da evolução que você já escreve todo plantão.",
    itens: [
      { k: "1", v: "HDA" },
      { k: "2", v: "Antecedentes" },
      { k: "3", v: "Exame físico e exames" },
      { k: "4", v: "Condutas" },
      { k: "5", v: "Pendências" },
    ],
    cor: "#f5a524",
    rgb: "245, 165, 36",
  },
];

function moverBrilho(e: PointerEvent<HTMLButtonElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}

export default function EscolhaModelo({ onEscolher }: { onEscolher: (m: ModeloEscolha) => void }) {
  return (
    <div className="space-y-6">
      <div className="rc-pop">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1a6aad] dark:text-[#3db8d4]">Passo 1 de 2</p>
        <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-[#0f2d4a] dark:text-white">
          Como você quer passar o plantão?
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-[#9ec4de]">
          Escolha a estrutura. Dá para trocar depois sem perder nada do que foi digitado.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {OPCOES.map((o, i) => (
          <button
            key={o.id}
            type="button"
            onClick={() => onEscolher(o.id)}
            onPointerMove={moverBrilho}
            style={{ animationDelay: `${120 + i * 110}ms`, "--c": o.cor, "--rgb": o.rgb } as CSSProperties}
            className="rc-pop group relative isolate overflow-hidden text-left rounded-3xl p-5 sm:p-6 bg-[#0b2238] border border-white/10 shadow-[0_10px_30px_-12px_rgba(11,34,56,0.6)] transition-all duration-300 hover:-translate-y-1 hover:border-[color:var(--c)]/60 hover:shadow-[0_24px_50px_-16px_rgba(var(--rgb),0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--c)] active:scale-[0.98] active:border-[color:var(--c)] flex flex-col"
          >
            {/* Grade e brilho fixo de fundo */}
            <span aria-hidden="true" className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] [background-size:28px_28px]" />
            <span aria-hidden="true" className="absolute -top-24 -right-24 -z-10 w-56 h-56 rounded-full blur-3xl opacity-40 [@media(hover:none)]:opacity-60 transition-opacity duration-500 group-hover:opacity-70" style={{ background: o.cor }} />
            {/* Brilho que segue o ponteiro */}
            <span aria-hidden="true" className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(320px_circle_at_var(--x,50%)_var(--y,0%),rgba(var(--rgb),0.22),transparent_60%)]" />

            <div className="flex items-start justify-between gap-2 min-h-[22px]">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">Modelo</span>
              {o.selo && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--c)]/40 bg-[color:var(--c)]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--c)]">
                  <span className="relative flex w-1.5 h-1.5">
                    <span className="absolute inset-0 rounded-full bg-[color:var(--c)] motion-safe:animate-ping opacity-70" />
                    <span className="relative w-1.5 h-1.5 rounded-full bg-[color:var(--c)]" />
                  </span>
                  {o.selo}
                </span>
              )}
            </div>

            {/* Sigla gigante: letras acendem em sequência */}
            <p aria-label={o.titulo} className="mt-3 flex text-[3.25rem] sm:text-6xl leading-none font-black tracking-tight select-none">
              {o.sigla.map((l, k) => (
                <span
                  key={k}
                  aria-hidden="true"
                  style={{ transitionDelay: `${k * 70}ms` }}
                  className="text-white/90 [@media(hover:none)]:text-[color:var(--c)] [@media(hover:none)]:[text-shadow:0_0_22px_rgba(var(--rgb),0.5)] transition-all duration-300 group-hover:text-[color:var(--c)] group-hover:[text-shadow:0_0_24px_rgba(var(--rgb),0.65)] group-focus-visible:text-[color:var(--c)] motion-safe:group-hover:-translate-y-0.5"
                >
                  {l}
                </span>
              ))}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-[#b8d8ee]">{o.desc}</p>

            <ul className="mt-4 space-y-1.5 flex-1">
              {o.itens.map((it, k) => (
                <li key={k} className="flex items-center gap-2.5 text-[13px] text-white/80">
                  <span
                    style={{ transitionDelay: `${k * 70}ms` }}
                    className="inline-flex items-center justify-center w-6 h-6 rounded-lg border border-white/15 bg-white/5 text-[11px] font-black text-white/80 [@media(hover:none)]:border-[color:var(--c)]/50 [@media(hover:none)]:text-[color:var(--c)] transition-colors duration-300 group-hover:border-[color:var(--c)]/60 group-hover:bg-[color:var(--c)]/15 group-hover:text-[color:var(--c)]"
                  >
                    {it.k}
                  </span>
                  {it.v}
                </li>
              ))}
            </ul>

            <span className="mt-5 inline-flex items-center justify-between rounded-2xl bg-white/[0.06] border border-white/10 px-4 py-3 text-sm font-bold text-white transition-colors duration-300 group-hover:bg-[color:var(--c)] group-hover:border-transparent group-hover:text-[#0b2238]">
              Usar {o.titulo}
              <svg className="transition-transform duration-300 motion-safe:group-hover:translate-x-1" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </button>
        ))}
      </div>

      <div className="rc-pop flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-[#9ec4de]" style={{ animationDelay: "480ms" }}>
        <span className="inline-flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
          Nada sai do seu aparelho
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
          PDF pronto para o WhatsApp
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg>
          Pacientes ilimitados
        </span>
      </div>
    </div>
  );
}
