import CasosContent from "./CasosContent";
import { CursosHero } from "@/app/components/plataforma/ui";

export const metadata = { title: "Casos Clínicos · Rotina Clínica" };

export default function CasosPage() {
  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard", rotulo: "Início" }}
        eyebrow="Para estudar"
        titulo="Casos"
        destaque="clínicos."
        texto="Um novo caso toda semana com raciocínio diagnóstico e conduta."
      />
      <CasosContent />
    </div>
  );
}
