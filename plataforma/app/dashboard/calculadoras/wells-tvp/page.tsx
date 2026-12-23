import { CursosHero } from "@/app/components/plataforma/ui";
import Conteudo from "./Conteudo";

export const metadata = { title: "Wells TVP · Rotina Clínica" };

export default function WellsTvpPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/calculadoras", rotulo: "Calculadoras" }}
        eyebrow="Calculadoras e escores"
        titulo={"Wells para TVP"}
        texto={"Probabilidade pré-teste de trombose venosa profunda"}
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <Conteudo />
      </main>
    </div>
  );
}
