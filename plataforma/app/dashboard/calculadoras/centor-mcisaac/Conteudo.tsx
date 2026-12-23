import CentorMcIsaacCalc from "../CentorMcIsaacCalc";
import CalcLayout from "../CalcLayout";
import CalcDisclaimer from "../CalcDisclaimer";

export default function Conteudo() {
  return (
        <CalcLayout calc={<CentorMcIsaacCalc />}>
          {/* Racional */}
          <div className="bg-white dark:bg-[#172741] rounded-2xl border border-[#d9e3ec] dark:border-white/12 p-5">
            <p className="text-sm text-zinc-700 dark:text-[#c8dce8] leading-relaxed">
              <span className="font-bold text-[#0f2d4a] dark:text-[#e8edf5]">Racional:</span>{" "}
              quanto <span className="font-bold">maior</span> for a pontuação,{" "}
              <span className="font-bold">maior</span> a probabilidade de a etiologia ser bacteriana (Streptococcus do grupo A).
            </p>
          </div>

          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> McIsaac WJ, et al. A clinical score to reduce unnecessary antibiotic use in patients with sore throat.{" "}
              <em>CMAJ.</em> 1998;158(1):75–83.
            </p>
          </div>

          <CalcDisclaimer />
        </CalcLayout>
  );
}
