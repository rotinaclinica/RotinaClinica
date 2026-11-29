"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { prescricoesMeta } from "@/lib/prescricoes-meta";
import { evolucoesMeta } from "@/lib/evolucoes-meta";
import { calculadorasLista } from "@/lib/calculadoras-lista";
import { lerRecentes, type Recente } from "@/lib/recentes";
import { trackEvento } from "@/lib/track-evento";

type Resultado = { tipo: Recente["tipo"]; id: string; titulo: string; sub: string; href: string };

const TIPO_LABEL: Record<Recente["tipo"], string> = { conduta: "Conduta", evolucao: "Evolução", calculadora: "Calculadora" };
const TIPO_COR: Record<Recente["tipo"], string> = {
  conduta: "bg-[#e3f4f9] text-[#0f6b86] dark:bg-[#3db8d4]/15 dark:text-[#3db8d4]",
  evolucao: "bg-[#e8eefb] text-[#1a4fa0] dark:bg-[#6c8cff]/15 dark:text-[#9fb4ff]",
  calculadora: "bg-[#fdf1e3] text-[#a35a00] dark:bg-amber-400/15 dark:text-amber-300",
};

// Atalhos de alta procura no plantão (IDs de lib/prescricoes-meta.ts)
const ATALHOS = [
  { label: "Dor torácica", href: "/dashboard/prescricoes?id=200" },
  { label: "Crise hipertensiva", href: "/dashboard/prescricoes?id=199" },
  { label: "Sepse", href: "/dashboard/prescricoes?id=7" },
  { label: "CURB-65", href: "/dashboard/calculadoras/curb-65" },
  { label: "CID-10", href: "/dashboard/cid" },
];

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function pontuar(q: string, titulo: string, extras: string[]) {
  const t = norm(titulo);
  if (t.startsWith(q)) return 3;
  if (t.includes(q)) return 2;
  if (extras.some((e) => norm(e).includes(q))) return 1;
  return 0;
}

