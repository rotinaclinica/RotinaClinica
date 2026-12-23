import { CursosHero } from "@/app/components/plataforma/ui";
import CalcLayout from "../CalcLayout";
import ReconstitucaoCalc from "../ReconstitucaoCalc";

export const metadata = { title: "Reconstituição e Diluição · Rotina Clínica" };

export default function ReconstitucaoPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/calculadoras", rotulo: "Calculadoras" }}
        eyebrow="Calculadoras e escores"
        titulo={"Reconstituição e Diluição"}
        texto={"Cálculo de concentração para frasco pó ou ampola líquida"}
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <CalcLayout calc={<ReconstitucaoCalc />} temResultado={false} />
      </main>
    </div>
  );
}
