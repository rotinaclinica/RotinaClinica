import QtcCalc from "../QtcCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<QtcCalc />}>
          <div className="px-1 space-y-2">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Fórmula de Bazett:</span> QTc = QT (ms) ÷ √RR (s), onde RR (s) = 60 ÷ FC (bpm).
            </p>
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Atenção:</span> A fórmula de Bazett tende a supercorrigir em FC elevadas e subcorrigir em FC baixas.
            </p>
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referências:</span> (1) Bazett HC. An analysis of the time-relations of electrocardiograms. <em>Heart.</em> 1920;7:353–370. (2) ECG tutorial: Basic principles of electrocardiography analysis. <em>UpToDate.</em> 2024.
            </p>
          </div>
        </CalcLayout>
  );
}