export default function BuscaPainel() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [ativo, setAtivo] = useState(0);
  const [recentes, setRecentes] = useState<Recente[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setRecentes(lerRecentes()), 0);
    // "/" foca a busca (como em sites de busca), exceto quando já se digita em algum campo
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      if (e.key === "/" && !(el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable))) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); window.removeEventListener("keydown", onKey); };
  }, []);

  const resultados = useMemo<Resultado[]>(() => {
    const termo = norm(q.trim());
    if (termo.length < 2) return [];
    const top = <T,>(arr: T[], f: (x: T) => number, n: number) =>
      arr.map((x) => [f(x), x] as const).filter(([p]) => p > 0).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, x]) => x);

    const condutas = top(prescricoesMeta.filter((p) => !p.categoria.startsWith("Introdução")), (p) => pontuar(termo, p.titulo, p.tags ?? []), 6)
      .map((p) => ({ tipo: "conduta" as const, id: p.id, titulo: p.titulo, sub: p.categoria, href: `/dashboard/prescricoes?id=${p.id}` }));
    const evolucoes = top(evolucoesMeta, (e) => pontuar(termo, e.titulo, e.tags), 3)
      .map((e) => ({ tipo: "evolucao" as const, id: e.id, titulo: e.titulo, sub: "Modelo de evolução", href: `/dashboard/evolucoes?id=${e.id}` }));
    const calcs = top(calculadorasLista, (c) => pontuar(termo, c.nome, [c.descricao, c.especialidade]), 3)
      .map((c) => ({ tipo: "calculadora" as const, id: c.slug, titulo: c.nome, sub: c.descricao, href: `/dashboard/calculadoras/${c.slug}` }));
    return [...condutas, ...calcs, ...evolucoes];
  }, [q]);

  const semResultado = q.trim().length >= 2 && resultados.length === 0;
  useEffect(() => {
    if (!semResultado) return;
    const t = setTimeout(() => trackEvento("busca", "sem-resultado"), 1500);
    return () => clearTimeout(t);
  }, [semResultado, q]);

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") { e.preventDefault(); setAtivo((i) => Math.min(i + 1, resultados.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAtivo((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Escape") { setQ(""); }
    else if (e.key === "Enter") {
      e.preventDefault();
      const r = resultados[ativo];
      if (r) { trackEvento("busca", r.tipo); router.push(r.href); }
      else if (q.trim()) { trackEvento("busca", "todas"); router.push(`/dashboard/prescricoes?q=${encodeURIComponent(q.trim())}`); }
    }
  }

  const aberto = q.trim().length >= 2;

  return (
    <div className="relative">
      <div className="relative">
        <svg className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 text-[#1a6aad]" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={q}
          onChange={(e) => { setQ(e.target.value); setAtivo(0); }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={aberto}
          aria-controls="busca-painel-lista"
          aria-label="Buscar conduta, evolução ou calculadora"
          placeholder="Conduta, evolução ou calculadora…"
          className="w-full bg-white text-[#0f2d4a] placeholder:text-[#5f7a91] rounded-2xl pl-12 sm:pl-14 pr-4 sm:pr-16 py-4 text-[15px] sm:text-base font-medium shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] focus:outline-none focus:ring-4 focus:ring-[#3db8d4]/50"
        />
        {!q && <kbd className="hidden lg:flex absolute right-4 top-1/2 -translate-y-1/2 items-center justify-center w-7 h-7 rounded-lg border border-[#0f2d4a]/15 text-xs font-bold text-[#5f7a91]">/</kbd>}
      </div>

      {aberto && (
        <div id="busca-painel-lista" role="listbox" className="absolute z-30 left-0 right-0 mt-2 bg-white dark:bg-[#172741] rounded-2xl shadow-2xl ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 overflow-hidden max-h-[60vh] overflow-y-auto">
          {resultados.length === 0 ? (
            <p className="px-5 py-4 text-sm text-[#334e68] dark:text-[#bccbd8]">Nada encontrado para “{q.trim()}”.</p>
          ) : (
            <ul className="py-2">
              {resultados.map((r, i) => (
                <li key={`${r.tipo}-${r.id}`} role="option" aria-selected={i === ativo}>
                  <Link
                    href={r.href}
                    onMouseEnter={() => setAtivo(i)}
                    onClick={() => trackEvento("busca", r.tipo)}
                    className={`flex items-center gap-3 px-4 sm:px-5 py-2.5 ${i === ativo ? "bg-[#eef6fb] dark:bg-white/5" : ""}`}
                  >
                    <span className={`shrink-0 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-md w-[84px] text-center ${TIPO_COR[r.tipo]}`}>{TIPO_LABEL[r.tipo]}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-[#0f2d4a] dark:text-[#e8edf5] truncate">{r.titulo}</span>
                      <span className="block text-xs text-[#5f7a91] dark:text-[#9fb5c7] truncate">{r.sub}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={`/dashboard/prescricoes?q=${encodeURIComponent(q.trim())}`}
            onClick={() => trackEvento("busca", "todas")}
            className="block border-t border-[#0f2d4a]/10 dark:border-white/10 px-5 py-3 text-sm font-bold text-[#1a6aad] dark:text-[#3db8d4] hover:bg-[#eef6fb] dark:hover:bg-white/5"
          >
            Ver todas as condutas com “{q.trim()}” →
          </Link>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2 overflow-x-auto rc-no-scrollbar -mx-1 px-1">
        <span className="shrink-0 text-xs font-semibold text-[#9ec4de]">{recentes.length ? "Continuar:" : "Mais buscados:"}</span>
        {(recentes.length
          ? recentes.slice(0, 6).map((r) => ({ label: r.titulo, href: r.href, tipo: r.tipo as Recente["tipo"] | null }))
          : ATALHOS.map((a) => ({ ...a, tipo: null }))
        ).map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="shrink-0 max-w-[220px] truncate text-xs font-bold px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors"
            title={c.tipo ? `${TIPO_LABEL[c.tipo]}: ${c.label}` : c.label}
            onClick={() => (c.tipo ? trackEvento("continuar", c.tipo) : trackEvento("atalho", "mais-buscados"))}
          >
            {c.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
