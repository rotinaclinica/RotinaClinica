"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";

export interface CondutaCard {
  id: string;
  titulo: string;
  categoria: string;
}

const CORES = [
  { bg: "bg-[#0f2d4a]", text: "text-white", sub: "text-[#7fd3e6]", tag: "bg-white/10 text-white" },
  { bg: "bg-[#3db8d4]", text: "text-[#0f2d4a]", sub: "text-[#0f2d4a]/70", tag: "bg-[#0f2d4a]/10 text-[#0f2d4a]" },
  { bg: "bg-[#1a6aad]", text: "text-white", sub: "text-[#bfe3f5]", tag: "bg-white/15 text-white" },
  { bg: "bg-white", text: "text-[#0f2d4a]", sub: "text-[#1a6aad]", tag: "bg-[#e8f4fa] text-[#1a6aad]" },
];

export default function CondutasCarousel({
  condutas,
  categorias,
}: {
  condutas: CondutaCard[];
  categorias: string[];
}) {
  const [filtro, setFiltro] = useState("Todas");
  const trilho = useRef<HTMLDivElement>(null);

  const lista = useMemo(() => {
    const base = filtro === "Todas" ? condutas : condutas.filter((c) => c.categoria === filtro);
    return base.slice(0, 14);
  }, [condutas, filtro]);

  function rolar(dir: 1 | -1) {
    const el = trilho.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 640), behavior: "smooth" });
  }

  return (
    <div>
      {/* Filtros + setas */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between mb-6">
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 rc-no-scrollbar">
          {["Todas", ...categorias].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setFiltro(c);
                trilho.current?.scrollTo({ left: 0, behavior: "smooth" });
              }}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                filtro === c
                  ? "bg-[#0f2d4a] text-white border-[#0f2d4a]"
                  : "bg-white text-[#0f2d4a] border-[#0f2d4a]/15 hover:border-[#0f2d4a]/40"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="hidden sm:flex gap-2 shrink-0">
          <button type="button" aria-label="Anterior" onClick={() => rolar(-1)} className="w-11 h-11 rounded-full border border-[#0f2d4a]/20 bg-white text-[#0f2d4a] hover:bg-[#0f2d4a] hover:text-white transition-colors flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <button type="button" aria-label="Próximo" onClick={() => rolar(1)} className="w-11 h-11 rounded-full border border-[#0f2d4a]/20 bg-white text-[#0f2d4a] hover:bg-[#0f2d4a] hover:text-white transition-colors flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
      </div>

      {/* Trilho */}
      <div
        ref={trilho}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 rc-no-scrollbar"
      >
        {lista.map((c, i) => {
          const cor = CORES[i % CORES.length];
          return (
            <Link
              key={c.id}
              href="/teste?utm_source=site&utm_medium=home-condutas&utm_campaign=teste-gratis"
              className={`group snap-start shrink-0 w-[72%] sm:w-[260px] h-[200px] sm:h-[230px] rounded-3xl p-5 flex flex-col justify-between ${cor.bg} ${cor.text} shadow-[0_10px_30px_-12px_rgba(15,45,74,0.35)] border border-[#0f2d4a]/5 transition-transform duration-300 hover:-translate-y-1.5`}
            >
              <span className={`self-start text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${cor.tag}`}>
                {c.categoria}
              </span>
              <div>
                <p className="font-[family-name:var(--font-jakarta)] text-xl sm:text-2xl font-extrabold leading-tight line-clamp-3">
                  {c.titulo}
                </p>
                <p className={`mt-3 text-sm font-semibold flex items-center gap-1.5 ${cor.sub}`}>
                  Ver conduta
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
