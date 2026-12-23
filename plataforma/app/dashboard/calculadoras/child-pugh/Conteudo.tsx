import ChildPughCalc from "../ChildPughCalc";
import CalcLayout from "../CalcLayout";

export default function Conteudo() {
  return (
        <CalcLayout calc={<ChildPughCalc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Pugh RN, et al. Transection of the oesophagus for bleeding oesophageal varices.{" "}
              <em>Br J Surg.</em> 1973;60(8):646–649.
            </p>
          </div>
        </CalcLayout>
  );
}
