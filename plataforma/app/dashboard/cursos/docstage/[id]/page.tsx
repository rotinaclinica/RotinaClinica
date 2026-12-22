import { CursosHero } from "@/app/components/plataforma/ui";
import Vitrine from "@/app/components/plataforma/Vitrine";
import { DOCSTAGE_MODULOS } from "@/lib/docstage-data";
import { notFound } from "next/navigation";

export const metadata = { title: "Docstage · Rotina Clínica" };

export default async function DocstageModuloPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const modulo = DOCSTAGE_MODULOS.find((m) => m.id === id);
  if (!modulo) notFound();

  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/cursos/docstage", rotulo: "Docstage" }}
        eyebrow="Docstage · minicurso"
        titulo={modulo.titulo}
        texto={modulo.descricao}
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        {modulo.aulas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center max-w-xs mx-auto gap-3">
            <div className="w-16 h-16 rounded-2xl bg-[#1a2d45]/10 dark:bg-[#1e3654] flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3db8d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <p className="text-sm font-semibold text-[#0f2d4a] dark:text-[#e8edf5]">Em breve</p>
            <p className="text-xs text-[#0f2d4a] dark:text-[#bccbd8] leading-relaxed">
              As videoaulas deste módulo estão sendo preparadas.
            </p>
          </div>
        ) : (
          <div className="max-w-6xl">
            <Vitrine
              titulo="Aulas"
              itens={modulo.aulas.map((aula, idx) => ({
                id: aula.id,
                href: `/dashboard/cursos/docstage/${id}/${aula.id}`,
                titulo: aula.titulo,
                rotulo: `Aula ${String(idx + 1).padStart(2, "0")}`,
                numero: String(idx + 1).padStart(2, "0"),
                imagem: `/api/docstage/${id}/${aula.id}/thumb?hd=1`,
                duracao: aula.duracao || undefined,
              }))}
            />
          </div>
        )}
      </main>
    </div>
  );
}
