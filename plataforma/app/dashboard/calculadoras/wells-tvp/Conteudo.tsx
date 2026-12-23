import WellsTvpCalc from "../WellsTvpCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<WellsTvpCalc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Wells PS, et al. Evaluation of D-dimer in the diagnosis of suspected deep-vein thrombosis.{" "}
              <em>N Engl J Med.</em> 2003;349(13):1227–35.
            </p>
          </div>
        </CalcLayout>
  );
}
