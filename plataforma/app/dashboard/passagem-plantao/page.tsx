import { CursosHero } from "@/app/components/plataforma/ui";
import { requireSubscription } from "@/lib/require-subscription";
import PassagemClient from "./PassagemClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Passagem de plantão · Rotina Clínica" };

export default async function PassagemPlantaoPage() {
  await requireSubscription();

  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard", rotulo: "Início" }}
        eyebrow="No plantão"
        titulo="Passagem de"
        destaque="plantão."
        texto="Organize os pacientes, gere o PDF e envie pelo WhatsApp."
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8 w-full max-w-6xl">
        <PassagemClient />
      </main>
    </div>
  );
}
