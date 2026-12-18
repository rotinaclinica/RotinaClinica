import QsofaCalc from "../QsofaCalc";

export default function Conteudo() {
  return (
        <div className="max-w-lg space-y-4">
          <QsofaCalc />
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Singer M, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3).{" "}
              <em>JAMA.</em> 2016;315(8):801–810.
            </p>
          </div>
        </div>
  );
}
