import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { canAccessPaidContent } from "@/lib/subscription";
import { getAllAulas } from "@/lib/cursos-data";
import { CursosHero, Numero, Seta } from "@/app/components/plataforma/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cursos · Rotina Clínica" };

const PARCEIROS = [
  {
    slug: "docstage",
    titulo: "Docstage",
    descricao: "Videoaulas exclusivas da nossa parceira oficial Docstage.",
    imagem: "/Docstage/LOGO DOCSTAGE VETORIZADA_page-0001.jpg",
    fit: "contain" as const,
    fundo: "bg-white",
  },
  {
    slug: "airtraq",
    titulo: "Airtraq Safetech Medical",
    descricao: "Um nível acima na abordagem para intubação de pacientes com via aérea difícil.",
    imagem: "/Airtraq/airtraq-portrait.png",
    fit: "cover" as const,
    fundo: "bg-[#0f2d4a]",
  },
];

function resumoDestravando() {
  const aulas = getAllAulas();
  const comVideo = aulas.filter((a) => !a.semVideo);
  const minutos = comVideo.reduce((t, a) => {
    const [m, s] = a.duracao.split(":").map(Number);
    return t + (m || 0) + (s || 0) / 60;
  }, 0);
  const materiais = aulas.reduce((t, a) => t + (a.materiais?.length ?? 0), 0);
  return {
    aulas: comVideo.length,
    bonus: aulas.length - comVideo.length,
    horas: `${Math.floor(minutos / 60)}h${String(Math.round(minutos % 60)).padStart(2, "0")}`,
    materiais,
  };
}

export default async function CursosPage() {
  const session = await auth();
  const isSubscriber = session?.user?.id ? await canAccessPaidContent(session.user.id) : false;
  const r = resumoDestravando();

  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard", rotulo: "Início" }}
        eyebrow="Para estudar"
        titulo="Cursos e"
        destaque="videoaulas."
        texto="Conteúdo prático, baseado em evidências, para estudar no seu ritmo e levar direto para o plantão."
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <div className="max-w-5xl flex flex-col gap-8">
          {/* Curso principal */}
          <Link
            href="/dashboard/cursos/destravando"
            className="group relative grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] overflow-hidden rounded-[28px] bg-[#0b2238] text-white ring-1 ring-[#3db8d4]/20 hover:ring-[#3db8d4]/60 shadow-[0_30px_60px_-30px_rgba(6,19,31,.6)] transition-[box-shadow,ring-color] duration-300"
          >
            <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[320px] overflow-hidden bg-[#0f2d4a]">
              <Image
                src="/images/destravando-plantao.png"
                alt="Destravando o Plantão"
                fill
                priority
                sizes="(min-width: 768px) 480px, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b2238] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#0b2238]/70" />
              <span className="absolute left-4 top-4 rounded-full bg-[#3db8d4] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[.14em] text-[#06131f]">
                Curso completo
              </span>
            </div>
            <div className="relative p-6 sm:p-8 flex flex-col">
              <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#3db8d4]">Rotina Clínica</p>
              <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl sm:text-[2.6rem] font-extrabold leading-[1] tracking-[-.045em]">
                Destravando<br />o Plantão
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#9ec0d8]">
                Abordagem prática das 10 queixas mais prevalentes do paciente adulto no plantão.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                <Numero valor={r.aulas} rotulo="aulas" />
                <Numero valor={r.horas} rotulo="de vídeo" />
                <Numero valor={r.materiais} rotulo="materiais" />
              </div>
              <span className="mt-6 md:mt-auto md:pt-6 inline-flex w-fit items-center gap-2 rounded-full bg-[#3db8d4] px-5 py-2.5 text-sm font-extrabold text-[#06131f] shadow-[0_14px_30px_-12px_rgba(61,184,212,.7)] group-hover:bg-[#5fcbe3] transition-colors">
                Ver aulas
                <Seta className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </div>
          </Link>

          {/* Parceiros (só assinantes) */}
          {isSubscriber && (
            <section>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#1a6aad] dark:text-[#3db8d4]">Parceiras oficiais</p>
                  <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-xl sm:text-2xl font-extrabold tracking-[-.03em] text-[#0f2d4a] dark:text-white">
                    Aulas exclusivas para assinantes
                  </h2>
                </div>
              </div>
              <div className="mt-4 grid sm:grid-cols-2 gap-4">
                {PARCEIROS.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/dashboard/cursos/${p.slug}`}
                    className="group flex items-center gap-4 rounded-[22px] bg-white dark:bg-[#0b2238] p-4 ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 hover:ring-[#1a6aad]/50 dark:hover:ring-[#3db8d4]/50 shadow-[0_18px_40px_-28px_rgba(15,45,74,.5)] transition-[box-shadow] duration-300"
                  >
                    <div className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl ring-1 ring-black/5 ${p.fundo}`}>
                      <Image src={p.imagem} alt={p.titulo} fill sizes="160px" className={p.fit === "contain" ? "object-contain p-1.5" : "object-cover"} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-[family-name:var(--font-jakarta)] text-base sm:text-lg font-extrabold tracking-[-.02em] text-[#0f2d4a] dark:text-white group-hover:text-[#1a6aad] dark:group-hover:text-[#3db8d4] transition-colors">
                        {p.titulo}
                      </p>
                      <p className="mt-0.5 text-sm leading-snug text-[#0f2d4a]/70 dark:text-[#9ec0d8]">{p.descricao}</p>
                    </div>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#1a6aad]/10 dark:bg-white/[.06] text-[#1a6aad] dark:text-[#8fdcec] group-hover:bg-[#3db8d4] group-hover:text-[#06131f] transition-colors">
                      <Seta />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
