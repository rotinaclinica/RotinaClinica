import Link from "next/link";
import WellsTvpCalc from "../WellsTvpCalc";

export const metadata = { title: "Wells TVP · Rotina Clínica" };

export default function WellsTvpPage() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="relative rc-dark-glow text-white px-6 sm:px-8 py-6">
        <Link href="/dashboard/calculadoras" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Calculadoras
        </Link>
        <h1 className="text-xl sm:text-2xl sm:text-3xl font-extrabold text-white mb-1">Wells para TVP</h1>
        <p className="text-[#b8d8ee] text-sm">Probabilidade pré-teste de trombose venosa profunda</p>
      </header>

      <main className="flex-1 p-6 sm:p-8">
        <div className="max-w-lg space-y-4">
          <WellsTvpCalc />
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Wells PS, et al. Evaluation of D-dimer in the diagnosis of suspected deep-vein thrombosis.{" "}
              <em>N Engl J Med.</em> 2003;349(13):1227–35.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
