"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

/*
  Vitrine em destaque (visual 2027): um card quadrado grande no centro e os
  vizinhos menores e apagados dos lados. Passa com setas, teclado, arrasto ou
  clique no vizinho. Só apresentação: cada card é um link para a página que já existe.
*/

export type VitrineItem = {
  id: string | number;
  href?: string; // vai para a página da aula
  onAbrir?: () => void; // ou abre algo na própria página (ex.: caso clínico)
  selo?: string; // ex.: "Novo"
  titulo: string;
  rotulo: string; // ex.: "Aula 02", "Caso 03"
  numero: string; // número gigante ao fundo
  imagem?: string;
  duracao?: string;
  detalhe?: string; // ex.: "3 materiais em PDF"
  feita?: boolean;
  acao?: string; // texto do botão
  foco?: string; // enquadramento da capa no quadrado (object-position)
};

const PLAY = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
);

function Seta({ dir }: { dir: -1 | 1 }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {dir === 1 ? <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></> : <><path d="M19 12H5" /><path d="m11 6-6 6 6 6" /></>}
    </svg>
  );
}

function Capa({ src, foco }: { src?: string; foco?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [estado, setEstado] = useState<"carregando" | "ok" | "erro">("carregando");
  useEffect(() => {
    // a imagem pode terminar (ou falhar) antes da página ficar interativa
    const img = ref.current;
    if (img?.complete) setEstado(img.naturalWidth > 0 ? "ok" : "erro");
  }, [src]);
  if (!src || estado === "erro") return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt=""
      draggable={false}
      onLoad={() => setEstado("ok")}
      onError={() => setEstado("erro")}
      style={{ objectPosition: foco ?? "center" }}
      className={`absolute inset-0 h-full w-full object-cover select-none transition-opacity duration-500 ${estado === "ok" ? "opacity-100" : "opacity-0"}`}
    />
  );
}

