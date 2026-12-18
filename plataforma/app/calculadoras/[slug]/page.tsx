import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Navbar from "@/app/components/Navbar";
import { CtaBand, SiteFooter, JAKARTA, Seta, BTN_NAVY } from "@/app/_components/site/ui";
import { shareMeta } from "@/lib/seo";
import { prescricoesMeta } from "@/lib/prescricoes-meta";
import { calculadorasPublicas, getCalculadoraPublica, linkTeste } from "@/lib/calculadoras-publicas";
import { CONTEUDO_ABERTO } from "./registro";

const SITE = "https://www.rotinaclinica.com";

export const dynamicParams = false;

export function generateStaticParams() {
  return calculadorasPublicas.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const calc = getCalculadoraPublica(slug);
  if (!calc) return {};
  const titulo = calc.aberta ? `${calc.nome}: calculadora online` : `${calc.nome}: calculadora para o plantão`;
  const descricao = calc.aberta
    ? `${calc.descricao}. Calculadora ${calc.nome} online e gratuita, com interpretação do resultado e referência.`
    : `${calc.descricao}. Calculadora ${calc.nome} do Rotina Clínica, para usar no plantão.`;
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: `${SITE}/calculadoras/${slug}` },
    ...shareMeta(`/calculadoras/${slug}`, `${titulo} | Rotina Clínica`, descricao),
  };
}

const Cadeado = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

/** Prévia ilustrativa (sem dados nem lógica) das calculadoras exclusivas. */
function PreviaTravada({ slug, nome }: { slug: string; nome: string }) {
  return (
    <div className="relative rounded-2xl border border-[#d9e3ec] bg-white overflow-hidden">
      <div aria-hidden="true" className="p-5 space-y-4 blur-[3px] select-none pointer-events-none">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-3 w-32 rounded bg-[#d9e3ec]" />
            <div className="h-11 rounded-xl border border-[#d9e3ec] bg-[#f4f8fb]" />
          </div>
        ))}
        <div className="rounded-xl bg-[#0f2d4a] p-4 space-y-2">
          <div className="h-3 w-24 rounded bg-white/30" />
          <div className="h-7 w-40 rounded bg-[#3db8d4]/70" />
        </div>
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 bg-white/60">
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#0f2d4a] text-white">
          <Cadeado size={20} />
        </span>
        <p className={`${JAKARTA} mt-3 font-extrabold text-[#0f2d4a] text-lg`}>Exclusiva para assinantes</p>
        <p className="mt-1 text-sm text-[#0f2d4a]/75 max-w-xs">Use a calculadora {nome} no plantão, testando grátis por 7 dias.</p>
        <Link href={linkTeste(slug)} className={`${BTN_NAVY} mt-4`}>
          Testar grátis por 7 dias <Seta size={16} />
        </Link>
      </div>
    </div>
  );
}

