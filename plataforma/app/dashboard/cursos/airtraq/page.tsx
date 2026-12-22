import { AIRTRAQ_TITULO, AIRTRAQ_DESCRICAO, AIRTRAQ_VIDEOS } from "@/lib/airtraq-data";
import CupomBanner from "./CupomBanner";
import { CursosHero } from "@/app/components/plataforma/ui";
import Vitrine from "@/app/components/plataforma/Vitrine";

export const metadata = { title: "Airtraq · Rotina Clínica" };

export default function AirtraqPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/cursos", rotulo: "Cursos" }}
        eyebrow="Parceira oficial"
        titulo={AIRTRAQ_TITULO}
        texto="Garanta segurança na sua intubação!"
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <div className="max-w-6xl flex flex-col gap-6">
          <CupomBanner />

          {AIRTRAQ_VIDEOS.length === 0 ? (
            <div className="rounded-[24px] bg-[#0b2238] px-6 py-14 text-center text-white ring-1 ring-white/10">
              <p className="font-[family-name:var(--font-jakarta)] text-lg font-extrabold">Em breve</p>
              <p className="mt-1 text-sm text-[#9ec0d8]">Os vídeos do Airtraq serão disponibilizados em breve. Fique de olho!</p>
            </div>
          ) : (
            <Vitrine
              titulo="Vídeos"
              itens={AIRTRAQ_VIDEOS.map((v, i) => ({
                id: v.id,
                href: `/dashboard/cursos/airtraq/${v.id}`,
                titulo: v.titulo,
                rotulo: `Vídeo ${String(i + 1).padStart(2, "0")}`,
                numero: String(i + 1).padStart(2, "0"),
                imagem: v.youtubeId ? `https://img.youtube.com/vi/${v.youtubeId}/maxresdefault.jpg` : undefined,
                duracao: v.duracao,
                detalhe: v.descricao,
              }))}
            />
          )}

          <section className="rounded-[22px] bg-white dark:bg-[#0b2238] p-5 sm:p-6 ring-1 ring-[#0f2d4a]/10 dark:ring-white/10">
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#1a6aad] dark:text-[#3db8d4]">Sobre</p>
            <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-[#0f2d4a]/80 dark:text-[#b5cfe2]">{AIRTRAQ_DESCRICAO}</p>
          </section>
        </div>
      </main>
    </div>
  );
}
