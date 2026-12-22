import { DOCSTAGE_MODULOS } from "@/lib/docstage-data";
import DocStageCupomBanner from "./DocStageCupomBanner";
import { CursosHero } from "@/app/components/plataforma/ui";
import Vitrine from "@/app/components/plataforma/Vitrine";

export const metadata = { title: "Docstage · Rotina Clínica" };

export default function DocStagePage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/cursos", rotulo: "Cursos" }}
        eyebrow="Parceira oficial"
        titulo="Docstage"
        texto="Videoaulas exclusivas da nossa parceira oficial."
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <div className="max-w-6xl flex flex-col gap-6">
          <DocStageCupomBanner />
          <Vitrine
            titulo="Minicursos"
            itens={DOCSTAGE_MODULOS.map((m, i) => ({
              id: m.id,
              href: `/dashboard/cursos/docstage/${m.id}`,
              titulo: m.titulo,
              rotulo: `Minicurso ${String(i + 1).padStart(2, "0")}`,
              numero: String(i + 1).padStart(2, "0"),
              imagem: m.aulas[0] ? `/api/docstage/${m.id}/${m.aulas[0].id}/thumb?hd=1` : undefined,
              detalhe: m.aulas.length ? `${m.aulas.length} ${m.aulas.length === 1 ? "aula" : "aulas"}` : "Em breve",
              acao: "Ver aulas",
            }))}
          />
        </div>
      </main>
    </div>
  );
}
