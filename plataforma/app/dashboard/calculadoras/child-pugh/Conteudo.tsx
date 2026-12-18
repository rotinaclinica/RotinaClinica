import ChildPughCalc from "../ChildPughCalc";

export default function Conteudo() {
  return (
        <div className="max-w-lg space-y-4">
          <ChildPughCalc />
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Pugh RN, et al. Transection of the oesophagus for bleeding oesophageal varices.{" "}
              <em>Br J Surg.</em> 1973;60(8):646–649.
            </p>
          </div>
        </div>
  );
}
