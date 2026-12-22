import { CURSO_TITULO, getAllAulas } from "@/lib/cursos-data";
import { CursosHero, Numero } from "@/app/components/plataforma/ui";
import AulasLista from "./AulasLista";

export const dynamic = "force-dynamic";
export const metadata = { title: "Destravando o Plantão · Rotina Clínica" };

export default function DestravandoPage() {
  const aulas = getAllAulas();
  const videos = aulas.filter((a) => !a.semVideo);
  const minutos = videos.reduce((t, a) => {
    const [m, s] = a.duracao.split(":").map(Number);
    return t + (m || 0) + (s || 0) / 60;
  }, 0);
  const horas = `${Math.floor(minutos / 60)}h${String(Math.round(minutos % 60)).padStart(2, "0")}`;
  const materiais = aulas.reduce((t, a) => t + (a.materiais?.length ?? 0), 0);

  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/cursos", rotulo: "Cursos" }}
        eyebrow="Curso completo"
        titulo={CURSO_TITULO}
        texto="Abordagem sistematizada das 10 queixas mais prevalentes do paciente adulto no plantão."
      >
        <div className="mt-6 grid grid-cols-3 sm:flex sm:gap-10 gap-3 max-w-xl">
          <Numero valor={videos.length} rotulo="aulas" />
          <Numero valor={horas} rotulo="de vídeo" />
          <Numero valor={materiais} rotulo="materiais" />
        </div>
      </CursosHero>

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <div className="max-w-6xl">
          <AulasLista aulas={aulas} />
        </div>
      </main>
    </div>
  );
}
