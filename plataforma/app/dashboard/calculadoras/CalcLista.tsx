"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import PreventInfoModal from "./PreventInfoModal";

export type CalcItem = {
  slug: string;
  nome: string;
  descricao: string;
  especialidade: string;
  icon: ReactNode;
  beta?: boolean;
};

// "Urgência/Emergência" e "Clínica Geral" entram nos mesmos filtros das demais.
const SINONIMO: Record<string, string> = { "Urgência": "Emergência", "Clínica Geral": "Clínica Médica" };

function areas(c: CalcItem) {
  return [...new Set(c.especialidade.split("/").map((p) => SINONIMO[p.trim()] ?? p.trim()))];
}

function semAcento(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function CalcLista({ calculadoras }: { calculadoras: CalcItem[] }) {
  const [busca, setBusca] = useState("");
  const [area, setArea] = useState<string | null>(null);

  const filtros = useMemo(() => {
    const conta = new Map<string, number>();
    calculadoras.forEach((c) => areas(c).forEach((a) => conta.set(a, (conta.get(a) ?? 0) + 1)));
    return [...conta.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([a]) => a);
  }, [calculadoras]);

  const termo = semAcento(busca.trim());
  const lista = calculadoras.filter(
    (c) =>
      (!area || areas(c).includes(area)) &&
      (!termo || semAcento(`${c.nome} ${c.descricao} ${c.especialidade}`).includes(termo)),
  );

  const chip = (ativo: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
      ativo
        ? "bg-[#0f2d4a] text-white dark:bg-[#3db8d4] dark:text-[#06131f]"
        : "bg-white text-[#0f2d4a]/75 ring-1 ring-[#0f2d4a]/10 hover:ring-[#1a6aad]/40 dark:bg-[#0b2238] dark:text-[#9ec0d8] dark:ring-white/10 dark:hover:ring-[#3db8d4]/50"
    }`;

  return (
    <div className="max-w-6xl">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="flex w-full items-center gap-2.5 rounded-full bg-white px-4 py-2.5 ring-1 ring-[#0f2d4a]/10 focus-within:ring-[#3db8d4]/60 dark:bg-[#0b2238] dark:ring-white/10 lg:max-w-sm">
          <svg className="shrink-0 text-[#5f86a3]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar calculadora ou escore"
            className="w-full bg-transparent text-sm text-[#0f2d4a] outline-none placeholder:text-[#5f86a3] dark:text-white"
          />
        </label>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [scrollbar-width:none]">
          <button type="button" onClick={() => setArea(null)} className={chip(area === null)}>Todas</button>
          {filtros.map((a) => (
            <button key={a} type="button" onClick={() => setArea(area === a ? null : a)} className={chip(area === a)}>{a}</button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {lista.map((calc) => {
          const card = (
            <div className="group relative flex h-full items-center gap-4 overflow-hidden rounded-[22px] bg-white p-3 pr-4 ring-1 ring-[#0f2d4a]/10 shadow-[0_24px_50px_-40px_rgba(15,45,74,.6)] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:ring-[#1a6aad]/40 dark:bg-[#0b2238] dark:ring-white/10 dark:hover:ring-[#3db8d4]/50">
              <div className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#06131f]">
                <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_30%,rgba(61,184,212,.25),transparent_70%)]" />
                <div className="relative h-full w-full transition-transform duration-500 group-hover:scale-110">{calc.icon}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-1.5">
                  <p className="line-clamp-2 font-[family-name:var(--font-jakarta)] text-[15px] leading-tight font-extrabold tracking-[-.01em] text-[#0f2d4a] dark:text-white">{calc.nome}</p>
                  {calc.beta && (
                    <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">Beta</span>
                  )}
                </div>
                <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-[#0f2d4a]/70 dark:text-[#9ec0d8]">{calc.descricao}</p>
                <p className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[.1em] text-[#5f86a3]">{areas(calc).join(" · ")}</p>
              </div>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#0f2d4a]/[.06] text-[#1a6aad] transition-transform group-hover:translate-x-0.5 dark:bg-white/[.06] dark:text-[#8fdcec]">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
              </span>
            </div>
          );
          return calc.slug === "prevent" ? (
            <PreventInfoModal key={calc.slug}>{card}</PreventInfoModal>
          ) : (
            <Link key={calc.slug} href={`/dashboard/calculadoras/${calc.slug}`} className="block">
              {card}
            </Link>
          );
        })}
      </div>

      {lista.length === 0 && (
        <p className="py-12 text-center text-sm text-[#0f2d4a]/70 dark:text-[#9ec0d8]">
          Nenhuma calculadora encontrada{busca ? <> para &quot;{busca}&quot;</> : null}.
        </p>
      )}
    </div>
  );
}
