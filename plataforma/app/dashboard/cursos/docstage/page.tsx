import Link from "next/link";
import Image from "next/image";
import { DOCSTAGE_MODULOS } from "@/lib/docstage-data";
import DocStageCupomBanner from "./DocStageCupomBanner";

export const metadata = { title: "Docstage · Rotina Clínica" };

export default function DocStagePage() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="relative rc-dark-glow text-white px-6 sm:px-8 py-6">
        <Link
          href="/dashboard/cursos"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Cursos
        </Link>

        <div className="flex items-center gap-4">
          <div className="relative shrink-0 rounded-xl overflow-hidden bg-white border border-[#d9e3ec] dark:border-white/12 flex items-center justify-center" style={{ width: 64, height: 64 }}>
            <Image
              src="/Docstage/LOGO DOCSTAGE VETORIZADA_page-0001.jpg"
              alt="Docstage"
              fill
              sizes="64px"
              className="object-contain p-1"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <h1 className="text-xl sm:text-2xl sm:text-3xl font-extrabold text-white">
                Docstage
              </h1>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#1a6aad]/10 dark:bg-[#3db8d4]/10 text-[#3db8d4]">
                PARCEIRA OFICIAL
              </span>
            </div>
            <p className="text-[#b8d8ee] text-sm">
              Videoaulas exclusivas da nossa parceira oficial.
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 sm:p-8">

        <DocStageCupomBanner />

        <div className="max-w-2xl flex flex-col gap-3">
          {DOCSTAGE_MODULOS.map((modulo) => (
            <Link
              key={modulo.id}
              href={`/dashboard/cursos/docstage/${modulo.id}`}
              className="flex items-center gap-4 bg-white dark:bg-[#172741] border border-[#d9e3ec] dark:border-white/12 rounded-xl p-5 hover:border-[#1a6aad]/40 dark:hover:border-[#3db8d4]/30 transition-colors group"
            >
              <div className="relative shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-[#0f2d4a] to-[#1a6aad]" style={{ width: 100, height: 58 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/docstage/${modulo.id}/${modulo.aulas[0]?.id}/thumb`}
                  alt={modulo.titulo}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#0f2d4a] dark:text-[#e8edf5] leading-snug group-hover:text-[#1a6aad] dark:group-hover:text-[#3db8d4] transition-colors">
                  {modulo.titulo}
                </p>
                <p className="text-xs text-[#0f2d4a] dark:text-[#bccbd8] mt-0.5 leading-relaxed">
                  {modulo.descricao}
                </p>
              </div>
              <svg
                className="shrink-0 text-zinc-300 dark:text-[#5a7a8e] group-hover:text-[#1a6aad] dark:group-hover:text-[#3db8d4] transition-colors"
                width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
