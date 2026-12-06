"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import Link from "next/link";
import { isNovo } from "@/lib/novidades";
import { prescricoesMeta, emergenciaIds, evidenciaIds, medicamentoIds, ubsIds, bibliografiaIds, intubacaoIds, PRESCRICOES_FILTROS, type PrescricaoMeta, type PrescricaoFiltro } from "@/lib/prescricoes-meta";
import PrescricaoContent, { prescricaoToPlainText } from "./PrescricaoContent";
import { salvarRecente } from "@/lib/recentes";

// ── Content loader hook ───────────────────────────────────────────────────────
function useConteudo(id: string) {
  const [conteudo, setConteudo] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true); setError(""); setConteudo(null);
    fetch(`/api/prescricoes/${id}`)
      .then(r => r.json())
      .then(d => { setConteudo(d.conteudo ?? null); if (d.error) setError(d.error); })
      .catch(() => setError("Erro ao carregar."))
      .finally(() => setLoading(false));
  }, [id]);

  return { conteudo, loading, error };
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function PrescricaoModal({ item, onClose, onNavigate }: { item: PrescricaoMeta; onClose: () => void; onNavigate: (item: PrescricaoMeta) => void }) {
  const { conteudo, loading, error } = useConteudo(item.id);
  const emerg = emergenciaIds.has(item.id);
  const evid = evidenciaIds.has(item.id);
  const relacionados = useMemo(
    () => (item.relacionados ?? []).map(id => prescricoesMeta.find(p => p.id === id)).filter(Boolean) as PrescricaoMeta[],
    [item.relacionados]
  );
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!conteudo) return;
    try {
      await navigator.clipboard.writeText(prescricaoToPlainText(conteudo));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard indisponível
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex sm:items-center sm:justify-center sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white dark:bg-[#172741] w-full h-full sm:h-auto sm:max-w-5xl sm:rounded-2xl shadow-2xl flex flex-col sm:max-h-[85dvh]">
        {/* Header */}
        <div className="flex items-start gap-3 p-5 border-b border-[#d9e3ec] dark:border-white/12 flex-shrink-0">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-2 flex-wrap">
              {emerg && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#e8f4fc] dark:bg-[#1e3654] text-[#1a6aad] dark:text-[#3db8d4]">
                  Emergência
                </span>
              )}
              {intubacaoIds.has(item.id) && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#ecfeff] dark:bg-cyan-900/30 text-[#0e7490] dark:text-cyan-400">
                  Intubação
                </span>
              )}
              {evid && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#ede9fe] dark:bg-purple-900/30 text-[#6d28d9] dark:text-violet-400">
                  Guias práticos
                </span>
              )}
              {item.categoria.includes("PS/UPA") && !medicamentoIds.has(item.id) && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#fef2f2] dark:bg-red-900/30 text-[#dc2626] dark:text-red-400">
                  PS/UPA
                </span>
              )}
              {medicamentoIds.has(item.id) && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#fff7ed] dark:bg-orange-900/30 text-[#c2410c] dark:text-orange-400">
                  Medicamento
                </span>
              )}
              {ubsIds.has(item.id) && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#eaf3de] dark:bg-green-900/30 text-[#3b6d11] dark:text-green-400">
                  UBS/Atenção primária
                </span>
              )}
            </div>
            <h2 className="font-extrabold text-[#0f2d4a] dark:text-[#e8edf5] text-lg leading-snug">{item.titulo}</h2>
          </div>

          <button
            onClick={handleCopy}
            disabled={!conteudo}
            className={`flex-shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-bold transition-colors mt-0.5 disabled:opacity-40 ${
              copied
                ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
                : "bg-[#3db8d4]/15 text-[#1a6aad] dark:text-[#3db8d4] hover:bg-[#3db8d4]/25"
            }`}
            aria-label="Copiar conteúdo"
          >
            {copied ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Copiado!
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Copiar
              </>
            )}
          </button>

          <button
            onClick={onClose}
            className="flex-shrink-0 w-8 h-8 rounded-full bg-zinc-200 dark:bg-white/20 hover:bg-zinc-300 dark:hover:bg-white/30 flex items-center justify-center transition-colors mt-0.5"
            aria-label="Fechar"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 pb-20 sm:pb-6">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-6 h-6 border-2 border-[#1a6aad] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <p className="text-red-500 text-sm text-center py-8">{error}</p>
          ) : conteudo ? (
            <>
              <PrescricaoContent conteudo={conteudo} />
              {relacionados.length > 0 && (
                <div className="mt-6 pt-4 border-t border-[#e6edf3] dark:border-white/12">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-[#9fb5c7] mb-2">Ver também</p>
                  <div className="flex flex-wrap gap-2">
                    {relacionados.map(rel => (
                      <button
                        key={rel.id}
                        onClick={() => onNavigate(rel)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-full border border-[#1a6aad]/30 dark:border-[#3db8d4]/30 text-[#1a6aad] dark:text-[#3db8d4] hover:bg-[#1a6aad]/10 dark:hover:bg-[#3db8d4]/10 transition-colors"
                      >
                        {rel.titulo}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const FILTROS = PRESCRICOES_FILTROS;
// Cor da badge de cada categoria, repetida como ponto no filtro
const FILTRO_DOT: Partial<Record<(typeof FILTROS)[number], string>> = {
  "Emergência": "#3db8d4",
  "Intubação": "#22d3ee",
  "Guias práticos": "#a78bfa",
  "PS/UPA": "#f87171",
  "UBS/Atenção primária": "#4ade80",
  "Medicamento": "#fb923c",
  "Referências": "#e879f9",
};
type Filtro = PrescricaoFiltro;

export default function PrescricoesPage() {
  const [query, setQuery] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const [selected, setSelected] = useState<PrescricaoMeta | null>(null);

  const resultados = useMemo(() => {
    const q = query.toLowerCase().trim();
    return prescricoesMeta.filter((p) => {
      const matchFiltro =
        filtro === "Todos" ||
        (filtro === "Emergência" && emergenciaIds.has(p.id)) ||
        (filtro === "Intubação" && intubacaoIds.has(p.id)) ||
        (filtro === "Guias práticos" && evidenciaIds.has(p.id)) ||
        (filtro === "PS/UPA" && p.categoria.includes("PS/UPA")) ||
        (filtro === "UBS/Atenção primária" && ubsIds.has(p.id)) ||
        (filtro === "Medicamento" && medicamentoIds.has(p.id)) ||
        (filtro === "Referências" && bibliografiaIds.has(p.id));

      if (!q) return matchFiltro;
      const matchQ =
        p.titulo.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q));
      return matchFiltro && matchQ;
    }).sort((a, b) => {
      // Sem busca, condutas novas aparecem primeiro
      if (!q) {
        const novo = Number(isNovo(`/dashboard/prescricoes?id=${b.id}`)) - Number(isNovo(`/dashboard/prescricoes?id=${a.id}`));
        if (novo) return novo;
      }
      return a.titulo.localeCompare(b.titulo, "pt-BR");
    });
  }, [query, filtro]);

  const handleClose = useCallback(() => setSelected(null), []);

  // Link direto vindo das novidades: /dashboard/prescricoes?id=ID abre a conduta.
  // ?q=texto chega da busca do painel (primeira sessão do teste) e já filtra a lista.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const q = params.get("q")?.slice(0, 100);
    const item = id ? prescricoesMeta.find((p) => p.id === id) : undefined;
    if (!item && !q) return;
    // Limpa a URL só quando aplicar (o efeito pode rodar 2x em desenvolvimento)
    const t = setTimeout(() => {
      window.history.replaceState(null, "", window.location.pathname);
      if (q) setQuery(q);
      if (item) setSelected(item);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // Avisa a oferta do teste grátis (TrialOffer, no layout) de cada conduta aberta/fechada
  const selectedId = selected?.id;
  useEffect(() => {
    if (!selectedId || !selected) return;
    window.dispatchEvent(new CustomEvent("rc:conduta-aberta", { detail: { id: selectedId } }));
    salvarRecente({ tipo: "conduta", id: selectedId, titulo: selected.titulo, href: `/dashboard/prescricoes?id=${selectedId}` });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao trocar de conduta
  }, [selectedId]);
  useEffect(() => {
    if (selectedId) return;
    window.dispatchEvent(new Event("rc:conduta-fechada"));
  }, [selectedId]);

  return (
    <>
      {selected && <PrescricaoModal item={selected} onClose={handleClose} onNavigate={setSelected} />}

      <div className="flex-1 flex flex-col">
        <header className="relative rc-dark-glow text-white px-6 sm:px-8 py-6">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Início
          </Link>
          <h1 className="text-xl sm:text-2xl sm:text-3xl font-extrabold text-white mb-1">Condutas <span className="text-[#3db8d4]">Clínicas</span></h1>
          <p className="text-[#b8d8ee] text-sm">Busque por queixa, diagnóstico, medicamento ou tema.</p>

          {/* Search */}
          <div className="relative mt-4 max-w-xl">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0f2d4a] dark:text-[#9fb5c7]"
              width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex: hipertensão, amoxicilina, cistite..."
              className="w-full pl-11 pr-10 py-3 border border-zinc-300 dark:border-white/15 rounded-2xl text-sm text-zinc-900 dark:text-[#e8edf5] placeholder:text-zinc-400 dark:placeholder:text-[#9fb5c7] focus:outline-none focus:ring-2 focus:ring-[#1a6aad] dark:focus:ring-[#3db8d4] focus:border-transparent bg-[#f8fafc] dark:bg-[#112036]"
            />
            {query && (
              <button onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0f2d4a] dark:text-[#9fb5c7] hover:text-zinc-600 dark:hover:text-[#9ec4de]"
                aria-label="Limpar">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            )}
          </div>

          {/* Section filter */}
          <div className="flex gap-2 mt-3 overflow-x-auto rc-no-scrollbar -mx-6 px-6 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible">
            {FILTROS.map((f) => (
              <button key={f} onClick={() => setFiltro(f)}
                className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all ${
                  filtro === f
                    ? f === "Medicamento"
                      ? "bg-[#c2410c] text-white"
                      : f === "UBS/Atenção primária"
                        ? "bg-[#3b6d11] text-white"
                        : f === "Referências"
                          ? "bg-[#86198f] text-white"
                          : f === "Intubação"
                            ? "bg-[#0e7490] text-white"
                            : "bg-[#3db8d4] text-[#0f2d4a]"
                    : "bg-white/10 ring-1 ring-white/15 text-[#d6e6f2] hover:bg-white/20 hover:text-white"
                } inline-flex shrink-0 whitespace-nowrap items-center gap-1.5`}>
                {FILTRO_DOT[f] && filtro !== f && <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: FILTRO_DOT[f] }} />}
                {f}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8">
          {resultados.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-[#e8f4fc] dark:bg-[#3db8d4]/15 ring-1 ring-[#1a6aad]/10 dark:ring-[#3db8d4]/25 rounded-2xl flex items-center justify-center mb-4">
                <svg className="text-[#1a6aad] dark:text-[#3db8d4]" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </div>
              <p className="font-bold text-[#0f2d4a] dark:text-white mb-1">Nenhuma prescrição encontrada</p>
              <p className="text-sm text-[#0f2d4a] dark:text-[#a3b8c9]">Tente outra queixa ou diagnóstico.</p>
            </div>
          ) : (
            <>
              <p className="text-xs text-[#0f2d4a] dark:text-[#8aa3b8] mb-4 font-medium">
                {resultados.length} resultado{resultados.length !== 1 ? "s" : ""}
                {query ? ` para "${query}"` : ""}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {resultados.map((p) => (
                  <button key={p.id}
                    onClick={() => setSelected(p)}
                    className="text-left bg-white dark:bg-[#172741] ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 rounded-[1.25rem] p-5 hover:shadow-[0_20px_40px_-25px_rgba(15,45,74,0.5)] hover:ring-[#3db8d4] hover:-translate-y-0.5 transition-all group">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex flex-wrap gap-1.5">
                        {isNovo(`/dashboard/prescricoes?id=${p.id}`) && (
                          <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#3db8d4] text-[#0f2d4a]">
                            Novo
                          </span>
                        )}
                        {emergenciaIds.has(p.id) && (
                          <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#e8f4fc] dark:bg-[#1e3654] text-[#1a6aad] dark:text-[#3db8d4]">
                            Emergência
                          </span>
                        )}
                        {intubacaoIds.has(p.id) && (
                          <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#ecfeff] dark:bg-cyan-900/30 text-[#0e7490] dark:text-cyan-400">
                            Intubação
                          </span>
                        )}
                        {evidenciaIds.has(p.id) && (
                          <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#ede9fe] dark:bg-purple-900/30 text-[#6d28d9] dark:text-violet-400">
                            Guias práticos
                          </span>
                        )}
                        {p.categoria.includes("PS/UPA") && !medicamentoIds.has(p.id) && (
                          <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#fef2f2] dark:bg-red-900/30 text-[#dc2626] dark:text-red-400">
                            PS/UPA
                          </span>
                        )}
                        {medicamentoIds.has(p.id) && (
                          <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#fff7ed] dark:bg-orange-900/30 text-[#c2410c] dark:text-orange-400">
                            Medicamento
                          </span>
                        )}
                        {ubsIds.has(p.id) && (
                          <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#eaf3de] dark:bg-green-900/30 text-[#3b6d11] dark:text-green-400">
                            UBS/Atenção primária
                          </span>
                        )}
                        {bibliografiaIds.has(p.id) && (
                          <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide bg-[#fdf4ff] dark:bg-fuchsia-900/30 text-[#86198f] dark:text-fuchsia-400">
                            Referências
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="font-bold text-[#0f2d4a] dark:text-[#e8edf5] text-sm leading-snug group-hover:text-[#1a6aad] dark:group-hover:text-[#3db8d4] transition-colors">
                      {p.titulo}
                    </h3>
                  </button>
                ))}
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
}
