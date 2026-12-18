import Link from "next/link";
import Conteudo from "./Conteudo";

export const metadata = { title: "QTc · Rotina Clínica" };

export default function QtcPage() {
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
          QTc — Intervalo QT Corrigido
        </h1>
        <p className="text-[#b8d8ee] text-sm">
          Correção do intervalo QT pela frequência cardíaca pela Fórmula de Bazett
        </p>
      </header>

      <main className="flex-1 p-6 sm:p-8">
        <Conteudo />
      </main>
    </div>
  );
}
