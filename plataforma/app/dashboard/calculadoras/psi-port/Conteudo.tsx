import PsiPortCalc from "../PsiPortCalc";
import CalcLayout from "../CalcLayout";
import CalcDisclaimer from "../CalcDisclaimer";

export default function Conteudo() {
  return (
        <CalcLayout calc={<PsiPortCalc />}>
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Fine MJ, et al. A prediction rule to identify low-risk patients with community-acquired pneumonia.{" "}
              <em>N Engl J Med.</em> 1997;336(4):243–250.
            </p>
          </div>
          <CalcDisclaimer />
        </CalcLayout>
  );
}
