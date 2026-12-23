import { CursosHero } from "@/app/components/plataforma/ui";
import Conteudo from "./Conteudo";

export const metadata = { title: "Ânion Gap · Rotina Clínica" };

export default function AnionGapPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/calculadoras", rotulo: "Calculadoras" }}
        eyebrow="Calculadoras e escores"
        titulo={"Ânion Gap Sérico"}
        texto={"Avaliação de acidose metabólica com ou sem correção pela albumina"}
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <Conteudo />
      </main>
    </div>
  );
}
