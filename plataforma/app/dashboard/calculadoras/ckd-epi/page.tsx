import Link from "next/link";
import CkdEpiCalc from "../CkdEpiCalc";

export const metadata = { title: "CKD-EPI 2021 · Rotina Clínica" };

export default function CkdEpiPage() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="relative rc-dark-glow text-white px-6 sm:px-8 py-6">
        <Link href="/dashboard/calculadoras" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Calculadoras
        </Link>
        <h1 className="text-xl sm:text-2xl sm:text-3xl font-extrabold text-white mb-1">CKD-EPI 2021</h1>
        <p className="text-[#b8d8ee] text-sm">Taxa de Filtração Glomerular estimada (TFGe)</p>
      </header>

      <main className="flex-1 p-6 sm:p-8">
        <div className="max-w-lg space-y-4">
          <CkdEpiCalc />
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Inker LA, et al. New Creatinine- and Cystatin C–Based Equations to Estimate GFR without Race.{" "}
              <em>N Engl J Med.</em> 2021;385(19):1737–1749.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
