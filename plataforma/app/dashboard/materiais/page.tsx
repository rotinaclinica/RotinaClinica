import { CursosHero } from "@/app/components/plataforma/ui";
import { auth } from "@/lib/auth";
import MateriaisTabs from "./MateriaisTabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Materiais, Ebooks e Aulas · Rotina Clínica" };

export default async function MateriaisPage() {
  const session = await auth();
  const email = session?.user?.email ?? "";

  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard", rotulo: "Início" }}
        eyebrow="Para estudar"
        titulo="Materiais e"
        destaque="ebooks."
        texto="PDFs exclusivos para assinantes. Baixe e consulte offline, no plantão ou no estudo."
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <div className="max-w-6xl">
          <MateriaisTabs email={email} />
        </div>
      </main>
    </div>
  );
}
