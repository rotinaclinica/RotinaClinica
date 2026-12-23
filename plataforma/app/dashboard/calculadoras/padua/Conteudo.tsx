import PaduaCalc from "../PaduaCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<PaduaCalc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Barbar S, et al. A risk assessment model for the identification of hospitalized medical patients at risk for venous thromboembolism.{" "}
              <em>J Thromb Haemost.</em> 2010;8(11):2450–2457.
            </p>
          </div>
        </CalcLayout>
  );
}
