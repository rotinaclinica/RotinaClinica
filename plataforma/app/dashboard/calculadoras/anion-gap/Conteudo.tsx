import AnionGapCalc from "../AnionGapCalc";

export default function Conteudo() {
  return (
        <div className="max-w-lg space-y-4">
          <AnionGapCalc />
          <div className="px-1 space-y-2">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Fórmulas:</span> AG = Na⁺ − (Cl⁻ + HCO₃⁻) &nbsp;·&nbsp; AG corrigido = AG + 2,5 × (4,5 − albumina g/dL)
            </p>
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Serum anion gap in conditions other than metabolic acidosis. <em>UpToDate.</em> 2024.
            </p>
          </div>
        </div>
  );
}