function Alvo({
  it,
  arrastou,
  className,
  children,
}: {
  it: VitrineItem;
  arrastou: React.RefObject<boolean>;
  className: string;
  children: React.ReactNode;
}) {
  if (it.href) {
    return (
      <Link href={it.href} draggable={false} onClick={(e) => { if (arrastou.current) e.preventDefault(); }} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={(e) => { if (arrastou.current) return; e.currentTarget.blur(); /* as setas passam a valer só para o que abriu */ it.onAbrir?.(); }} className={`${className} text-left`}>
      {children}
    </button>
  );
}

export default function Vitrine({
  itens,
  inicio = 0,
  titulo,
  formato = "video",
  icone = "play",
}: {
  itens: VitrineItem[];
  inicio?: number;
  titulo?: string;
  formato?: "video" | "quadrado"; // proporção da capa: 16:9 ou 1:1
  icone?: "play" | "abrir";
}) {
  const quadrado = formato === "quadrado";
  const capaCls = quadrado ? "aspect-square" : "aspect-video";
  const [cur, setCur] = useState(Math.min(Math.max(inicio, 0), Math.max(itens.length - 1, 0)));
  const total = itens.length;
  const ir = useCallback((i: number) => setCur(Math.min(Math.max(i, 0), total - 1)), [total]);

  // arrasto (toque e mouse)
  const x0 = useRef<number | null>(null);
  const [arrasto, setArrasto] = useState(0);
  const [segurando, setSegurando] = useState(false);
  const arrastou = useRef(false);

  function onDown(e: React.PointerEvent) {
    x0.current = e.clientX;
    arrastou.current = false;
    setSegurando(true);
  }
  function onMove(e: React.PointerEvent) {
    if (x0.current == null) return;
    const dx = e.clientX - x0.current;
    if (Math.abs(dx) > 6) arrastou.current = true;
    setArrasto(dx);
  }
  function onUp() {
    if (x0.current == null) return;
    if (arrasto < -50) ir(cur + 1);
    else if (arrasto > 50) ir(cur - 1);
    x0.current = null;
    setSegurando(false);
    setArrasto(0);
  }

  if (!total) return null;
  const atual = itens[cur];

  return (
    <section
      aria-roledescription="carrossel"
      aria-label={titulo ?? "Aulas"}
      className="relative overflow-hidden rounded-[28px] bg-[#06131f] text-white ring-1 ring-white/10"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); ir(cur + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); ir(cur - 1); }
      }}
    >
      {/* fundo: brilho + número gigante da aula atual */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_50%_45%,rgba(61,184,212,.28),transparent_70%),radial-gradient(40%_50%_at_0%_100%,rgba(26,106,173,.35),transparent_70%)]" />
      <div aria-hidden key={atual.id} className="vt-num pointer-events-none absolute inset-x-0 top-1/2 text-center font-[family-name:var(--font-jakarta)] font-extrabold leading-none tracking-[-.08em] text-transparent [-webkit-text-stroke:2px_rgba(143,220,236,.22)] text-[clamp(16rem,50vw,38rem)] select-none">
        {atual.numero}
      </div>

      {/* topo */}
      <div className="relative flex items-center justify-between gap-3 px-5 sm:px-7 pt-5">
        <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#3db8d4]">{titulo ?? "Aulas"}</p>
        <p className="font-[family-name:var(--font-jakarta)] text-sm font-extrabold tabular-nums text-[#8fb0c8]">
          <span className="text-white">{String(cur + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
        </p>
      </div>

      {/* palco */}
      <div
        className={`relative ${quadrado ? "h-[calc(min(74vw,320px)+190px)] sm:h-[575px] lg:h-[605px]" : "h-[min(92vw,400px)] sm:h-[440px] lg:h-[490px]"} touch-pan-y select-none cursor-grab active:cursor-grabbing`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={onUp}
      >
        {itens.map((it, i) => {
          const d = i - cur;
          const ad = Math.abs(d);
          if (ad > 3) return null;
          const centro = d === 0;
          const desloc = `calc(${d * (ad === 1 ? 82 : 74)}% + ${arrasto * (centro ? 1 : 0.6)}px)`;
          const escala = centro ? 1 : ad === 1 ? 0.72 : 0.56;
          return (
            <div
              key={it.id}
              className={`absolute left-1/2 top-1/2 ${quadrado ? "w-[min(74vw,320px)] sm:w-[360px] lg:w-[390px] h-[calc(min(74vw,320px)+156px)] sm:h-[515px] lg:h-[545px]" : "w-[min(80vw,360px)] sm:w-[460px] lg:w-[540px] h-[min(80vw,360px)] sm:h-[400px] lg:h-[450px]"}`}
              style={{
                transform: `translate(-50%,-50%) translateX(${desloc}) scale(${escala})`,
                zIndex: 10 - ad,
                opacity: ad > 2 ? 0 : centro ? 1 : ad === 1 ? 0.55 : 0.22,
                filter: centro ? "none" : "saturate(.6) brightness(.7)",
                transition: segurando && arrasto !== 0 ? "none" : "transform .7s cubic-bezier(.22,1,.36,1), opacity .5s ease, filter .5s ease",
              }}
              aria-hidden={!centro}
            >
              {centro ? (
                <Alvo
                  it={it}
                  arrastou={arrastou}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-[26px] bg-[#0b2238] ring-1 ring-[#3db8d4]/40 shadow-[0_40px_80px_-30px_rgba(61,184,212,.55)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#3db8d4]"
                >
                  <div className={`relative ${capaCls} w-full shrink-0 overflow-hidden bg-gradient-to-br from-[#0f2d4a] to-[#1a6aad]`}>
                    <Capa src={it.imagem} foco={it.foco} />
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid h-14 w-14 place-items-center rounded-full bg-[#3db8d4]/90 text-[#06131f] shadow-[0_10px_30px_rgba(0,0,0,.4)] scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-[transform,opacity] duration-300">
                        {icone === "abrir" ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
                        )}
                      </span>
                    </span>
                    {it.duracao && (
                      <span className="absolute right-3 bottom-3 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-bold tabular-nums text-white">{it.duracao}</span>
                    )}
                    {it.selo && !it.feita && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#3db8d4] px-2.5 py-1 text-[11px] font-extrabold text-[#06131f] shadow">{it.selo}</span>
                    )}
                    {it.feita && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-extrabold text-white">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                        Concluída
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <p className="text-[11px] font-extrabold uppercase tracking-[.16em] text-[#3db8d4]">{it.rotulo}</p>
                    <p className="mt-1 font-[family-name:var(--font-jakarta)] text-lg sm:text-[1.35rem] font-extrabold leading-[1.12] tracking-[-.03em] line-clamp-2">
                      {it.titulo}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                      <span className="text-xs font-semibold text-[#9ec0d8]">{it.detalhe ?? ""}</span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3db8d4] px-4 py-2 text-sm font-extrabold text-[#06131f] shadow-[0_14px_30px_-12px_rgba(61,184,212,.8)] group-hover:bg-[#5fcbe3] transition-colors">
                        {icone === "play" && PLAY} {it.acao ?? "Assistir"}
                      </span>
                    </div>
                  </div>
                </Alvo>
              ) : (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => { if (!arrastou.current) ir(i); }}
                  className="flex h-full w-full flex-col overflow-hidden rounded-[26px] bg-[#0b2238] ring-1 ring-white/10 text-left"
                >
                  <div className={`relative ${capaCls} w-full shrink-0 overflow-hidden bg-gradient-to-br from-[#0f2d4a] to-[#1a6aad]`}>
                    <Capa src={it.imagem} foco={it.foco} />
                  </div>
                  <div className="p-4 sm:p-5">
                    <p className="text-[11px] font-extrabold uppercase tracking-[.16em] text-[#3db8d4]">{it.rotulo}</p>
                    <p className="mt-1 font-[family-name:var(--font-jakarta)] text-lg font-extrabold leading-[1.12] tracking-[-.03em] line-clamp-2">{it.titulo}</p>
                  </div>
                </button>
              )}
            </div>
          );
        })}

        {/* setas */}
        <button
          type="button"
          aria-label="Anterior"
          onClick={() => ir(cur - 1)}
          disabled={cur === 0}
          className="absolute left-3 sm:left-6 top-1/2 z-20 -translate-y-1/2 hidden sm:grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-[#06131f]/70 text-white backdrop-blur hover:bg-[#3db8d4] hover:text-[#06131f] hover:border-[#3db8d4] disabled:opacity-0 disabled:pointer-events-none transition-[background-color,color,opacity]"
        >
          <Seta dir={-1} />
        </button>
        <button
          type="button"
          aria-label="Próxima"
          onClick={() => ir(cur + 1)}
          disabled={cur === total - 1}
          className="absolute right-3 sm:right-6 top-1/2 z-20 -translate-y-1/2 hidden sm:grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-[#06131f]/70 text-white backdrop-blur hover:bg-[#3db8d4] hover:text-[#06131f] hover:border-[#3db8d4] disabled:opacity-0 disabled:pointer-events-none transition-[background-color,color,opacity]"
        >
          <Seta dir={1} />
        </button>
      </div>

      {/* trilho numerado */}
      <div className="relative flex gap-1.5 overflow-x-auto px-5 sm:px-7 pb-5 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center">
        {itens.map((it, i) => (
          <button
            key={it.id}
            type="button"
            onClick={() => ir(i)}
            aria-label={`${it.rotulo}: ${it.titulo}`}
            aria-current={i === cur}
            className={`relative h-8 min-w-8 shrink-0 rounded-full px-2 text-xs font-extrabold tabular-nums transition-colors ${
              i === cur
                ? "bg-[#3db8d4] text-[#06131f]"
                : it.feita
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30 hover:ring-emerald-300"
                  : "bg-white/[.06] text-[#9ec0d8] ring-1 ring-white/10 hover:text-white hover:ring-[#3db8d4]/50"
            }`}
          >
            {String(i + 1).padStart(2, "0")}
          </button>
        ))}
      </div>

      <style>{`
        .vt-num{transform:translateY(-50%);animation:vtNum .8s cubic-bezier(.22,1,.36,1)}
        @keyframes vtNum{from{opacity:0;transform:translateY(calc(-50% + 30px)) scale(.92)}to{opacity:1;transform:translateY(-50%) scale(1)}}
        @media (prefers-reduced-motion: reduce){.vt-num{animation:none}}
      `}</style>
    </section>
  );
}
