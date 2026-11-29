import Link from "next/link";
import BradenCalc from "../BradenCalc";

export const metadata = { title: "Escala de Braden · Rotina Clínica" };

export default function BradenPage() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="relative rc-dark-glow text-white px-6 sm:px-8 py-6">
        <Link href="/dashboard/calculadoras" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Calculadoras
        </Link>
        <h1 className="text-xl sm:text-2xl sm:text-3xl font-extrabold text-white mb-1">
          Escala de Braden
        </h1>
        <p className="text-[#b8d8ee] text-sm">
          Estratificação de risco de lesão por pressão em adultos
        </p>
      </header>

      <main className="flex-1 p-6 sm:p-8">
        <div className="max-w-lg space-y-4">
          <BradenCalc />
          <div className="px-1 space-y-2">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referências:</span> (1) Braden BJ, Bergstrom N. Risk assessment and risk-based programs of prevention in various settings. <em>Ostomy Wound Manage.</em> 1996;42:6S. (2) Calculator: Pressure ulcer risk stratification (Braden score) in adults. <em>UpToDate.</em> 2024.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
