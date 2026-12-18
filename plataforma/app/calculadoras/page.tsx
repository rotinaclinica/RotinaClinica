import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import { PageHero, CtaBand, SiteFooter, JAKARTA, Seta, BTN_NAVY } from "@/app/_components/site/ui";
import { shareMeta } from "@/lib/seo";
import { calculadorasPublicas, GRUPOS_CALCULADORAS, linkTeste } from "@/lib/calculadoras-publicas";

const SITE = "https://www.rotinaclinica.com";
const abertas = calculadorasPublicas.filter((c) => c.aberta).length;

export const metadata = {
  title: "Calculadoras médicas online",
  description: `${calculadorasPublicas.length} calculadoras médicas para o plantão: CURB-65, Glasgow, Wells, CHA₂DS₂-VA, CKD-EPI, SOFA e mais. ${abertas} gratuitas, com interpretação e referência.`,
  alternates: { canonical: `${SITE}/calculadoras` },
  ...shareMeta(
    "/calculadoras",
    "Calculadoras médicas online | Rotina Clínica",
    "CURB-65, Glasgow, Wells, CHA₂DS₂-VA, CKD-EPI, SOFA e mais, com interpretação e referência."
  ),
};

const Cadeado = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

export default function CalculadorasPublicasPage() {
  const grupos = GRUPOS_CALCULADORAS.map((g) => ({
    ...g,
    itens: calculadorasPublicas.filter((c) => g.especialidades.includes(c.especialidade)),
  })).filter((g) => g.itens.length > 0);
  const agrupadas = new Set(grupos.flatMap((g) => g.itens.map((c) => c.slug)));
  const outras = calculadorasPublicas.filter((c) => !agrupadas.has(c.slug));
  if (outras.length) grupos.push({ titulo: "Outras", especialidades: [], itens: outras });

  return (
    <main data-theme="light" className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />

      <PageHero
        compact
        pill="Calculadoras"
        title="Calculadoras médicas"
        highlight="para o plantão"
        subtitle={`${calculadorasPublicas.length} calculadoras com interpretação do resultado e referência. ${abertas} são gratuitas; as de doses e infusões ficam com os assinantes.`}
      />

      <section className="px-4 sm:px-6 py-10 sm:py-14 bg-[#f4f8fb]">
        <div className="max-w-6xl mx-auto space-y-10">
          {grupos.map((g) => (
            <div key={g.titulo}>
              <h2 className={`${JAKARTA} text-lg sm:text-xl font-extrabold text-[#0f2d4a]`}>{g.titulo}</h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {g.itens.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/calculadoras/${c.slug}`}
                    className="group rounded-2xl bg-white border border-[#d9e3ec] p-4 sm:p-5 hover:border-[#3db8d4] hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-bold text-[#0f2d4a] group-hover:text-[#1a6aad]">{c.nome}</p>
                      {c.aberta ? (
                        <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#1a6aad] bg-[#3db8d4]/15 px-2 py-1 rounded-full">Grátis</span>
                      ) : (
                        <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-1 rounded-full">
                          <Cadeado /> Assinantes
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-[#0f2d4a]/70 leading-snug">{c.descricao}</p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <CtaBand
        title={<>Todas as calculadoras e as condutas</>}
        subtitle="Teste o Rotina Clínica grátis por 7 dias: calculadoras de infusão, condutas com doses e diluições e modelos de evolução."
      >
        <Link href={linkTeste("indice")} className={BTN_NAVY}>
          Começar teste grátis <Seta size={16} />
        </Link>
      </CtaBand>

      <SiteFooter />
    </main>
  );
}
