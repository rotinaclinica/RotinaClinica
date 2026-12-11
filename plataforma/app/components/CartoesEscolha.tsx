"use client";

// Cartões escuros de escolha (usados na Passagem de plantão e nas Anotações):
// palavra grande cujas letras acendem em sequência no hover/foco, brilho que
// segue o dedo/mouse e cores acesas por padrão em telas de toque.

import type { CSSProperties, PointerEvent } from "react";

export interface OpcaoCartao<T extends string> {
  id: T;
  sigla: string[];
  titulo: string;
  rotulo?: string; // texto pequeno no topo (padrão: "Modelo")
  desc: string;
  itens: { k: string; v: string }[];
  cor: string; // cor de destaque (hex)
  rgb: string; // mesma cor em "r, g, b" para os brilhos
  selo?: string;
}

function moverBrilho(e: PointerEvent<HTMLButtonElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}

export default function CartoesEscolha<T extends string>({
  opcoes,
  onEscolher,
  atraso = 120,
}: {
  opcoes: OpcaoCartao<T>[];
  onEscolher: (id: T) => void;
  atraso?: number;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {opcoes.map((o, i) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onEscolher(o.id)}
          onPointerMove={moverBrilho}
          style={{ animationDelay: `${atraso + i * 110}ms`, "--c": o.cor, "--rgb": o.rgb } as CSSProperties}
          className="rc-pop group relative isolate overflow-hidden text-left rounded-3xl p-5 sm:p-6 bg-[#0b2238] border border-white/10 shadow-[0_10px_30px_-12px_rgba(11,34,56,0.6)] transition-all duration-300 hover:-translate-y-1 hover:border-[color:var(--c)]/60 hover:shadow-[0_24px_50px_-16px_rgba(var(--rgb),0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--c)] active:scale-[0.98] active:border-[color:var(--c)] flex flex-col"
        >
          {/* Grade e brilho fixo de fundo */}
          <span aria-hidden="true" className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] [background-size:28px_28px]" />
          <span aria-hidden="true" className="absolute -top-24 -right-24 -z-10 w-56 h-56 rounded-full blur-3xl opacity-40 [@media(hover:none)]:opacity-60 transition-opacity duration-500 group-hover:opacity-70" style={{ background: o.cor }} />
          {/* Brilho que segue o ponteiro */}
          <span aria-hidden="true" className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(320px_circle_at_var(--x,50%)_var(--y,0%),rgba(var(--rgb),0.22),transparent_60%)]" />

          <div className="flex items-start justify-between gap-2 min-h-[22px]">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{o.rotulo ?? "Modelo"}</span>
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

          {/* Palavra grande: letras acendem em sequência */}
          <p aria-label={o.titulo} className="mt-3 flex text-[3.25rem] sm:text-6xl md:text-5xl lg:text-6xl leading-none font-black tracking-tight select-none">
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
                  className="inline-flex shrink-0 items-center justify-center w-6 h-6 rounded-lg border border-white/15 bg-white/5 text-[11px] font-black text-white/80 [@media(hover:none)]:border-[color:var(--c)]/50 [@media(hover:none)]:text-[color:var(--c)] transition-colors duration-300 group-hover:border-[color:var(--c)]/60 group-hover:bg-[color:var(--c)]/15 group-hover:text-[color:var(--c)]"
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
  );
}
