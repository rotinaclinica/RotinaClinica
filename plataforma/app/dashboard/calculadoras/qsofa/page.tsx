import Link from "next/link";
import QsofaCalc from "../QsofaCalc";

export const metadata = { title: "qSOFA · Rotina Clínica" };

export default function QsofaPage() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="relative rc-dark-glow text-white px-6 sm:px-8 py-6">
        <Link href="/dashboard/calculadoras" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Calculadoras
        </Link>
        <h1 className="text-xl sm:text-2xl sm:text-3xl font-extrabold text-white mb-1">qSOFA</h1>
        <p className="text-[#b8d8ee] text-sm">Triagem rápida de sepse à beira-leito</p>
      </header>

      <main className="flex-1 p-6 sm:p-8">
        <div className="max-w-lg space-y-4">
          <QsofaCalc />
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Singer M, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3).{" "}
              <em>JAMA.</em> 2016;315(8):801–810.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
