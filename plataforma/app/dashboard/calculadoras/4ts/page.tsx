import { CursosHero } from "@/app/components/plataforma/ui";
import CalcLayout from "../CalcLayout";
import QuatroTsCalc from "../QuatroTsCalc";

export const metadata = { title: "4Ts Score — TIH · Rotina Clínica" };

export default function QuatroTsPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard/calculadoras", rotulo: "Calculadoras" }}
        eyebrow="Calculadoras e escores"
        titulo={"Score 4Ts"}
        texto={"Probabilidade de Trombocitopenia Induzida por Heparina (TIH)"}
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <CalcLayout calc={<QuatroTsCalc />}>
          <div className="rounded-xl border border-amber-200 dark:border-amber-700/40 bg-amber-50 dark:bg-amber-900/10 px-4 py-3 text-xs text-[#0f2d4a] dark:text-[#c4d4df] leading-relaxed">
            <span className="font-semibold">Instrução:</span> Para calcular a queda percentual de plaquetas, use o valor mais alto imediatamente antes da queda relacionada à heparina. Considere o dia 0 como o primeiro dia de exposição — a queda começa a ser contada a partir do dia seguinte.
          </div>

          

          <div className="px-1 space-y-2">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Interpretação:</span> ≤3 pts = baixa probabilidade (risco &lt;1%); 4–5 pts = probabilidade intermediária (risco ~10%); 6–8 pts = alta probabilidade (risco ~50%).
            </p>
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Lo GK, et al. J Thromb Haemost. 2006;4(4):759–765. Warkentin TE. Clinical presentation and diagnosis of heparin-induced thrombocytopenia. <em>UpToDate.</em> 2024. Diretrizes ASH 2018.
            </p>
          </div>
        </CalcLayout>
      </main>
    </div>
  );
}
