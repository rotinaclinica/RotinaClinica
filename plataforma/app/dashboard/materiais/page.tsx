import Link from "next/link";
import { auth } from "@/lib/auth";
import MateriaisTabs from "./MateriaisTabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Materiais, Ebooks e Aulas · Rotina Clínica" };

export default async function MateriaisPage() {
  const session = await auth();
  const email = session?.user?.email ?? "";

  return (
    <div className="flex-1 flex flex-col">
      <header className="relative rc-dark-glow text-white px-6 sm:px-8 py-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Início
        </Link>
        <h1 className="text-xl sm:text-2xl sm:text-3xl font-extrabold text-white mb-1">
          Materiais, Ebooks e <span className="text-[#3db8d4]">Aulas</span>
        </h1>
        <p className="text-[#b8d8ee] text-sm">
          PDFs exclusivos para assinantes — baixe e consulte offline.
        </p>
      </header>

      <main className="flex-1 p-6 sm:p-8">
        <MateriaisTabs email={email} />
      </main>
    </div>
  );
}
