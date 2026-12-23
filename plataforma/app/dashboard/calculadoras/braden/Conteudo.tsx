import BradenCalc from "../BradenCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<BradenCalc />}>
          <div className="px-1 space-y-2">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referências:</span> (1) Braden BJ, Bergstrom N. Risk assessment and risk-based programs of prevention in various settings. <em>Ostomy Wound Manage.</em> 1996;42:6S. (2) Calculator: Pressure ulcer risk stratification (Braden score) in adults. <em>UpToDate.</em> 2024.
            </p>
          </div>
        </CalcLayout>
  );
}
