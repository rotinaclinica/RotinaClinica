import ImcCalc from "../ImcCalc";

export default function Conteudo() {
  return (
        <div className="max-w-lg space-y-4">
          <ImcCalc />
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> American Society for Metabolic and Bariatric Surgery (ASMBS). BMI Classification and Obesity Categories.
            </p>
          </div>
        </div>
  );
}
