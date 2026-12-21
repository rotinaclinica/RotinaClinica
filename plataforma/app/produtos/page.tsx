import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import { SiteFooter } from "@/app/_components/site/ui";
import { prescricoesMeta } from "@/lib/prescricoes-meta";
import { BONUS_ANUAL_TOTAL } from "@/lib/bonus-anual";
import { shareMeta } from "@/lib/seo";
import "@/app/_components/site27/rc27.css";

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
    description: `Nunca mais trave na hora de prescrever! Consulte mais de ${prescricoesMeta.length} modelos de prescrições prontas em segundos, da UBS à emergência.`,
    image: "/images/ebook-manual-capa.png",
    tag: "Ebook",
    price: "R$ 97",
    bg: "#0f2d4a",
    href: "/checkout/ebook/manual-prescricoes",
    hotmart: "https://pay.hotmart.com/X103386000T?off=93hk0q5o&checkoutMode=10",
  },
  {
    title: "Sedação, IOT e VM",
    description: "Prepare-se para acabar com o medo da intubação orotraqueal e adquirir segurança e efetividade!",
    image: "/images/ebook-iot.png",
    tag: "Ebook",
    price: "R$ 47",
    bg: "#020d1f", // mesma cor do fundo da capa, para não aparecer recorte
    solida: true,
    href: "/checkout/ebook/sedacao-iot-vm",
    hotmart: "https://pay.hotmart.com/F93057611I?off=fpgutvut&checkoutMode=10",
  },
  {
    title: "Destravando o Plantão",
    description: "Domine as principais queixas do paciente adulto no PS. A faculdade te ensinou a teoria, mas o plantão exige decisões rápidas, raciocínio clínico e condutas efetivas.",
    image: "/images/curso-plantao.png",
    tag: "Curso online",
    price: "R$ 397",
    bg: "#050c2c", // mesma cor do fundo da capa
    solida: true,
    href: "/checkout/curso/destravando-o-plantao",
    hotmart: "https://pay.hotmart.com/T106092708E?checkoutMode=10",
  },
];

const FREE_EBOOKS_LIST = [
  { title: "O Racional da Prescrição Médica", description: "Entenda a lógica por trás de cada prescrição médica." },
  { title: "Manual de Prescrições (Amostra)", description: "Prescrições prontas, da UBS à emergência, para conhecer o Manual." },
  { title: "Abordagem da HAS e DM2 na Atenção Primária", description: "Condutas para as doenças mais prevalentes na UBS." },
];

function Seta() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function ProdutosPage() {
  return (
    <main data-theme="light" className="rc27 min-h-screen">
      <Navbar />

      <section className="ph">
        <div className="wrap">
          <p className="eyebrow">Ebooks e cursos</p>
          <h1 className="mega">materiais para<br /><em>ir além.</em></h1>
          <p className="lead">Os ebooks e o curso do Rotina Clínica, feitos por quem está no plantão. Comece pelos gratuitos, compre separado ou leve todos na assinatura.</p>
          <div className="row">
            <a href="#gratis" className="btn btn-cyan">Baixar os gratuitos <Seta /></a>
            <Link href="/assinatura#planos" className="btn btn-ghost">Ver a assinatura</Link>
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="incluso">
          <div>
            <b>Todos os ebooks e o curso já vêm na assinatura.</b>
            <span>Separados, curso e ebooks somam {BONUS_ANUAL_TOTAL}. No anual sai R$ 400, com condutas, evoluções e calculadoras junto.</span>
          </div>
          <Link href="/assinatura#planos" className="btn btn-ink">Ver os planos <Seta /></Link>
        </div>
      </div>

      <section className="sec" id="gratis">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="mega">comece por aqui.<br /><em>é grátis.</em></h2>
            <p>Um único cadastro e você baixa os 3 ebooks de uma vez.</p>
          </div>
          <div className="gratis">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/ebooks-gratuitos-bundle.png" alt="3 ebooks gratuitos do Rotina Clínica" />
            <div>
              <p className="vt">Download gratuito</p>
              <h3>Materiais que mudam a sua prática clínica, sem custo.</h3>
              <ol>
                {FREE_EBOOKS_LIST.map((e) => (
                  <li key={e.title}><b>{e.title}</b>{e.description}</li>
                ))}
              </ol>
              <Link href="/download/ebooks-gratuitos" className="btn btn-cyan btn-big">Baixar os 3 ebooks <Seta /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ background: "#fff" }}>
        <div className="wrap">
          <div className="sec-head">
            <h2 className="mega">o que<br /><em>produzimos.</em></h2>
            <p>Compre só o que precisa ou leve tudo na assinatura do Rotina Clínica.</p>
          </div>
          <div className="prods">
            {PAID_PRODUCTS.map((p) => (
              <article className="prod" key={p.title}>
                <div className={`capa${p.solida ? " solida" : ""}`} style={{ background: p.bg }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={p.title} loading="lazy" />
                  <i>{p.tag}</i>
                </div>
                <div className="corpo">
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <div className="val"><b>{p.price}</b><small>ou incluso<br />na assinatura</small></div>
                  <Link href={p.href} className="btn btn-ink">Comprar <Seta /></Link>
                  <a href={p.hotmart} target="_blank" rel="noopener noreferrer" className="hot">Ou comprar via Hotmart</a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fim">
        <div className="wrap">
          <h2 className="mega">por que comprar<br /><em>separado?</em></h2>
          <p>No anual você leva o curso e os ebooks para guardar ({BONUS_ANUAL_TOTAL}) e ainda tem a plataforma inteira por R$ 400.</p>
          <div className="row">
            <Link className="btn btn-ink btn-big" href="/assinatura#planos">Ver os planos <Seta /></Link>
            <Link className="btn btn-line" href="/teste?utm_source=site&utm_medium=produtos&utm_campaign=teste-gratis">Testar grátis por 7 dias</Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
