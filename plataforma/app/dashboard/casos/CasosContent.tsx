"use client";
// v2
import { useState, useEffect } from "react";
import { isNovo } from "@/lib/novidades";
import { SEQUENCIAS, VIDEOS } from "@/lib/casos-data";
import Vitrine from "@/app/components/plataforma/Vitrine";


export default function CasosContent() {
  // carrossel aberto: { seqIndex, imgIndex } | null
  const [tab, setTab] = useState<"imagem" | "video">("imagem");
  const [carousel, setCarousel] = useState<{ seq: number; img: number } | null>(null);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  // Link direto vindo das novidades: /dashboard/casos?video=ID abre o vídeo
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const caso = params.get("caso");
    const seqIdx = caso ? SEQUENCIAS.findIndex((s) => s.slug === caso) : -1;
    if (seqIdx >= 0) {
      window.history.replaceState(null, "", window.location.pathname);
      const t = setTimeout(() => setCarousel({ seq: seqIdx, img: 0 }), 0);
      return () => clearTimeout(t);
    }
    const id = params.get("video");
    if (!id || !VIDEOS.some((v) => v.id === id)) return;
    window.history.replaceState(null, "", window.location.pathname);
    const t = setTimeout(() => {
      setTab("video");
      setActiveVideo(id);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const openSeq = (seqIdx: number) => setCarousel({ seq: seqIdx, img: 0 });

  const images = carousel !== null ? SEQUENCIAS[carousel.seq].images : [];

  const prevImg = () => setCarousel((c) => c && ({ ...c, img: c.img === 0 ? images.length - 1 : c.img - 1 }));
  const nextImg = () => setCarousel((c) => c && ({ ...c, img: c.img === images.length - 1 ? 0 : c.img + 1 }));

  useEffect(() => {
    if (carousel === null && activeVideo === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { setCarousel(null); setActiveVideo(null); }
      if (carousel !== null) {
        if (e.key === "ArrowLeft") prevImg();
        if (e.key === "ArrowRight") nextImg();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [carousel, activeVideo]);

  return (
    <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
      <div className="max-w-6xl">

      {/* ── Abas ── */}
      <div className="mb-5 flex flex-wrap gap-2">
        {([
          ["imagem", "Casos em imagens", SEQUENCIAS.length],
          ["video", "Casos em vídeo", VIDEOS.length],
        ] as const).map(([k, rotulo, n]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
              tab === k
                ? "bg-[#0f2d4a] text-white dark:bg-[#3db8d4] dark:text-[#06131f]"
                : "bg-white text-[#0f2d4a] ring-1 ring-[#0f2d4a]/12 hover:ring-[#1a6aad]/50 dark:bg-white/[.05] dark:text-[#b5cfe2] dark:ring-white/10 dark:hover:text-white"
            }`}
          >
            <span className="hidden sm:inline">{rotulo}</span>
            <span className="sm:hidden">{k === "imagem" ? "Imagens" : "Vídeos"}</span>
            <span className={`rounded-full px-1.5 text-[11px] font-extrabold tabular-nums ${tab === k ? "bg-white/15 dark:bg-[#06131f]/15" : "bg-[#0f2d4a]/8 dark:bg-white/10"}`}>{n}</span>
          </button>
        ))}
      </div>

      {/* ── Galeria (sequências de imagens) ── */}
      {tab === "imagem" && (
        <Vitrine
          key="imagem"
          titulo="Casos em imagens"
          formato="quadrado"
          icone="abrir"
          itens={SEQUENCIAS.map((s, i) => ({
            id: s.slug ?? i,
            onAbrir: () => openSeq(i),
            titulo: s.titulo,
            rotulo: `Caso ${String(i + 1).padStart(2, "0")}`,
            numero: String(i + 1).padStart(2, "0"),
            imagem: s.images[0].src,
            detalhe: `${s.images.length} imagens`,
            selo: s.slug && isNovo(`/dashboard/casos?caso=${s.slug}`) ? "Novo" : undefined,
            acao: "Abrir caso",
          }))}
        />
      )}

      {/* ── Vídeos ── */}
      {tab === "video" && (
        <Vitrine
          key="video"
          titulo="Casos em vídeo"
          itens={[...VIDEOS].sort((a, b) => Number(isNovo(`/dashboard/casos?video=${b.id}`)) - Number(isNovo(`/dashboard/casos?video=${a.id}`))).map((v, i) => ({
            id: v.id,
            onAbrir: () => setActiveVideo(v.id),
            titulo: v.titulo,
            rotulo: `Vídeo ${String(i + 1).padStart(2, "0")}`,
            numero: String(i + 1).padStart(2, "0"),
            imagem: `https://img.youtube.com/vi/${v.id}/maxresdefault.jpg`,
            detalhe: v.vertical ? "Vídeo curto" : undefined,
            selo: isNovo(`/dashboard/casos?video=${v.id}`) ? "Novo" : undefined,
          }))}
        />
      )}

      {/* ── Lightbox Vídeo ── */}
      {activeVideo !== null && (
        <div className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4" onClick={() => setActiveVideo(null)}>
          <div
            className="w-full max-w-4xl"
            style={VIDEOS.find((v) => v.id === activeVideo)?.vertical ? { maxWidth: "min(24rem, calc((100vh - 6rem) * 9 / 16))" } : undefined}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="relative w-full rounded-xl overflow-hidden shadow-2xl"
              style={{ paddingTop: VIDEOS.find((v) => v.id === activeVideo)?.vertical ? "177.78%" : "56.25%" }}
            >
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeVideo}?autoplay=1&rel=0`}
                title="Vídeo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </div>
          <button onClick={() => setActiveVideo(null)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      )}

      {/* ── Lightbox Carrossel ── */}
      {carousel !== null && (
        <div className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4" onClick={() => setCarousel(null)}>
          <button onClick={(e) => { e.stopPropagation(); prevImg(); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors z-10">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>

          <img
            src={images[carousel.img].src}
            alt={images[carousel.img].alt}
            className="max-w-full max-h-[88vh] rounded-xl shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          <button onClick={(e) => { e.stopPropagation(); nextImg(); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors z-10">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>

          {/* Título da sequência */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/50 text-white text-sm font-semibold px-4 py-1.5 rounded-full">
            {SEQUENCIAS[carousel.seq].titulo}
          </div>

          {/* Contador */}
          <div className="absolute bottom-12 right-4 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full">
            {carousel.img + 1} / {images.length}
          </div>

          {/* Dots */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((_, i) => (
              <button key={i} onClick={(e) => { e.stopPropagation(); setCarousel((c) => c && ({ ...c, img: i })); }}
                className={`w-2 h-2 rounded-full transition-all ${i === carousel.img ? "bg-white scale-125" : "bg-white/40 hover:bg-white/70"}`}
              />
            ))}
          </div>

          <button onClick={() => setCarousel(null)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      )}
      </div>
    </main>
  );
}
