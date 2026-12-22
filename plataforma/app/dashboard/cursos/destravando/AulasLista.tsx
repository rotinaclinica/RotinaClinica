"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Aula } from "@/lib/cursos-data";
import ThumbnailImage from "../ThumbnailImage";

const STORAGE_KEY = "destravando-completed"; // mesma chave do player

function Check({ s = 12 }: { s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
  );
}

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

      {/* Aulas */}
      <section>
        <h2 className="text-[11px] font-bold uppercase tracking-[.2em] text-[#1a6aad] dark:text-[#3db8d4]">Aulas em vídeo</h2>
        <ol className="mt-3 grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {videos.map((aula, i) => {
            const feita = feitas.has(aula.id);
            const titulo = aula.titulo.replace(/[.!]$/, "");
            return (
              <li key={aula.id}>
                <Link
                  href={`/dashboard/cursos/${aula.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[20px] bg-white dark:bg-[#0b2238] ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 hover:ring-[#1a6aad]/50 dark:hover:ring-[#3db8d4]/50 shadow-[0_18px_40px_-30px_rgba(15,45,74,.55)] hover:-translate-y-0.5 transition-[transform,box-shadow] duration-300"
                >
                  <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-[#0f2d4a] to-[#1a6aad]">
                    <ThumbnailImage aulaId={aula.id} alt={aula.titulo} thumbLocal={aula.thumbLocal} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <span className="absolute inset-0 grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-[#3db8d4] text-[#06131f] shadow-lg">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
                      </span>
                    </span>
                    <span className="absolute left-3 bottom-2.5 font-[family-name:var(--font-jakarta)] text-[2rem] font-extrabold leading-none tracking-[-.05em] text-white/90 drop-shadow">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {aula.duracao && (
                      <span className="absolute right-2.5 bottom-2.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-white">{aula.duracao}</span>
                    )}
                    {feita && (
                      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                        <Check s={10} /> Concluída
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="font-[family-name:var(--font-jakarta)] text-[15px] font-bold leading-snug tracking-[-.01em] text-[#0f2d4a] dark:text-white group-hover:text-[#1a6aad] dark:group-hover:text-[#3db8d4] transition-colors">
                      {titulo}
                    </p>
                    {!!aula.materiais?.length && (
                      <p className="mt-auto pt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1a6aad] dark:text-[#8fdcec]">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
                        {aula.materiais.length} {aula.materiais.length === 1 ? "material" : "materiais"} em PDF
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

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
