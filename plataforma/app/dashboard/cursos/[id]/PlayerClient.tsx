"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MODULOS,
  getAllAulas,
  getAulaById,
  getModuloByAulaId,
  CURSO_TITULO,
  type Aula,
} from "@/lib/cursos-data";

declare global {
  interface Window {
    YT: {
      Player: new (
        el: HTMLElement,
        opts: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: () => void;
            onStateChange?: (e: { data: number }) => void;
          };
        }
      ) => { destroy(): void };
      PlayerState: { ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const STORAGE_KEY = "destravando-completed";

function MaterialDownloadButton({
  aulaId,
  materialId,
  titulo,
  tamanho,
}: {
  aulaId: number;
  materialId: string;
  titulo: string;
  tamanho?: string;
}) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/cursos/${aulaId}/material/${materialId}`);
      if (!res.ok) throw new Error("Falha no download");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = disposition.match(/filename\*=UTF-8''(.+)/);
      a.download = match ? decodeURIComponent(match[1]) : `${titulo}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // silently ignore
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="group flex items-center gap-3 p-3.5 rounded-2xl bg-[#0b2238] hover:bg-[#0f2d4a] ring-1 ring-white/10 hover:ring-[#3db8d4]/50 transition-colors text-left w-full disabled:opacity-60"
    >
      <div className="w-10 h-10 rounded-xl bg-[#3db8d4]/12 ring-1 ring-[#3db8d4]/25 flex items-center justify-center shrink-0">
        {loading ? (
          <svg className="animate-spin text-[#3db8d4]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3db8d4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 15V3" /><path d="M7 10l5 5 5-5" /><path d="M3 21h18" />
          </svg>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-white truncate">{titulo}</p>
        {tamanho && <p className="text-xs text-[#8fb0c8]">PDF · {tamanho}</p>}
      </div>
      <svg className="shrink-0 text-[#8fb0c8]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
      </svg>
    </button>
  );
}

function useCompleted() {
  const [completed, setCompleted] = useState<Set<number>>(new Set());

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setCompleted(new Set(JSON.parse(raw) as number[]));
    } catch {}
  }, []);

  const toggle = useCallback((id: number) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const markCompleted = useCallback((id: number) => {
    setCompleted((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  return { completed, toggle, markCompleted };
}

export default function PlayerClient({ lessonId }: { lessonId: number }) {
  const router = useRouter();
  const allAulas = useMemo(() => getAllAulas(), []);
  const aula = getAulaById(lessonId)!;
  const modulo = getModuloByAulaId(lessonId)!;

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"descricao" | "materiais">(aula.semVideo ? "materiais" : "descricao");
  const { completed, toggle, markCompleted } = useCompleted();

  // Fetch videoId from authenticated API
  const [videoId, setVideoId] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(true);

  useEffect(() => {
    setVideoId(null);
    setVideoLoading(true);
    fetch(`/api/cursos/${lessonId}/embed`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setVideoId(data?.videoId ?? null))
      .catch(() => setVideoId(null))
      .finally(() => setVideoLoading(false));
  }, [lessonId]);

  // YouTube IFrame API player
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<{ destroy(): void } | null>(null);

  useEffect(() => {
    if (!videoId || !playerContainerRef.current) return;

    const container = playerContainerRef.current;

    function createPlayer() {
      if (!container) return;
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
      container.innerHTML = "";
      const div = document.createElement("div");
      container.appendChild(div);

      div.style.width = "100%";
      div.style.height = "100%";

      ytPlayerRef.current = new window.YT.Player(div, {
        videoId: videoId!,
        playerVars: { rel: 0, modestbranding: 1, autoplay: 1 },
        events: {
          onStateChange: (e: { data: number }) => {
            if (e.data === window.YT.PlayerState.ENDED) {
              markCompleted(lessonId);
            }
          },
        },
      });
    }

    if (window.YT?.Player) {
      createPlayer();
    } else {
      window.onYouTubeIframeAPIReady = createPlayer;
      if (!document.getElementById("yt-iframe-api")) {
        const s = document.createElement("script");
        s.id = "yt-iframe-api";
        s.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(s);
      }
    }

    return () => {
      if (ytPlayerRef.current) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
    };
  }, [videoId, lessonId, markCompleted]);

  const currentIdx = allAulas.findIndex((a) => a.id === lessonId);
  const prevAula = currentIdx > 0 ? allAulas[currentIdx - 1] : null;
  const nextAula = currentIdx < allAulas.length - 1 ? allAulas[currentIdx + 1] : null;

  const filteredAulas = search.trim()
    ? modulo.aulas.filter((a) =>
        a.titulo.toLowerCase().includes(search.toLowerCase())
      )
    : modulo.aulas;

  const completedInModule = modulo.aulas.filter((a) => completed.has(a.id)).length;
  const progress = Math.round((completedInModule / modulo.aulas.length) * 100);

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#06131f]">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-4 sm:px-5 py-3 bg-[#06131f] border-b border-white/10 shrink-0">
        <Link
          href="/dashboard/cursos/destravando"
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[.04] px-3 py-1.5 text-xs font-semibold text-[#8fdcec] hover:border-[#3db8d4]/60 hover:text-white transition-colors shrink-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Voltar
        </Link>

        <div className="flex-1 min-w-0">
          <p className="text-[10.5px] font-bold uppercase tracking-[.16em] text-[#3db8d4] truncate">
            <span className="hidden sm:inline">{CURSO_TITULO} · </span>{aula.semVideo ? "Material bônus" : `Aula ${currentIdx + 1} de ${allAulas.filter((a) => !a.semVideo).length}`}
          </p>
          <p className="font-[family-name:var(--font-jakarta)] text-sm sm:text-[15px] font-bold tracking-[-.01em] text-white line-clamp-2 leading-snug">{aula.titulo}</p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => prevAula && router.push(`/dashboard/cursos/${prevAula.id}`)}
            disabled={!prevAula}
            title="Aula anterior"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-[#b5cfe2] hover:text-[#06131f] hover:bg-[#3db8d4] hover:border-[#3db8d4] disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="19 20 9 12 19 4 19 20" /><line x1="5" y1="19" x2="5" y2="5" />
            </svg>
          </button>
          <button
            onClick={() => nextAula && router.push(`/dashboard/cursos/${nextAula.id}`)}
            disabled={!nextAula}
            title="Próxima aula"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-[#b5cfe2] hover:text-[#06131f] hover:bg-[#3db8d4] hover:border-[#3db8d4] disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="5 4 15 12 5 20 5 4" /><line x1="19" y1="5" x2="19" y2="19" />
            </svg>
          </button>
        </div>

        <button
          onClick={() => setSidebarOpen((v) => !v)}
          className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/12 text-[#b5cfe2] hover:text-white hover:border-[#3db8d4]/60 text-xs font-semibold transition-colors shrink-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="9" y1="3" x2="9" y2="21" />
          </svg>
          {sidebarOpen ? "Ocultar lista" : "Mostrar lista"}
        </button>
      </header>

      {/* Body */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Video area */}
          {!aula.semVideo && <div className="relative w-full bg-black" style={{ paddingBottom: "56.25%" }}>
            {videoLoading ? (
              <div className="absolute inset-0 flex items-center justify-center bg-[#081a2b]">
                <svg className="animate-spin text-[#3db8d4]" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              </div>
            ) : videoId ? (
              <div ref={playerContainerRef} className="absolute inset-0" style={{ width: "100%", height: "100%" }} />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#081a2b] gap-3">
                <div className="w-16 h-16 rounded-2xl bg-[#0f2d4a] flex items-center justify-center">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3db8d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-[#8fb0c8] text-sm">Vídeo em breve</p>
              </div>
            )}
          </div>}

          {/* Tabs */}
          <div className="bg-[#06131f] shrink-0">
            <div className="flex gap-2 px-4 sm:px-6 pt-5">
              {(["descricao", "materiais"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                    activeTab === tab
                      ? "bg-[#3db8d4] text-[#06131f]"
                      : "bg-white/[.05] text-[#b5cfe2] ring-1 ring-white/10 hover:text-white hover:ring-[#3db8d4]/50"
                  }`}
                >
                  {tab === "descricao" ? "Sobre a aula" : `Materiais${aula.materiais?.length ? ` · ${aula.materiais.length}` : ""}`}
                </button>
              ))}
            </div>
            <div className="px-4 sm:px-6 py-5 max-w-3xl">
              {activeTab === "descricao" ? (
                <div className="flex flex-col gap-4">
                  {aula.descricao ? (
                    <div className="flex flex-col gap-3">
                      {aula.descricao.split("\n\n").map((p, i) => (
                        <p key={i} className={`leading-relaxed ${i === 0 ? "font-[family-name:var(--font-jakarta)] text-base sm:text-lg font-bold tracking-[-.01em] text-white" : "text-[15px] text-[#b5cfe2]"}`}>{p}</p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[#8fb0c8]">Nenhuma descrição disponível para esta aula.</p>
                  )}
                  <button
                    onClick={() => toggle(lessonId)}
                    className={`self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-extrabold transition-colors ${
                      completed.has(lessonId)
                        ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/40 hover:bg-emerald-500/25"
                        : "bg-[#3db8d4] text-[#06131f] shadow-[0_14px_30px_-12px_rgba(61,184,212,.7)] hover:bg-[#5fcbe3]"
                    }`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {completed.has(lessonId) ? "Concluída" : "Marcar como concluída"}
                  </button>
                </div>
              ) : aula.materiais && aula.materiais.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {aula.materiais.map((mat) => (
                    <MaterialDownloadButton
                      key={mat.id}
                      aulaId={lessonId}
                      materialId={mat.id}
                      titulo={mat.titulo}
                      tamanho={mat.tamanho}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#8fb0c8]">Nenhum material disponível para esta aula.</p>
              )}
            </div>
          </div>

          {/* Mobile lesson list */}
          <div className="lg:hidden border-t border-white/10 bg-[#0b2238]">
            <div className="px-4 py-3 border-b border-white/10">
              <p className="text-xs font-bold text-white uppercase tracking-wider">{modulo.titulo}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#1a6aad] to-[#3db8d4] rounded-full transition-all" style={{ width: `${progress}%` }} />
                </div>
                <span className="text-[11px] text-[#8fb0c8] shrink-0">{progress}%</span>
              </div>
            </div>
            {modulo.aulas.map((a) => (
              <AulaItem key={a.id} aula={a} lessonId={lessonId} completed={completed} />
            ))}
          </div>
        </div>

        {/* Sidebar — desktop */}
        {sidebarOpen && (
          <aside className="hidden lg:flex flex-col w-[360px] shrink-0 bg-[#0b2238] border-l border-white/10 overflow-hidden">
            <div className="p-3 border-b border-white/10 shrink-0">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar conteúdo"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-[#06131f] border border-white/10 rounded-full px-4 py-2 text-sm text-white placeholder-[#6f93ad] pr-8 outline-none focus:border-[#3db8d4]/40"
                />
                <svg className="absolute right-3.5 top-2.5 text-[#6f93ad]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
            </div>

            <div className="px-4 py-3 border-b border-white/10 shrink-0 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#3db8d4]/12 ring-1 ring-[#3db8d4]/30 flex items-center justify-center text-xs font-extrabold text-[#8fdcec] shrink-0">
                {completedInModule}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-[family-name:var(--font-jakarta)] text-sm font-extrabold tracking-[-.01em] text-white">{modulo.titulo}</p>
                <p className="text-[11px] text-[#8fb0c8]">{completedInModule} de {modulo.aulas.length} concluídas</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#1a6aad] to-[#3db8d4] rounded-full transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  <span className="text-[11px] text-[#8fb0c8] shrink-0">{progress}%</span>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredAulas.map((a) => (
                <AulaItem key={a.id} aula={a} lessonId={lessonId} completed={completed} />
              ))}
              {filteredAulas.length === 0 && (
                <p className="text-xs text-[#8fb0c8] px-4 py-6 text-center">Nenhuma aula encontrada.</p>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function AulaItem({
  aula,
  lessonId,
  completed,
}: {
  aula: Aula;
  lessonId: number;
  completed: Set<number>;
}) {
  const isActive = aula.id === lessonId;
  const isDone = completed.has(aula.id);

  return (
    <Link
      href={`/dashboard/cursos/${aula.id}`}
      className={`relative flex items-center gap-3 mx-2 my-1 px-2.5 py-2.5 rounded-2xl transition-colors ${
        isActive ? "bg-[#3db8d4]/[.1] ring-1 ring-[#3db8d4]/35" : "hover:bg-white/[.05]"
      }`}
    >
      <div className="relative shrink-0 w-[92px] h-[52px] rounded-xl overflow-hidden bg-gradient-to-br from-[#0f2d4a] to-[#1a6aad]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={aula.thumbLocal ? `/${aula.thumbLocal}` : `/api/cursos/${aula.id}/thumb`}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
        {isActive && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-[9px] font-extrabold uppercase tracking-wide text-[#06131f] bg-[#3db8d4] px-1.5 py-0.5 rounded-full">
              Tocando agora
            </span>
          </div>
        )}
        <span className="absolute bottom-0.5 right-0.5 bg-black/80 text-white text-[9px] font-bold px-1 py-0.5 rounded">
          {aula.duracao}
        </span>
      </div>

      <p className={`flex-1 text-xs leading-snug line-clamp-3 ${isActive ? "text-white font-semibold" : "text-[#b5cfe2]"}`}>
        {aula.titulo}
      </p>

      {isDone && (
        <div className="shrink-0 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
      )}
    </Link>
  );
}
