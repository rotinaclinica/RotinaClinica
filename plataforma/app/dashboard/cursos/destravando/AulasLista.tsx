"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Aula } from "@/lib/cursos-data";
import ThumbnailImage from "../ThumbnailImage";
import Vitrine from "@/app/components/plataforma/Vitrine";

const STORAGE_KEY = "destravando-completed"; // mesma chave do player


export default function AulasLista({ aulas }: { aulas: Aula[] }) {
  const [feitas, setFeitas] = useState<Set<number>>(new Set());

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura única do progresso salvo no aparelho
      if (raw) setFeitas(new Set(JSON.parse(raw) as number[]));
    } catch {}
  }, []);

  const videos = aulas.filter((a) => !a.semVideo);
  const bonus = aulas.filter((a) => a.semVideo);
  const feitasVideo = videos.filter((a) => feitas.has(a.id)).length;
  const pct = videos.length ? Math.round((feitasVideo / videos.length) * 100) : 0;
  const proxima = videos.find((a) => !feitas.has(a.id)) ?? videos[0];
  const comecou = feitasVideo > 0;

  return (
    <div className="flex flex-col gap-8">
      {/* Progresso + continuar */}
      <div className="relative overflow-hidden rounded-[24px] bg-[#0b2238] text-white ring-1 ring-[#3db8d4]/20 p-4 sm:p-6 flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-5">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#3db8d4]/15 blur-3xl" />
        <div className="relative grid h-16 w-16 sm:h-[76px] sm:w-[76px] shrink-0 place-items-center">
          <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="3" />
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#3db8d4" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(pct / 100) * 97.4} 97.4`} className="transition-[stroke-dasharray] duration-700" />
          </svg>
          <span className="font-[family-name:var(--font-jakarta)] text-base sm:text-lg font-extrabold tracking-[-.03em]">{pct}%</span>
        </div>
        <div className="relative min-w-0 flex-1 basis-[180px]">
          <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#3db8d4]">
            {comecou ? `${feitasVideo} de ${videos.length} aulas concluídas` : "Seu progresso"}
          </p>
          <p className="mt-1 font-[family-name:var(--font-jakarta)] text-lg sm:text-xl font-extrabold leading-snug tracking-[-.02em] line-clamp-2">
            {comecou ? proxima.titulo : "Comece pela aula de boas-vindas"}
          </p>
        </div>
        <Link
          href={`/dashboard/cursos/${proxima.id}`}
          className="relative inline-flex w-full sm:w-fit justify-center shrink-0 items-center gap-2 rounded-full bg-[#3db8d4] px-5 py-2.5 text-sm font-extrabold text-[#06131f] shadow-[0_14px_30px_-12px_rgba(61,184,212,.7)] hover:bg-[#5fcbe3] transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
          {comecou ? "Continuar" : "Começar curso"}
        </Link>
      </div>

      {/* Aulas: vitrine em destaque */}
      <Vitrine
        key={proxima.id /* abre direto na próxima aula, sem animar o salto ao ler o progresso */}
        titulo="Aulas em vídeo"
        inicio={Math.max(videos.indexOf(proxima), 0)}
        itens={videos.map((aula, i) => ({
          id: aula.id,
          href: `/dashboard/cursos/${aula.id}`,
          titulo: aula.titulo.replace(/[.!]$/, ""),
          rotulo: `Aula ${String(i + 1).padStart(2, "0")}`,
          numero: String(i + 1).padStart(2, "0"),
          imagem: aula.thumbLocal ? `/${aula.thumbLocal}` : `/api/cursos/${aula.id}/thumb?hd=1`,
          duracao: aula.duracao || undefined,
          detalhe: aula.materiais?.length ? `${aula.materiais.length} ${aula.materiais.length === 1 ? "material" : "materiais"} em PDF` : undefined,
          feita: feitas.has(aula.id),
          acao: feitas.has(aula.id) ? "Rever" : "Assistir",
        }))}
      />

      {/* Bônus */}
      {bonus.length > 0 && (
        <section>
          <h2 className="text-[11px] font-bold uppercase tracking-[.2em] text-[#1a6aad] dark:text-[#3db8d4]">Materiais bônus</h2>
          <div className="mt-3 grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {bonus.map((aula) => (
              <Link
                key={aula.id}
                href={`/dashboard/cursos/${aula.id}`}
                className="group flex items-center gap-3 rounded-[18px] bg-white dark:bg-[#0b2238] p-3 ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 hover:ring-[#1a6aad]/50 dark:hover:ring-[#3db8d4]/50 transition-[box-shadow] duration-300"
              >
                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-[#0f2d4a] to-[#1a6aad]">
                  <ThumbnailImage aulaId={aula.id} alt={aula.titulo} thumbLocal={aula.thumbLocal} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-extrabold uppercase tracking-[.14em] text-amber-600 dark:text-amber-300">Bônus · PDF</p>
                  <p className="text-sm font-bold leading-snug text-[#0f2d4a] dark:text-white line-clamp-2 group-hover:text-[#1a6aad] dark:group-hover:text-[#3db8d4] transition-colors">
                    {aula.titulo.replace(/^Bônus:\s*/, "").replace(/[.!]$/, "")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
