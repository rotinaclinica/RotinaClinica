export const dynamic = "force-dynamic";
export const metadata = { title: "CID-10 · Rotina Clínica" };

import { CursosHero } from "@/app/components/plataforma/ui";
import CidSearch from "./CidSearch";

export default function CidPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard", rotulo: "Início" }}
        eyebrow="No plantão"
        titulo="CID-"
        destaque="10"
        junto
        texto="Busque por código ou nome da doença/condição."
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8 max-w-4xl w-full">
        <CidSearch />
      </main>
    </div>
  );
}