export default async function CalculadoraPublicaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const calc = getCalculadoraPublica(slug);
  if (!calc) notFound();
  const Conteudo = calc.aberta ? CONTEUDO_ABERTO[slug] : null;
  const totalCondutas = prescricoesMeta.length;
  const exclusivas = calculadorasPublicas.filter((c) => !c.aberta);
  const relacionadas = calculadorasPublicas
    .filter((c) => c.slug !== slug && c.especialidade === calc.especialidade)
    .concat(calculadorasPublicas.filter((c) => c.slug !== slug && c.especialidade !== calc.especialidade))
    .slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        name: `${calc.nome}: calculadora`,
        description: calc.descricao,
        url: `${SITE}/calculadoras/${slug}`,
        inLanguage: "pt-BR",
        isAccessibleForFree: calc.aberta,
        audience: { "@type": "MedicalAudience", audienceType: "Clinician" },
        publisher: { "@type": "Organization", name: "Rotina Clínica", url: SITE },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: SITE },
          { "@type": "ListItem", position: 2, name: "Calculadoras", item: `${SITE}/calculadoras` },
          { "@type": "ListItem", position: 3, name: calc.nome, item: `${SITE}/calculadoras/${slug}` },
        ],
      },
    ],
  };

  return (
    <main data-theme="light" className="min-h-screen bg-white overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />

      <section className="relative bg-[#0b2238] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-10 sm:pt-12 sm:pb-14">
          <nav aria-label="Navegação" className="text-xs sm:text-sm text-[#9ec4de]">
            <Link href="/calculadoras" className="hover:text-white">Calculadoras</Link>
            <span className="mx-2 text-white/30">/</span>
            <span>{calc.especialidade}</span>
          </nav>
          <h1 className={`${JAKARTA} mt-3 font-extrabold text-3xl sm:text-5xl leading-tight`}>{calc.nome}</h1>
          <p className="mt-3 text-[#b8d8ee] text-base sm:text-lg max-w-2xl">{calc.descricao}</p>
          <span className={`mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full ${calc.aberta ? "bg-[#3db8d4]/20 text-[#7fd6ea]" : "bg-amber-400/20 text-amber-300"}`}>
            {calc.aberta ? "Gratuita" : <><Cadeado size={12} /> Para assinantes</>}
          </span>
        </div>
      </section>

      <section className="px-4 sm:px-6 py-8 sm:py-12 bg-[#f4f8fb]">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,32rem)_1fr] gap-8 items-start">
          <div className="min-w-0">
            {Conteudo ? <Conteudo /> : <PreviaTravada slug={slug} nome={calc.nome} />}
          </div>

          <aside className="rounded-[1.75rem] bg-[#0f2d4a] text-white p-6 sm:p-7 lg:sticky lg:top-24">
            <p className="text-[#3db8d4] text-xs font-bold uppercase tracking-widest">Rotina Clínica</p>
            <p className={`${JAKARTA} mt-3 text-xl sm:text-2xl font-extrabold leading-snug`}>
              Do escore à conduta, no mesmo lugar.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-[#cfe8f7]">
              <li>→ {totalCondutas} condutas com doses e diluições</li>
              <li>→ {calculadorasPublicas.length} calculadoras, incluindo {exclusivas.length} exclusivas de plantão</li>
              <li>→ Modelos de evolução, casos clínicos e aulas</li>
            </ul>
            <Link href={linkTeste(slug)} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#3db8d4] px-5 py-3 font-bold text-[#0f2d4a] hover:bg-white transition-colors">
              Testar grátis por 7 dias <Seta size={16} />
            </Link>
            <Link href={`/dashboard/calculadoras/${slug}`} className="mt-3 block text-center text-sm text-[#9ec4de] hover:text-white">
              Já assina? Abrir no painel
            </Link>
          </aside>
        </div>
      </section>

      <section className="px-4 sm:px-6 py-12 sm:py-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className={`${JAKARTA} text-xl sm:text-2xl font-extrabold text-[#0f2d4a]`}>Outras calculadoras</h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {relacionadas.map((c) => (
              <Link key={c.slug} href={`/calculadoras/${c.slug}`} className="group rounded-2xl border border-[#d9e3ec] p-4 hover:border-[#3db8d4] transition-colors">
                <p className="flex items-center gap-2 font-bold text-[#0f2d4a] group-hover:text-[#1a6aad]">
                  {c.nome}
                  {!c.aberta && <span className="text-amber-600"><Cadeado size={13} /></span>}
                </p>
                <p className="mt-1 text-sm text-[#0f2d4a]/70 leading-snug">{c.descricao}</p>
              </Link>
            ))}
          </div>
          <Link href="/calculadoras" className="mt-6 inline-flex items-center gap-1.5 font-bold text-[#1a6aad] hover:text-[#0f2d4a]">
            Ver todas as calculadoras <Seta size={16} />
          </Link>
        </div>
      </section>

      <CtaBand
        flushTop
        title={<>Teste o Rotina Clínica por 7 dias</>}
        subtitle={`Condutas, calculadoras e evoluções prontas para o plantão, a UBS e a emergência. Sem compromisso.`}
      >
        <Link href={linkTeste(slug)} className={BTN_NAVY}>
          Começar teste grátis <Seta size={16} />
        </Link>
      </CtaBand>

      <SiteFooter />
    </main>
  );
}
