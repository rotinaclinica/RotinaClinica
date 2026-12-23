import { CursosHero } from "@/app/components/plataforma/ui";
import Conteudo from "./Conteudo";

export const metadata = { title: "Relação P/F · Rotina Clínica" };

export default function PfRatioPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/calculadoras", rotulo: "Calculadoras" }}
        eyebrow="Calculadoras e escores"
        titulo={"Relação P/F (Índice de Horowitz)"}
        texto={"Classificação da Síndrome do Desconforto Respiratório Agudo (SDRA)"}
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <Conteudo />
      </main>
    </div>
  );
}
