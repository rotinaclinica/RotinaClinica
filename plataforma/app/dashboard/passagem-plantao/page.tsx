import Link from "next/link";
import { requireSubscription } from "@/lib/require-subscription";
import PassagemClient from "./PassagemClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Passagem de plantão · Rotina Clínica" };

export default async function PassagemPlantaoPage() {
  await requireSubscription();

  return (
    <div className="flex-1 flex flex-col">
      <header className="relative rc-dark-glow text-white px-4 sm:px-8 py-6">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Início
        </Link>
        <h1 className="text-xl sm:text-3xl font-extrabold text-white">
          Passagem de <span className="text-[#3db8d4]">plantão</span>
        </h1>
        <p className="text-[#b8d8ee] text-sm mt-0.5">
          Organize os pacientes, gere o PDF e envie pelo WhatsApp.
        </p>
      </header>

      <main className="flex-1 px-4 py-5 sm:p-8 w-full max-w-3xl">
        <PassagemClient />
      </main>
    </div>
  );
}
