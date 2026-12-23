import CkdEpiCalc from "../CkdEpiCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<CkdEpiCalc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Inker LA, et al. New Creatinine- and Cystatin C–Based Equations to Estimate GFR without Race.{" "}
              <em>N Engl J Med.</em> 2021;385(19):1737–1749.
            </p>
          </div>
        </CalcLayout>
  );
}
