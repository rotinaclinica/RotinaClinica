import { CursosHero } from "@/app/components/plataforma/ui";
import CalcLayout from "../CalcLayout";
import IsrCalc from "../IsrCalc";

export const metadata = { title: "ISR · Rotina Clínica" };

export default function IsrPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/calculadoras", rotulo: "Calculadoras" }}
        eyebrow="Calculadoras e escores"
        titulo={"ISR — Intubação em Sequência Rápida"}
        texto={"Doses de analgesia, sedação e bloqueio neuromuscular pelo peso"}
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <CalcLayout calc={<IsrCalc />} temResultado={false} />
      </main>
    </div>
  );
}
