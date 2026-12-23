import SofaCalc from "../SofaCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<SofaCalc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Vincent JL, et al. The SOFA (Sepsis-related Organ Failure Assessment) score to describe organ dysfunction/failure.{" "}
              <em>Intensive Care Med.</em> 1996;22(7):707–710.
            </p>
          </div>
        </CalcLayout>
  );
}
