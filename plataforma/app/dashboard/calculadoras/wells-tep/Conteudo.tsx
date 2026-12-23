import WellsTepCalc from "../WellsTepCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<WellsTepCalc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Wells PS, et al. Excluding pulmonary embolism at the bedside without diagnostic imaging.{" "}
              <em>Ann Intern Med.</em> 2001;135(2):98–107.
            </p>
          </div>
        </CalcLayout>
  );
}
