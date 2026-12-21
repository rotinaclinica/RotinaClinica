import Navbar from "@/app/components/Navbar";
import Link from "next/link";
import { SiteFooter } from "@/app/_components/site/ui";
import TurmaCarousel from "@/app/components/TurmaCarousel";
import { shareMeta } from "@/lib/seo";
import "@/app/_components/site27/rc27.css";

export const metadata = {
  title: "Conheça a plataforma",
  description:
    "Conheça o Rotina Clínica: a plataforma completa para o médico generalista e o estudante — prescrições, calculadoras, cursos e materiais para a rotina no plantão, na UBS e na emergência.",
  ...shareMeta(
    "/conheca",
    "Conheça a plataforma do Rotina Clínica",
    "Prescrições, calculadoras, cursos e materiais para o médico generalista e o estudante no plantão, na UBS e na emergência."
  ),
};

const EQUIPE = [
  {
    nome: "Lucas",
    fotos: [["/images/LUCAS%20AULA.jpg", "center"], ["/images/Lucas%20USG.jpeg", "center"]],
    itens: ["Especialista em Clínica Médica pelo HUCAM/UFES.", "Residente de Geriatria (R4).", "Atuação em rotina de enfermaria, PS e UPA.", "Experiência como professor universitário."],
  },
  {
    nome: "Yan",
    fotos: [["/images/YAN%20AULA.jpg", "top"], ["/images/Yan%20procedimento%20(1).jpeg", "top"]],
    itens: ["Especialista em Clínica Médica pelo HUCAM/UFES.", "Residente de Endocrinologia (R3).", "Atuação em PS, UPA, Emergência e UTI.", "Concursado pelo EBSERH — PS do HUCAM."],
  },
];

const VALORES = ["Inovação", "Eficiência", "Qualidade", "Comprometimento", "Integridade"];

function Seta() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function ConhecaPage() {
  return (
    <main data-theme="light" className="rc27 min-h-screen">
      <Navbar />

      <section className="ph">
        <div className="wrap">
          <p className="eyebrow">Sobre nós</p>
          <h1 className="mega">quem está com você<br /><em>no plantão.</em></h1>
          <p className="lead">Nosso objetivo é encurtar a distância entre a teoria e a prática médica. Conheça a história, a missão e os valores de quem está com você no plantão.</p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="missao">
            <div className="m1">
              <p className="vt" style={{ color: "var(--cyan)" }}>Nossa missão</p>
              <p>Promover a educação médica através de casos clínicos reais, embasamento teórico com referências consolidadas e atuais, além da experiência clínica do dia a dia.</p>
            </div>
            <div className="m2">
              <div className="valores">
                <p className="vt">Nossos valores</p>
                <div className="chips">{VALORES.map((v) => <span key={v}>{v}</span>)}</div>
                <p style={{ marginTop: 14, lineHeight: 1.55, color: "#0b3346" }}>Esses são os pilares que guiam cada conteúdo, cada curso e cada interação com a nossa comunidade.</p>
              </div>
              <div className="lugar">
                <h3>Nós já estivemos no seu lugar.</h3>
                <p>Sabemos exatamente quais dúvidas e dificuldades fazem parte da sua rotina. Conte com a gente para te ajudar nessa!</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ background: "#fff" }}>
        <div className="wrap">
          <div className="sec-head">
            <h2 className="mega">nossa<br /><em>equipe.</em></h2>
            <p>Dois clínicos que vivem o plantão, a enfermaria e a UBS, e transformam essa rotina em conteúdo prático.</p>
          </div>
          {EQUIPE.map((p, i) => (
            <div className={`pessoa${i % 2 ? " inv" : ""}`} key={p.nome} style={{ marginTop: i ? 72 : 0 }}>
              <div className="fotos">
                {p.fotos.map(([src, pos]) => (
                  <div key={src}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={p.nome} loading="lazy" style={{ objectPosition: pos }} />
                  </div>
                ))}
              </div>
              <div>
                <h3 className="mega">{p.nome.toLowerCase()}.</h3>
                <ul className="check">{p.itens.map((it) => <li key={it}>{it}</li>)}</ul>
              </div>
            </div>
          ))}
          <div className="dupla">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/FOTO%20LUCAS%20E%20YAN.jpg" alt="Lucas e Yan" loading="lazy" />
          </div>
        </div>
      </section>

      <section className="sec prova">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="mega">uma comunidade<br /><em>que cresce.</em></h2>
            <p>Desde 2023, levando a prática do plantão para quem está começando e para quem já está na linha de frente.</p>
          </div>
          <div className="nums">
            <div><b>900+</b><span>alunos na plataforma</span></div>
            <div><b>127+</b><span>alunos nos cursos presenciais</span></div>
            <div><b>50 mil+</b><span>seguidores no Instagram</span></div>
            <div><b>2023</b><span>o ano em que tudo começou</span></div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ background: "#fff" }}>
        <div className="wrap">
          <TurmaCarousel />
        </div>
      </section>

      <section className="fim">
        <div className="wrap">
          <h2 className="mega">venha fazer parte<br /><em>da comunidade.</em></h2>
          <p>Condutas, modelos de evolução e calculadoras liberados por 7 dias, sem compromisso.</p>
          <div className="row">
            <Link className="btn btn-ink btn-big" href="/teste?utm_source=site&utm_medium=conheca&utm_campaign=teste-gratis">Testar grátis por 7 dias <Seta /></Link>
            <Link className="btn btn-line" href="/assinatura#planos">Ver os planos</Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
