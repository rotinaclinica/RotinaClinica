import Curb65Calc from "../Curb65Calc";
import CalcLayout from "../CalcLayout";
import CalcDisclaimer from "../CalcDisclaimer";

export default function Conteudo() {
  return (
        <CalcLayout calc={<Curb65Calc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Lim WS, et al. Defining community acquired pneumonia severity on presentation to hospital: an international derivation and validation study.{" "}
              <em>Thorax.</em> 2003;58(5):377–382.
            </p>
          </div>
          <CalcDisclaimer />
        </CalcLayout>
  );
}
