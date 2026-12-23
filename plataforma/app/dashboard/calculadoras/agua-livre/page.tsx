import { CursosHero } from "@/app/components/plataforma/ui";
import CalcLayout from "../CalcLayout";
import AguaLivreCalc from "../AguaLivreCalc";

export const metadata = { title: "Déficit de Água Livre · Rotina Clínica" };

export default function AguaLivrePage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/calculadoras", rotulo: "Calculadoras" }}
        eyebrow="Calculadoras e escores"
        titulo={"Déficit de Água Livre"}
        texto={"Hipernatremia — cálculo do volume de reposição hídrica"}
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <CalcLayout calc={<AguaLivreCalc />}>
          <div className="px-1 space-y-2">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Fórmula:</span> Déficit de água livre (L) = Fração da água corporal total × Peso (kg) × (Sódio atual / Sódio desejado − 1). A fração da água corporal total varia conforme sexo e faixa etária: homem adulto 60%, mulher adulta 50%, homem idoso 50%, mulher idosa 45%, criança 60%.
            </p>
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Adrogue HJ, Madias NE. Hypernatremia.{" "}
              <em>N Engl J Med.</em> 2000;342(20):1493–1499.
            </p>
          </div>
        </CalcLayout>
      </main>
    </div>
  );
}
