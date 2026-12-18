export const dynamic = "force-dynamic";

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import CancelarFluxo from "./CancelarFluxo";
import { MOTIVOS, opcoesDeRetencao, formatarData } from "@/lib/retencao";

export const metadata = { title: "Cancelar assinatura · Rotina Clínica" };

const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default async function CancelarPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const op = await opcoesDeRetencao(session.user.id);
  if (!op) redirect("/dashboard/perfil");

  return (
    <div className="flex-1 flex flex-col">
      <header className="relative rc-dark-glow text-white px-6 sm:px-8 py-6">
        <Link href="/dashboard/perfil" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors">
          ← Meu perfil
        </Link>
        <h1 className="text-xl sm:text-3xl font-extrabold text-white">Cancelar assinatura</h1>
        <p className="text-[#b8d8ee] text-sm mt-0.5">Leva menos de 1 minuto.</p>
      </header>
      <main className="flex-1 p-6 sm:p-8 max-w-2xl">
        {op.pausadaAte && (
          <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700/40 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
            Sua assinatura está pausada e volta em {formatarData(op.pausadaAte)}. Se cancelar, ela não volta.
          </p>
        )}
        <CancelarFluxo
          motivos={MOTIVOS.map((m) => ({ id: m.id, label: m.label, oferta: m.oferta }))}
          ofertas={op.ofertas}
          acessoAte={formatarData(op.periodoAte)}
          precoMensal={brl(op.precoCents)}
          precoDesconto={brl(op.descontoCents)}
        />
      </main>
    </div>
  );
}
