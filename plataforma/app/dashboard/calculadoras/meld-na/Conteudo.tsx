import MeldNaCalc from "../MeldNaCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<MeldNaCalc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referências:</span> Kim WR, et al. Hyponatremia and mortality among patients on the liver-transplant waiting list.{" "}
              <em>N Engl J Med.</em> 2008;359(10):1018–1026. Biggins SW, et al.{" "}
              <em>Gastroenterology.</em> 2006;130(6):1652–1660.
            </p>
          </div>
        </CalcLayout>
  );
}
