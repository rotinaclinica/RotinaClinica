import { CursosHero } from "@/app/components/plataforma/ui";
import CalcLayout from "../CalcLayout";
import DobutaminaCalc from "../DobutaminaCalc";

export const metadata = { title: "Dobutamina · Rotina Clínica" };

export default function DobutaminaPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/calculadoras", rotulo: "Calculadoras" }}
        eyebrow="Calculadoras e escores"
        titulo={"Dobutamina — Dose BIC"}
        texto={"Dose em mcg/kg/min a partir da vazão e do peso"}
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <CalcLayout calc={<DobutaminaCalc />} />
      </main>
    </div>
  );
}
