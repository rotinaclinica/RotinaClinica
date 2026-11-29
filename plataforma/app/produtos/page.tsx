import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Reveal from "@/app/_components/home/Reveal";
import { PageHero, Marquee, SectionHeading, SiteFooter, DISPLAY, JAKARTA, Seta, BTN_PRIMARY } from "@/app/_components/site/ui";
import { prescricoesMeta } from "@/lib/prescricoes-meta";
import { shareMeta } from "@/lib/seo";

export const metadata = {
  title: "Ebooks e Cursos",
  description:
    "Ebooks e cursos práticos para o plantão: Manual de Prescrições da UBS à emergência, Guia de Intubação e Ventilação Mecânica e o curso Destravando o Plantão.",
  ...shareMeta(
    "/produtos",
    "Ebooks e cursos do Rotina Clínica",
    "Manual de Prescrições da UBS à emergência, Guia de Intubação e Ventilação Mecânica e o curso Destravando o Plantão."
  ),
};

const PAID_PRODUCTS = [
  {
    title: "Manual de Prescrições",
    description: `Nunca mais trave na hora de prescrever! Consulte mais de ${prescricoesMeta.length} modelos de prescrições prontas em segundos - da UBS à emergência.`,
    image: "/images/ebook-manual.png",
    tag: "E-book",
    price: "R$ 97",
    href: "/checkout/ebook/manual-prescricoes",
    hotmart: "https://pay.hotmart.com/X103386000T?off=93hk0q5o&checkoutMode=10",
  },
  {
    title: "Sedação, IOT e VM",
    description: "Prepare-se para ACABAR com o medo da intubação orotraqueal e adquirir SEGURANÇA e EFETIVIDADE!",
    image: "/images/ebook-iot.png",
    tag: "E-book",
    price: "R$ 47",
    href: "/checkout/ebook/sedacao-iot-vm",
    hotmart: "https://pay.hotmart.com/F93057611I?off=fpgutvut&checkoutMode=10",
  },
  {
    title: "Destravando o Plantão",
    description: "Domine as 10 principais queixas do paciente adulto no PS. A faculdade te ensinou a teoria, mas a realidade do plantão exige decisões rápidas, raciocínio clínico e condutas efetivas. Foi exatamente para encurtar essa distância entre a teoria e a prática que nasceu o Destravando o Plantão.",
    image: "/images/curso-plantao.png",
    tag: "Curso Online",
    price: "R$ 397",
    href: "/checkout/curso/destravando-o-plantao",
    hotmart: "https://pay.hotmart.com/T106092708E?checkoutMode=10",
  },
];

const FREE_EBOOKS_LIST = [
  {
    title: "O Racional da Prescrição Médica",
    description: "Entenda a lógica por trás de cada prescrição médica.",
  },
  {
    title: "Manual de Prescrições (Amostra)",
    description: "Mais de 224 prescrições prontas, da UBS à emergência.",
  },
  {
    title: "Abordagem da HAS e DM2 na Atenção Primária",
    description: "Condutas para as doenças mais prevalentes na UBS.",
  },
];

export default function ProdutosPage() {
  return (
    <main data-theme="light" className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />

      <PageHero
        pill="Ebooks e cursos"
        title="Materiais para"
        highlight="ir além"
        subtitle="Materiais desenvolvidos para médicos e estudantes que querem ir além."
      />

      {/* Gratuitos — destaque no topo */}
      <section className="px-4 sm:px-6 py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <SectionHeading eyebrow="Sem custo" title="Comece por aqui" highlight="grátis" />
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.25rem] bg-[#0f2d4a] text-white">
              <div aria-hidden="true" className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[#3db8d4]/25 blur-3xl" />
              <div className="relative flex flex-col md:flex-row">
                <div className="md:w-2/5 flex items-center justify-center p-6 md:p-10">
                  <img src="/images/ebooks-gratuitos-bundle.png" alt="3 ebooks gratuitos do Rotina Clínica" className="w-full max-w-xs md:max-w-none object-contain rounded-[1.5rem] drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)] rc-float" style={{ ["--rc-rot" as string]: "-2deg" }} />
                </div>
                <div className="md:w-3/5 p-6 sm:p-10 flex flex-col justify-center">
                  <span className="text-xs font-bold text-[#3db8d4] uppercase tracking-widest mb-3">Download gratuito</span>
                  <h3 className={`${DISPLAY} text-2xl sm:text-4xl mb-4`}>
                    Faça o download gratuito de materiais que irão impactar grandemente na sua prática clínica
                  </h3>
                  <p className="text-sm text-[#b8d8ee] mb-6">Preencha um único cadastro e baixe os 3 ebooks de uma vez.</p>
                  <ul className="space-y-3 mb-8">
                    {FREE_EBOOKS_LIST.map((e, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className={`shrink-0 w-7 h-7 rounded-full bg-[#3db8d4] text-[#0f2d4a] text-sm font-extrabold flex items-center justify-center ${JAKARTA}`}>{i + 1}</span>
                        <div className="pt-0.5">
                          <span className="text-sm sm:text-base font-bold text-white">{e.title}</span>
                          <span className="text-xs sm:text-sm text-[#9ec4de] ml-1">— {e.description}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Link href="/download/ebooks-gratuitos" className={`${BTN_PRIMARY} self-start`}>
                    Baixar os 3 ebooks gratuitamente
                    <span className="transition-transform group-hover:translate-x-1"><Seta /></span>
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Marquee items={["Manual de Prescrições", "Sedação, IOT e VM", "Destravando o Plantão", "Ebooks gratuitos"]} />

      {/* O que produzimos */}
      <section className="px-4 sm:px-6 py-16 sm:py-24 bg-[#eef6fb]">
        <div className="max-w-6xl mx-auto">
          <SectionHeading eyebrow="Ebooks e cursos" title="O que" highlight="produzimos" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PAID_PRODUCTS.map((p, i) => (
              <Reveal key={p.title} delay={i * 90}>
                <div className="group h-full bg-white rounded-[2rem] overflow-hidden flex flex-col transition-transform duration-300 hover:-translate-y-1.5 shadow-[0_20px_50px_-30px_rgba(15,45,74,0.45)]">
                  <div className={`relative flex items-center justify-center h-64 overflow-hidden ${["bg-[#0f2d4a]", "bg-[#3db8d4]", "bg-[#1a6aad]"][i % 3]}`}>
                    <img src={p.image} alt={p.title} className="h-full w-full object-contain p-6 group-hover:scale-105 transition-transform duration-500 drop-shadow-[0_20px_30px_rgba(0,0,0,0.35)]" />
                    <span className="absolute top-4 left-4 bg-white text-[#0f2d4a] text-xs font-extrabold px-3 py-1 rounded-full">{p.tag}</span>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-extrabold text-[#0f2d4a] text-xl mb-2">{p.title}</h3>
                    <p className="text-[#334e68] text-sm flex-1 mb-5 leading-relaxed">{p.description}</p>
                    <span className={`${JAKARTA} text-3xl font-extrabold text-[#0f2d4a] mb-4`}>{p.price}</span>
                    <div className="flex flex-col gap-2">
                      <Link href={p.href} className="w-full text-center bg-[#0f2d4a] hover:bg-[#1a4a6e] text-white font-bold text-sm py-3 rounded-full transition-colors">
                        Comprar →
                      </Link>
                      <a href={p.hotmart} target="_blank" rel="noopener noreferrer" className="w-full text-center text-xs text-[#6a8fa5] hover:text-[#0f2d4a] transition-colors underline underline-offset-2">
                        Ou comprar via Hotmart
                      </a>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
