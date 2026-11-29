import Link from "next/link";
import Curb65Calc from "../Curb65Calc";
import CalcDisclaimer from "../CalcDisclaimer";

export const metadata = { title: "CURB-65 · Rotina Clínica" };

export default function Curb65Page() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="relative rc-dark-glow text-white px-6 sm:px-8 py-6">
        <Link href="/dashboard/calculadoras" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Calculadoras
        </Link>
        <h1 className="text-xl sm:text-2xl sm:text-3xl font-extrabold text-white mb-1">CURB-65</h1>
        <p className="text-[#b8d8ee] text-sm">Gravidade da pneumonia adquirida na comunidade</p>
      </header>

      <main className="flex-1 p-6 sm:p-8">
        <div className="max-w-lg space-y-4">
          <Curb65Calc />
          <div className="px-1">
            <p className="text-[11px] text-[#0f2d4a] dark:text-[#3a5a70] leading-relaxed">
              <span className="font-semibold">Referência:</span> Lim WS, et al. Defining community acquired pneumonia severity on presentation to hospital: an international derivation and validation study.{" "}
              <em>Thorax.</em> 2003;58(5):377–382.
            </p>
          </div>
          <CalcDisclaimer />
        </div>
      </main>
    </div>
  );
}
