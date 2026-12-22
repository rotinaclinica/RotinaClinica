export const revalidate = 300;

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { shareMeta } from "@/lib/seo";
import Navbar from "@/app/components/Navbar";
import { SiteFooter } from "@/app/_components/site/ui";
import HomeFx from "@/app/_components/home27/HomeFx";
import { prescricoesMeta } from "@/lib/prescricoes-meta";
import { evolucoesMeta } from "@/lib/evolucoes-meta";
import { calculadorasPublicas } from "@/lib/calculadoras-publicas";
import { VIDEOS, SEQUENCIAS } from "@/lib/casos-data";
import { EBOOKS, AULAS_TEMAS } from "@/lib/materiais-data";
import { getAllAulas } from "@/lib/cursos-data";
import { NOVIDADES, NOVIDADE_DIAS } from "@/lib/novidades";
import { BONUS_ANUAL_ITENS, BONUS_ANUAL_TOTAL } from "@/lib/bonus-anual";
import { janelaBonusAnual } from "@/lib/promocoes";
import { testeExigeCartao } from "@/lib/teste-cartao";
import "@/app/_components/home27/home27.css";

export const metadata = {
  title: { absolute: "Rotina Clínica · Condutas prontas para o plantão" },
  description:
    "Mais de 250 condutas clínicas, modelos de evolução, calculadoras, casos e cursos para médicos e estudantes no plantão, PS, UPA e UBS.",
  ...shareMeta(
    "/",
    "Rotina Clínica · Condutas prontas para o plantão",
    "Mais de 250 condutas clínicas, modelos de evolução, calculadoras, casos e cursos para médicos e estudantes no plantão, PS, UPA e UBS."
  ),
};

const teste = (onde: string) => `/teste?utm_source=site&utm_medium=home-${onde}&utm_campaign=teste-gratis`;

const Seta = ({ s = 18 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
const Check = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
);
const Go = () => (
  <span className="go"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round"><path d="M7 17 17 7M8 7h9v9" /></svg></span>
);
const v = (o: Record<string, string | number>) => o as CSSProperties;

/* ── dados ── */
const semIntro = prescricoesMeta.filter((m) => !/^(introdução|referências)/i.test(m.titulo));
const curto = (t: string) => t.replace(/\s*(—\s*abordagem)?\s*na UBS\/Atenção primária/i, "").replace(/^Abordagem d[aeo]s?\s+/i, "");
const porCat = (c: string) => semIntro.filter((m) => m.categoria === c);

function exemplos(cat: string, preferidos: string[], n = 3) {
  const lista = porCat(cat);
  const achados = preferidos.map((p) => lista.find((m) => m.titulo === p)).filter(Boolean) as typeof lista;
  const resto = lista.filter((m) => !achados.includes(m));
  return [...achados, ...resto].slice(0, n).map((m) => curto(m.titulo));
}

/** Títulos misturados entre as categorias para as faixas que correm. */
function faixas(): [string[], string[]] {
  const cats = [...new Set(semIntro.map((m) => m.categoria))];
  const mix: string[] = [];
  for (let i = 0; mix.length < 24 && cats.some((c) => porCat(c).length > i); i++)
    for (const c of cats) { const t = porCat(c)[i]?.titulo; if (t && t.length <= 38) mix.push(t); }
  return [mix.filter((_, i) => i % 2 === 0), mix.filter((_, i) => i % 2 === 1)];
}

const quando = (n: number) =>
  n <= 0 ? "hoje" : n === 1 ? "ontem" : n < 7 ? `há ${n} dias` : n < 14 ? "há 1 semana" : n < 31 ? `há ${Math.floor(n / 7)} semanas` : `há ${Math.round(n / 30)} ${Math.round(n / 30) > 1 ? "meses" : "mês"}`;
const LBL: Record<string, string> = { plataforma: "Plataforma", condutas: "Conduta", casos: "Caso clínico", materiais: "Material", evolucoes: "Evolução", calculadoras: "Calculadora", cursos: "Curso" };

/** Últimas novidades (lib/novidades.ts), com a idade em dias. */
function novidadesRecentes() {
  const hoje = Date.now();
  return NOVIDADES.filter((n) => !/amostra/i.test(n.titulo))
    .slice().sort((a, b) => b.data.localeCompare(a.data)).slice(0, 6)
    .map((n) => ({ ...n, dias: Math.floor((hoje - Date.parse(n.data + "T00:00:00-03:00")) / 864e5) }));
}

const DESTAQUE_CALC = ["curb-65", "glasgow", "qsofa", "heart-score", "wells-tep", "chadsvasc"];

const DEPOIMENTOS = [
  { nome: "Joana", texto: "Melhor aquisição possível! Está sendo meu amigo fiel em todos os plantões. Não deixa ninguém passar sufoco no plantão." },
  { nome: "Leticia", texto: "Indispensável para os plantões. Atualizado, claro e objetivo. Muito prático e com ótimas referências. Realmente facilita e otimiza os atendimentos." },
  { nome: "Anna", texto: "Indico para todos os médicos recém formados que querem manejar seus pacientes com mais rapidez e com prescrições baseadas em evidências. Vai ser o seu melhor amigo de plantão." },
  { nome: "Mateus", texto: "Produto excelente. O conteúdo é confiável, baseado em evidências, completo e reúne todos os principais tópicos da prática do generalista." },
];

function Ln({ children }: { children: ReactNode }) {
  return <span className="ln"><span>{children}</span></span>;
}

export default function HomePage() {
  const N = prescricoesMeta.length;
  const NE = evolucoesMeta.length;
  const NC = calculadorasPublicas.length;
  const abertas = calculadorasPublicas.filter((c) => c.aberta).length;
  const nCasos = VIDEOS.length + SEQUENCIAS.length;
  const ebooks = EBOOKS.filter((e) => !/amostra/i.test(e.titulo));
  const nMateriais = AULAS_TEMAS.reduce((s, t) => s + t.aulas.length, 0);
  const temasMateriais = AULAS_TEMAS.flatMap((t) => t.aulas.map((a) => a.titulo)).filter((t) => t.length <= 20).slice(0, 4).map((t, i) => (i ? t.toLowerCase() : t));
  const exigeCartao = testeExigeCartao();
  const natal = janelaBonusAnual();
  const notaTeste = exigeCartao ? "Nada é cobrado no teste · cancele em 1 clique" : "Sem cartão · sem compromisso";

  const busca = {
    condutas: semIntro.filter((m) => /cefaleia/i.test(m.titulo)).slice(0, 2),
    evolucoes: evolucoesMeta.filter((m) => /cefaleia/i.test(m.titulo)).slice(0, 3),
  };
  const [marqTop, marqBot] = faixas();

  const cenarios = [
    { cls: "c-ps", cat: "Temas PS/UPA", h: "Temas de PS/UPA", pref: ["Celulite e Erisipela", "Intoxicação por opioides", "Escabiose"] },
    { cls: "c-em", cat: "Emergência", h: "Emergência", pref: ["Sepse", "Cetoacidose diabética", "Hemorragia digestiva alta"] },
    { cls: "c-iot", cat: "IOT, Sedação e VM", h: "IOT, sedação e VM", pref: ["Os 7 Ps da Intubação", "Medicações da ISR", "Ventilação Não Invasiva (VNI)"] },
    { cls: "c-ubs", cat: "UBS/Atenção primária", h: "UBS e atenção primária", pref: ["Abordagem da Hipertensão Arterial (HAS) na UBS/Atenção primária", "Abordagem da DM2 na UBS/Atenção primária", "Abordagem da Osteoporose na UBS/Atenção primária"] },
  ].map((c) => ({ ...c, n: porCat(c.cat).length, itens: exemplos(c.cat, c.pref) })).filter((c) => c.n > 0);
  const mais = [
    ["Medicamento", "medicamentos"],
    ["Clínica Médica", "clínica médica"],
    ["Guias práticos", "guias práticos"],
  ].map(([c, l]) => ({ n: porCat(c).length, l })).filter((x) => x.n > 0);

  const aulas = getAllAulas().filter((a) => !/^bem-vind/i.test(a.titulo));
  const regulares = aulas.filter((a) => !a.semVideo).map((a) => {
    const [t, ...r] = a.titulo.replace(/\.$/, "").split(":");
    return { t: t.trim(), s: r.join(":").trim() };
  });
  const bonus = aulas.filter((a) => a.semVideo).map((a) => a.titulo.replace(/^bônus:\s*/i, "").replace(/^abordagem (de|da|das|do|dos)\s+/i, "").replace(/\.$/, ""));

  const casos: { tag: string; t: string }[] = [];
  for (let i = 0; casos.length < 6 && (i < SEQUENCIAS.length || i < VIDEOS.length); i++) {
    if (SEQUENCIAS[i]) casos.push({ tag: "Slides", t: SEQUENCIAS[i].titulo });
    if (VIDEOS[i] && casos.length < 6) casos.push({ tag: "Vídeo", t: VIDEOS[i].titulo });
  }

  const novidades = novidadesRecentes();

  const PRECO_EBOOK: Record<string, string> = { "guia-prescricoes": "R$ 97", "guia-intubacao": "R$ 47" };
  const calcs = [...calculadorasPublicas].sort((a, b) => {
    const ia = DESTAQUE_CALC.indexOf(a.slug), ib = DESTAQUE_CALC.indexOf(b.slug);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  return (
    <>
      <Navbar />
      <div className="h27">
        <main>
          {/* ═════ HERO · carrossel ═════ */}
          <section className="hero grain first" id="hero" data-s="0" aria-roledescription="carrossel" aria-label="Produtos do Rotina Clínica" tabIndex={-1}>
            <div className="hero-glow" aria-hidden="true" />

            {/* 1 · Busca geral */}
            <div className="slide on" role="group" aria-roledescription="slide" aria-label="1 de 5: busca geral">
              <svg className="ecg" viewBox="0 0 1600 180" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 110 H520 l18 -6 l16 6 H600 l14 22 l22 -128 l24 168 l18 -56 H760 l22 -10 l22 10 H1120 l18 -6 l16 6 H1200 l14 22 l22 -128 l24 168 l18 -56 H1360 l22 -10 l22 10 H1600" />
              </svg>
              <div className="s-word" aria-hidden="true">busque</div>
              <div className="s-grid">
                <div className="s-text">
                  <span className="chip"><i />Busca única<span className="sm-hide"> · {N} condutas · {NE} evoluções · {NC} calculadoras</span></span>
                  <h1 className="mega s-title"><Ln>nunca mais</Ln><Ln>trave no</Ln><Ln><em>plantão.</em></Ln></h1>
                  <p className="s-lead">Digite o tema e encontre em segundos a conduta, o modelo de evolução e a calculadora certa, numa busca só. Do internato à emergência, passando pela UBS e pelos plantões em UPA e PS.</p>
                  <div className="cta-row">
                    <Link className="btn btn-cyan btn-big" href="/checkout?plano=anual" data-clique="anual-hero">Assinar o anual · <span className="up">R$</span>&nbsp;33,33/mês <Seta /></Link>
                    <Link className="btn btn-ghost" href={teste("hero")} data-clique="teste-hero">ou testar grátis</Link>
                  </div>
                  <p className="cta-note"><Check />7 dias de garantia · pagamento seguro</p>
                  <div className="proof"><span className="stars">★★★★★</span><span><b>900+ alunos</b> na comunidade</span></div>
                </div>
                <div className="s-vis">
                  <div className="search-vis" id="searchVis">
                    <div className="sv-bar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1a6aad" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg><span id="svTyped">cefaleia</span><span className="caret" /></div>
                    {busca.condutas.length > 0 && <p className="sv-g">Condutas</p>}
                    {busca.condutas.map((m, i) => (
                      <div key={m.id} className="sv-item" style={v({ "--d": i })}><span className="sv-t c">Conduta</span><b>{m.titulo}</b><small>{m.categoria}</small></div>
                    ))}
                    {busca.evolucoes.length > 0 && <p className="sv-g">Modelos de evolução</p>}
                    {busca.evolucoes.map((m, i) => (
                      <div key={m.id} className="sv-item" style={v({ "--d": busca.condutas.length + i })}><span className="sv-t e">Evolução</span><b>{m.titulo}</b><small>Modelo de evolução</small></div>
                    ))}
                    <div className="sv-chips"><span>Mais buscados:</span><i>Dor torácica</i><i>Crise hipertensiva</i><i>Sepse</i><i>CURB-65</i></div>
                  </div>
                  <div className="float-tag" style={v({ "--r": "-6deg", left: "-46px", top: "-30px", background: "var(--cyan)", color: "var(--ink)" })}><small>Busca única</small><b>tudo num lugar</b></div>
                  <div className="float-tag" style={v({ "--r": "4deg", right: "-64px", bottom: "-22px", background: "#fff", color: "var(--navy)", animationDelay: "1.4s" })}><small style={{ color: "var(--blue)" }}>Resultado</small><b>em segundos</b></div>
                </div>
              </div>
            </div>

            {/* 2 · Condutas */}
            <div className="slide next" role="group" aria-roledescription="slide" aria-label="2 de 5: condutas" aria-hidden="true" inert>
              <div className="s-word" aria-hidden="true">condutas</div>
              <div className="s-grid">
                <div className="s-text">
                  <span className="chip"><i />{N} condutas · UBS · UPA · PS · Emergência</span>
                  <h2 className="mega s-title"><Ln>a conduta</Ln><Ln><em>pronta.</em></Ln></h2>
                  <p className="s-lead">Dose, via, diluição e tempo de infusão, do jeito que você prescreve. Condutas práticas e baseadas em evidências, da UBS à emergência.</p>
                  <div className="cta-row">
                    <Link className="btn btn-cyan" href="/checkout?plano=anual" data-clique="anual-hero-condutas">Assinar o anual · <span className="up">R$</span>&nbsp;33,33/mês <Seta /></Link>
                    <Link className="btn btn-ghost" href={teste("hero-condutas")} data-clique="teste-hero-condutas">ou testar grátis</Link>
                  </div>
                  <div className="proof"><span className="stars">★★★★★</span><span><b>900+ alunos</b> na comunidade</span></div>
                </div>
                <div className="s-vis vis-phone">
                  <div className="phone"><div className="screen">
                    <div className="island" />
                    <div className="app-top"><small>Emergência</small><b>Anafilaxia</b></div>
                    <div className="rx">
                      <div className="rx-sec">Uso intramuscular</div>
                      <div className="rx-drug"><b>Adrenalina 1 mg/ml <em>(medicação de escolha)</em></b><p>Aplicar 0,5 mg (0,5 mL), via IM, no músculo vasto lateral da coxa. Pode-se repetir a dose a cada 5 minutos caso não haja melhora clínica.</p></div>
                      <div className="rx-drug"><b>Prometazina 50 mg injetável <em>· 01 ampola</em></b><p>Administrar 01 ampola, via IM profunda.</p></div>
                      <div className="rx-sec">Uso endovenoso</div>
                      <div className="rx-drug"><b>Hidrocortisona 100 mg <em>· 02 frascos</em></b><p>Reconstituir o conteúdo de cada frasco em 2 mL de água para injeção, diluir em 100 mL de SF 0,9% e infundir em 30 minutos.</p></div>
                    </div>
                    <div className="screen-fade" />
                  </div></div>
                  <div className="float-tag" style={v({ "--r": "-6deg", left: "-64px", top: "20%", background: "#fff", color: "var(--navy)" })}><small style={{ color: "var(--blue)" }}>Busca</small><b>em segundos</b></div>
                  <div className="float-tag" style={v({ "--r": "5deg", right: "-50px", top: "50%", background: "var(--cyan)", color: "var(--ink)", animationDelay: "1.2s" })}><small>Dose, via e</small><b>diluição</b></div>
                  <div className="float-tag" style={v({ "--r": "-3deg", left: "-34px", bottom: "10%", background: "var(--blue)", color: "#fff", animationDelay: "2.1s" })}><small>Pronto para</small><b>copiar</b></div>
                </div>
              </div>
            </div>

            {/* 3 · Evolução */}
            <div className="slide next" role="group" aria-roledescription="slide" aria-label="3 de 5: modelos de evolução" aria-hidden="true" inert>
              <div className="s-word" aria-hidden="true">evolução</div>
              <div className="s-grid">
                <div className="s-text">
                  <span className="chip"><i />{NE} modelos de evolução</span>
                  <h2 className="mega s-title"><Ln>a evolução</Ln><Ln><em>pronta.</em></Ln></h2>
                  <p className="s-lead">Anamnese e exame físico estruturados. Copie, ajuste ao seu paciente e cole no prontuário.</p>
                  <div className="cta-row">
                    <Link className="btn btn-ink" href="/checkout?plano=anual" data-clique="anual-hero-evolucao">Assinar o anual · <span className="up">R$</span>&nbsp;33,33/mês <Seta /></Link>
                    <Link className="btn btn-line-ink" href={teste("hero-evolucao")} data-clique="teste-hero-evolucao">ou testar grátis</Link>
                  </div>
                </div>
                <div className="s-vis">
                  <div className="sheets">
                    <div className="sheet back2" /><div className="sheet back1" />
                    <div className="sheet">
                      <header><div><small>Modelo de evolução · Alergias</small><b>Urticária</b></div>
                        <button type="button" className="mini-copy" data-copy="evText">Copiar</button></header>
                      <div className="ev" id="evText">{`ANAMNESE: URTICÁRIA
HDA: PACIENTE RELATA QUADRO DE PRURIDO CUTÂNEO, ASSOCIADO A RASH EM TRONCO, BRAÇOS E ABDOME, DE INÍCIO HÁ X MINUTOS. REFERE/NEGA TER TIDO CONTATO COM SUBSTÂNCIA SABIDAMENTE ALERGÊNICA. NEGA DISPNEIA, TOSSE, DOR TORÁCICA, DOR ABDOMINAL INTENSA OU PRÉ-SINCOPE. OU OUTRAS QUEIXAS. RELATA EPISÓDIO SIMILAR OCORRIDO HÁ X MESES.
HPP: ALERGIAS: COMORBIDADES: TABAGISMO/ETILISMO:
MEDICAÇÕES EM USO DOMICILIAR:

EF: URTICÁRIA
GERAL: BEG, NORMOCORADA, HIDRATADA, ACIANÓTICA, ANICTÉRICA E AFEBRIL.`}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4 · Curso */}
            <div className="slide next" role="group" aria-roledescription="slide" aria-label="4 de 5: curso Destravando o Plantão" aria-hidden="true" inert>
              <div className="s-word" aria-hidden="true">destrave</div>
              <div className="s-grid">
                <div className="s-text">
                  <span className="chip"><i />Curso online · incluso na assinatura</span>
                  <h2 className="mega s-title"><Ln>destravando</Ln><Ln><em>o plantão.</em></Ln></h2>
                  <p className="s-lead">O passo a passo prático para conduzir as queixas mais prevalentes do paciente adulto na urgência e na atenção primária. Da UBS ao pronto-socorro.</p>
                  <div className="cta-row">
                    <a className="btn btn-gold" href="#curso">Conhecer o curso <Seta /></a>
                    <a className="btn btn-ghost" href="#planos">Ver planos</a>
                  </div>
                </div>
                <div className="s-vis">
                  <div className="course-vis">
                    <Image src="/images/destravando-plantao.png" alt="Capa do curso Destravando o Plantão" width={940} height={940} sizes="(max-width: 980px) 330px, 470px" />
                    <ul className="course-list" aria-label="Algumas aulas">
                      <li><span>ECG</span>no plantão</li><li><span>Dor torácica</span>decisões que salvam vidas</li><li><span>Cefaleia</span>o que não pode passar</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* 5 · Calculadoras */}
            <div className="slide next" role="group" aria-roledescription="slide" aria-label="5 de 5: calculadoras" aria-hidden="true" inert>
              <div className="s-word" aria-hidden="true">escores</div>
              <div className="s-grid">
                <div className="s-text">
                  <span className="chip"><i />{NC} calculadoras clínicas</span>
                  <h2 className="mega s-title"><Ln>o escore certo,</Ln><Ln><em>na hora.</em></Ln></h2>
                  <p className="s-lead">Marque os critérios e veja o resultado com a conduta sugerida. CURB-65, Glasgow, qSOFA, Wells TEP, HEART Score, CHA₂DS₂-VA e muito mais.</p>
                  <div className="cta-row">
                    <Link className="btn btn-ink" href="/calculadoras">Usar grátis, sem cadastro <Seta /></Link>
                    <Link className="btn btn-line-ink" href={teste("hero-calculadoras")}>Testar grátis</Link>
                  </div>
                  <p className="hint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M9 11V5a2 2 0 0 1 4 0v6m0-1a2 2 0 0 1 4 0v3a6 6 0 0 1-6 6h-1a6 6 0 0 1-5.2-3L3 13.5a1.6 1.6 0 0 1 2.6-1.8L9 15" /></svg>Toque nos critérios: a calculadora funciona aqui mesmo.</p>
                </div>
                <div className="s-vis">
                  <div className="calc-card" data-curb>
                    <header><div><small>Calculadora · Pneumologia</small><b>CURB-65</b></div><span className="calc-ico">=</span></header>
                    <div className="body">
                      <button type="button" className="crit on" data-k aria-pressed="true"><span className="k">C</span><span>Confusão mental<small>Glasgow &lt; 15</small></span></button>
                      <button type="button" className="crit" data-k aria-pressed="false"><span className="k">U</span><span>Ureia elevada<small>&gt; 43 mg/dL ou &gt; 50 mg/dL</small></span></button>
                      <button type="button" className="crit" data-k aria-pressed="false"><span className="k">R</span><span>Freq. respiratória alta<small>&gt; 30 irpm</small></span></button>
                      <button type="button" className="crit" data-k aria-pressed="false"><span className="k">B</span><span>Hipotensão arterial<small>PA sistólica &lt; 90 mmHg ou PA diastólica ≤ 60 mmHg</small></span></button>
                      <button type="button" className="crit on" data-k aria-pressed="true"><span className="k">65</span><span>Idade ≥ 65 anos</span></button>
                      <div className="score" aria-live="polite"><b data-total>2</b><span><strong data-label>Risco Moderado</strong><span data-conduta>Considerar internação em enfermaria.</span></span></div>
                    </div>
                  </div>
                  <div className="float-tag" style={v({ "--r": "-7deg", left: "-70px", top: "8%", background: "var(--ink)", color: "#fff" })}><b>Glasgow</b></div>
                  <div className="float-tag" style={v({ "--r": "6deg", right: "-40px", top: "2%", background: "#fff", color: "var(--ink)", animationDelay: ".8s" })}><b>qSOFA</b></div>
                  <div className="float-tag" style={v({ "--r": "5deg", right: "-58px", bottom: "16%", background: "var(--ink)", color: "#fff", animationDelay: "1.6s" })}><b>HEART Score</b></div>
                  <div className="float-tag" style={v({ "--r": "-4deg", left: "-52px", bottom: "6%", background: "#fff", color: "var(--ink)", animationDelay: "2.4s" })}><b>Wells TEP</b></div>
                </div>
              </div>
            </div>

            <div className="s-ctrl">
              <div className="wrap">
                <div className="tabs" role="tablist" aria-label="Escolha o produto">
                  {["busca", "condutas", "evolução", "curso", "calculadoras"].map((t, i) => (
                    <button key={t} type="button" className="tab" role="tab" aria-selected={i === 0}><span className="n">0{i + 1}</span>{t}<i><b /></i></button>
                  ))}
                </div>
                <div className="arrows">
                  <button type="button" data-go="-1" aria-label="Produto anterior"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg></button>
                  <button type="button" data-go="1" aria-label="Próximo produto"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
                </div>
              </div>
            </div>
          </section>

          {/* ═════ A conduta se monta ═════ */}
          <section className="scrub" id="monta">
            <div className="sticky">
              <div className="bigword" id="bigword" aria-hidden="true">busque</div>
              <div className="wrap monta-grid">
                <div className="steps" id="steps">
                  <div className="step on"><span className="n">01</span><h3 className="mega">busque.</h3><p>Digite o tema, o remédio ou o sintoma. A conduta aparece em segundos, do PS à UBS.</p><div className="progress"><i /></div></div>
                  <div className="step"><span className="n">02</span><h3 className="mega">abra.</h3><p>Dose, via, diluição e tempo de infusão organizados do jeito que você prescreve.</p><div className="progress"><i /></div></div>
                  <div className="step"><span className="n">03</span><h3 className="mega">prescreva.</h3><p>Copie a conduta e cole no sistema do hospital. Menos tempo no computador, mais tempo com o paciente.</p><div className="progress"><i /></div></div>
                </div>
                <div className="phone"><div className="screen">
                  <div className="island" />
                  <div className="app-top" style={{ paddingBottom: 16 }}><small style={{ color: "var(--cyan-2)" }}>Condutas</small><b>O que você procura?</b></div>
                  <div className="search" id="search"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6a8297" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg><span id="typed" /><span className="caret" /></div>
                  <div className="result" id="result"><b>Anafilaxia</b><span>Emergência</span></div>
                  <div className="open-layer" id="openLayer">
                    <div className="app-top"><small>Emergência</small><b>Anafilaxia</b></div>
                    <div className="rx">
                      <div className="rx-sec reveal-b">Uso intramuscular</div>
                      <div className="rx-drug reveal-b"><b>Adrenalina 1 mg/ml <em>(medicação de escolha)</em></b><p>Aplicar 0,5 mg (0,5 mL), via IM, no músculo vasto lateral da coxa.</p></div>
                      <div className="rx-drug reveal-b"><b>Prometazina 50 mg injetável <em>· 01 ampola</em></b><p>Administrar 01 ampola, via IM profunda.</p></div>
                      <div className="rx-sec reveal-b">Uso endovenoso</div>
                      <div className="rx-drug reveal-b"><b>Hidrocortisona 100 mg <em>· 02 frascos</em></b><p>Diluir em 100 mL de SF 0,9% e infundir em 30 minutos.</p></div>
                      <div className="rx-sec reveal-b">Uso inalatório</div>
                      <div className="rx-drug reveal-b"><b>Salbutamol spray <em>100 mcg/dose</em></b><p>Inalar 4 a 10 jatos, de 20/20 minutos na primeira hora.</p></div>
                      <div className="rx-sec reveal-b">Cuidados gerais</div>
                      <div className="rx-li reveal-b">Monitorização de oximetria de pulso, eletrocardiográfica e multiparamétrica.</div>
                      <div className="rx-li reveal-b">Manter paciente em observação por, no mínimo, 6 horas.</div>
                    </div>
                    <div className="screen-fade" style={{ height: 80 }} />
                    <div className="copy-btn" id="copyBtn"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg><span>Copiar</span></div>
                  </div>
                </div></div>
              </div>
            </div>
          </section>

          {/* ═════ Cenários ═════ */}
          <section id="cenarios">
            <div className="wrap">
              <div className="sec-head">
                <div className="cn-head"><span className="cn-big" id="num" data-total={N}>{N}</span><h2 className="mega">condutas prontas.<br />escolha o seu <em>cenário.</em></h2></div>
                <p>Do pronto-socorro à atenção primária: cada tema no formato que você usa à beira do leito.</p>
              </div>
              <div className="marq inline" aria-hidden="true"><div className="marq-track">{[...marqTop, ...marqTop].map((t, i) => <span key={i}>{t}</span>)}</div></div>
              <div className="marq inline bot" aria-hidden="true"><div className="marq-track">{[...marqBot, ...marqBot].map((t, i) => <span key={i}>{t}</span>)}</div></div>
              <div className="cards">
                {cenarios.map((c) => (
                  <Link key={c.cls} className={`card ${c.cls}`} href={`${teste("cenarios")}&utm_content=${encodeURIComponent(c.cat)}`}>
                    <Go />
                    <h3>{c.h}</h3>
                    <ul>{c.itens.map((t) => <li key={t}>{t}</li>)}</ul>
                  </Link>
                ))}
              </div>
              <div className="mais">{mais.map((m) => <span key={m.l}>+ {m.l}</span>)}</div>
            </div>
          </section>

          {/* ═════ Evoluções ═════ */}
          <section id="evolucoes" className="grain">
            <div className="wrap evo-grid">
              <div>
                <span className="eyebrow" style={{ color: "var(--cyan)" }}>Modelos de evolução</span>
                <h2 className="mega">a evolução<br /><em>pronta em segundos.</em></h2>
                <p className="evo-lead">Anamnese e exame físico estruturados para as queixas mais comuns do plantão. Copie, ajuste ao seu paciente e cole no prontuário: menos tempo digitando, mais tempo com quem precisa.</p>
                <ul className="evo-list" aria-label="Modelos de evolução disponíveis">{evolucoesMeta.map((e) => <li key={e.id}>{e.titulo}</li>)}</ul>
              </div>
              <div className="sheets evo-sheet">
                <div className="sheet back2" /><div className="sheet back1" />
                <div className="sheet">
                  <header><div><small>Modelo de evolução · Neurologia</small><b>Cefaleia do tipo Tensional</b></div>
                    <button type="button" className="mini-copy" data-copy="evText2">Copiar</button></header>
                  <div className="ev" id="evText2">{`ANAMNESE: TENSIONAL
HDA: PACIENTE RELATA QUADRO DE CEFALEIA EM OPRESSÃO, HOLOCRANIANA, DE MODERADA INTENSIDADE. NEGA FEBRE, NEGA NÁUSEAS E/OU VÔMITOS. NEGA FOTO OU FONOFOBIA. NEGA OUTRAS QUEIXAS. RELATA EPISÓDIO SIMILAR OCORRIDO HÁ (ESPECIFICAR).
HPP: ALERGIAS: COMORBIDADES: TABAGISMO/ETILISMO:
MEDICAÇÕES EM USO DOMICILIAR:

EF:
GERAL: BEG, NORMOCORADA, HIDRATADA, ACIANÓTICA, ANICTÉRICA E AFEBRIL. NEURO: LOTE, GLASGOW 15, SEM DÉFICITS FOCAIS APARENTES, PUPILAS ISOCÓRICAS E FOTORREAGENTES, SEM SINAIS DE IRRITAÇÃO MENÍNGEA.`}</div>
                </div>
              </div>
            </div>
          </section>

          {/* ═════ Chamada: teste ═════ */}
          <section className="cta-band cb-1">
            <div className="wrap cb-in">
              <div>
                <span className="eyebrow">7 dias grátis</span>
                <h2 className="mega">teste no seu<br /><em>próximo plantão.</em></h2>
                <p>Condutas, modelos de evolução e calculadoras liberados por 7 dias, sem compromisso. Use de verdade, à beira do leito, antes de decidir.</p>
              </div>
              <div className="cb-act"><Link className="btn btn-ink btn-big" href={teste("faixa-teste")}>Começar meu teste grátis <Seta /></Link><small>{notaTeste}</small><small><span className="stars">★★★★★</span> 900+ alunos na comunidade</small></div>
            </div>
          </section>

          {/* ═════ Curso ═════ */}
          <section id="curso" className="grain">
            <div className="wrap curso-grid">
              <div className="curso-side">
                <span className="eyebrow" style={{ color: "#f5b301" }}>Curso online · incluso na assinatura</span>
                <h2 className="mega">destravando<br /><em>o plantão.</em></h2>
                <p className="curso-lead">O passo a passo prático para conduzir as queixas mais prevalentes do paciente adulto nos serviços de urgência e atenção primária, sempre com foco no que realmente importa na prática clínica.</p>
                <ul className="curso-pts">
                  <li><b>{regulares.length} aulas{bonus.length ? ` + ${bonus.length} bônus` : ""}</b>do ECG às arboviroses</li>
                  <li><b>Material de apoio</b>em PDF em todas as aulas</li>
                  <li><b>Modelos de evolução</b>prontos para o plantão</li>
                </ul>
                <div className="valor"><span>Vendido separadamente por</span><s>R$ 397</s><span>Aqui, dentro da assinatura. No plano anual, com acesso vitalício.</span></div>
                <div className="cta-row">
                  <Link className="btn btn-gold" href={teste("curso")}>Começar pelo teste grátis <Seta /></Link>
                  <a className="btn btn-ghost" href="#planos">Ver planos</a>
                </div>
              </div>
              <ol className="aulas">
                <li className="aula-cover"><Image src="/images/destravando-plantao.png" alt="Capa do curso Destravando o Plantão" width={940} height={470} sizes="(max-width: 980px) 92vw, 640px" /></li>
                {regulares.map((a, i) => (
                  <li key={a.t}><span>{String(i + 1).padStart(2, "0")}</span><b>{a.t}</b>{a.s && <small>{a.s}</small>}</li>
                ))}
                {bonus.length > 0 && <li className="bonus"><span>bônus</span><b>{bonus.join(" · ")}</b></li>}
              </ol>
            </div>
          </section>

          {/* ═════ Ebooks ═════ */}
          <section id="biblioteca">
            <div className="wrap bib-grid">
              <div className="bib-vis" aria-hidden="true">
                <Image className="bk bk-1" src="/images/ebook-iot.png" alt="" width={600} height={600} sizes="340px" />
                <Image className="bk bk-2" src="/images/ebook-manual-transparent.png" alt="" width={600} height={600} sizes="340px" />
                <span className="bib-badge">incluso na<br />assinatura</span>
              </div>
              <div>
                <span className="eyebrow" style={{ color: "var(--blue)" }}>Biblioteca completa</span>
                <h2 className="mega">todos os ebooks.<br /><em>já inclusos.</em></h2>
                <p className="bib-lead">Quem assina lê todos os ebooks do Rotina Clínica e os materiais de apoio das aulas dentro da plataforma, sem pagar nada a mais. No plano anual, o Manual e o Guia de Intubação ficam com você em PDF, mesmo se não renovar.</p>
                <ul className="bib-list">
                  {ebooks.map((e) => (
                    <li key={e.id}><b>{e.titulo}</b><span>{/gratuito/i.test(e.paginas) ? "ebook" : e.paginas.toLowerCase()}</span>{PRECO_EBOOK[e.id] && <s>{PRECO_EBOOK[e.id]}</s>}</li>
                  ))}
                  {nMateriais > 0 && <li><b>{nMateriais} materiais de apoio das aulas</b><span>{temasMateriais.join(", ")} e mais</span></li>}
                </ul>
              </div>
            </div>
          </section>

          {/* ═════ Prova social ═════ */}
          <section id="prova" className="grain">
            <div className="wrap">
              <div className="sec-head">
                <h2 className="mega">seu melhor amigo<br /><em>de plantão.</em></h2>
                <p>Os ebooks e cursos que fazem parte da plataforma já foram avaliados por centenas de alunos.</p>
              </div>
              <div className="fotos">
                <figure className="foto f-turma"><Image src="/images/turma.jpg" alt="Turma de curso presencial do Rotina Clínica" fill sizes="(max-width: 860px) 100vw, 640px" /><figcaption><b>127+ alunos</b> nos cursos presenciais</figcaption></figure>
                <figure className="foto f-fund"><Image src="/images/FOTO LUCAS E YAN.jpg" alt="Lucas e Yan, fundadores do Rotina Clínica" fill sizes="(max-width: 860px) 50vw, 320px" /><figcaption><b>Lucas e Yan</b> fundadores do Rotina Clínica</figcaption></figure>
                <figure className="foto f-aula1"><Image src="/images/LUCAS AULA.jpg" alt="Aula presencial do Rotina Clínica" fill sizes="(max-width: 860px) 50vw, 320px" /></figure>
                <figure className="foto f-aula2"><Image src="/images/YAN AULA.jpg" alt="Aula presencial do Rotina Clínica" fill sizes="(max-width: 860px) 50vw, 320px" /></figure>
              </div>
              <div className="stats">
                <div><b>900+</b><span>alunos na comunidade</span></div>
                <div><b>+50 mil</b><span>no Instagram</span></div>
                <div><b>+3 mil</b><span>no YouTube</span></div>
                <div><b>2023</b><span>formando médicos desde</span></div>
              </div>
              <div className="quotes" id="quotes">
                {DEPOIMENTOS.map((d) => (
                  <figure key={d.nome} className="q"><p>“{d.texto}”</p><footer><span>{d.nome}</span><span className="stars">★★★★★</span></footer></figure>
                ))}
              </div>
              <div className="q-nav"><button type="button" aria-label="Depoimento anterior" data-dir="-1">←</button><button type="button" aria-label="Próximo depoimento" data-dir="1">→</button></div>
            </div>
          </section>

          {/* ═════ Chamada: assinar ═════ */}
          <section className="cta-band cb-2">
            <div className="wrap cb-in">
              <div>
                <span className="eyebrow">Faça parte</span>
                <h2 className="mega">junte-se a mais de<br /><em>900 alunos.</em></h2>
                <p>Médicos que já trocaram o sufoco do plantão por condutas prontas, curso e ebooks no bolso. No anual, o curso Destravando o Plantão fica com você para sempre.</p>
              </div>
              <div className="cb-act"><Link className="btn btn-cyan btn-big" href="/checkout?plano=anual">Assinar o anual · <span className="up">R$</span>&nbsp;33,33/mês <Seta /></Link><Link className="btn btn-ghost" href={teste("faixa-assinar")}>ou testar grátis por 7 dias</Link><small>7 dias de garantia depois de assinar · pagamento seguro</small></div>
            </div>
          </section>

          {/* ═════ Camadas ═════ */}
          <section className="scrub" id="camadas">
            <div className="sticky">
              <div className="wrap camadas-grid">
                <div className="camadas-side">
                  <span className="eyebrow">Tudo em um só lugar</span>
                  <h2 className="mega">o plantão<br />tem <em>camadas.</em></h2>
                  <ul className="legend">
                    <li className="tag-l" id="tag2"><b>{NC} calculadoras</b><small>escores com a conduta sugerida</small></li>
                    <li className="tag-l" id="tag1"><b>{NE} modelos de evolução</b><small>anamnese e exame físico para copiar</small></li>
                    <li className="tag-l" id="tag0"><b>{N} condutas</b><small>dose, via e diluição prontas</small></li>
                  </ul>
                  <p className="legend-more" id="tagMore">E ainda: <b>casos clínicos</b>, o curso <b>Destravando o Plantão</b> e <b>todos os ebooks</b>, na mesma assinatura.</p>
                </div>
                <div className="stage" id="stage">
                  <div className="stack" id="stack">
                    <article className="layer">
                      <header><div><small>Conduta</small><br /><b>Anafilaxia</b></div><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a6aad" strokeWidth="2.2" aria-hidden="true"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3" /></svg></header>
                      <div className="body rx" style={{ paddingBottom: 0 }}>
                        <div className="rx-sec">Uso intramuscular</div>
                        <div className="rx-drug"><b>Adrenalina 1 mg/ml <em>(medicação de escolha)</em></b><p>Aplicar 0,5 mg (0,5 mL), via IM, no músculo vasto lateral da coxa.</p></div>
                        <div className="rx-sec">Uso endovenoso</div>
                        <div className="rx-drug"><b>Hidrocortisona 100 mg <em>· 02 frascos</em></b><p>Diluir em 100 mL de SF 0,9% e infundir em 30 minutos.</p></div>
                      </div>
                    </article>
                    <article className="layer">
                      <header><div><small>Modelo de evolução</small><br /><b>Urticária</b></div><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a6aad" strokeWidth="2.2" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></svg></header>
                      <div className="body"><div className="ev">{`ANAMNESE: URTICÁRIA
HDA: PACIENTE RELATA QUADRO DE PRURIDO CUTÂNEO, ASSOCIADO A RASH EM TRONCO, BRAÇOS E ABDOME, DE INÍCIO HÁ X MINUTOS. REFERE/NEGA TER TIDO CONTATO COM SUBSTÂNCIA SABIDAMENTE ALERGÊNICA. NEGA DISPNEIA, TOSSE, DOR TORÁCICA, DOR ABDOMINAL INTENSA OU PRÉ-SINCOPE.
HPP: ALERGIAS: COMORBIDADES: TABAGISMO/ETILISMO:
MEDICAÇÕES EM USO DOMICILIAR:`}</div></div>
                    </article>
                    <article className="layer">
                      <header><div><small>Calculadora</small><br /><b>CURB-65</b></div><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a6aad" strokeWidth="2.2" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8" /></svg></header>
                      <div className="body">
                        <div className="crit on"><span className="k">C</span><span>Confusão mental<small>Glasgow &lt; 15</small></span></div>
                        <div className="crit"><span className="k">U</span><span>Ureia elevada<small>&gt; 43 mg/dL ou &gt; 50 mg/dL</small></span></div>
                        <div className="crit"><span className="k">R</span><span>Freq. respiratória alta<small>&gt; 30 irpm</small></span></div>
                        <div className="crit"><span className="k">B</span><span>Hipotensão arterial<small>PA sistólica &lt; 90 mmHg ou PA diastólica ≤ 60 mmHg</small></span></div>
                        <div className="crit on"><span className="k">65</span><span>Idade ≥ 65 anos</span></div>
                        <div className="score"><b>2</b><span><strong>Risco moderado</strong>Considerar internação em enfermaria.</span></div>
                      </div>
                    </article>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ═════ Calculadoras ═════ */}
          <section id="calc">
            <div className="wrap">
              <div className="sec-head">
                <h2 className="mega">{NC} calculadoras.<br /><em>zero conta de cabeça.</em></h2>
                <p>Escores, doses e diluições com o resultado e a conduta sugerida. {abertas} delas são abertas a qualquer pessoa em rotinaclinica.com/calculadoras.</p>
              </div>
              <div className="calc-wall">
                {calcs.map((c) => (
                  <Link key={c.slug} href={`/calculadoras/${c.slug}`} className={DESTAQUE_CALC.includes(c.slug) ? "big" : undefined}>{c.nome}{c.aberta && <i>aberta</i>}</Link>
                ))}
              </div>
              <div className="calc-cta">
                <Link className="btn btn-ink btn-big" href="/calculadoras">Usar uma calculadora agora <Seta /></Link>
                <p><b>{abertas} calculadoras abertas, sem cadastro.</b> As outras {NC - abertas} vêm com a assinatura, junto com a conduta sugerida para cada resultado.</p>
              </div>
            </div>
          </section>

          {/* ═════ Casos ═════ */}
          <section id="casos" className="grain">
            <div className="wrap casos-grid">
              <div>
                <span className="eyebrow" style={{ color: "var(--cyan)" }}>Casos clínicos</span>
                <h2 className="mega">o raciocínio,<br /><em>não só a resposta.</em></h2>
                <p className="casos-lead">Vídeos de casos com raciocínio diagnóstico e sequências de slides com casos comentados, com dicas práticas para o dia a dia do plantão.</p>
                <div className="casos-n"><b>{nCasos}</b><span>casos e sequências comentadas na plataforma hoje</span></div>
              </div>
              <div className="casos-cards">
                {casos.map((c) => <article key={c.t} className="caso"><span className="tag">{c.tag}</span><b>{c.t}</b></article>)}
              </div>
            </div>
          </section>

          {/* ═════ Chamada: tudo ═════ */}
          <section className="cta-band cb-3">
            <div className="wrap cb-in">
              <div>
                <span className="eyebrow">Tudo numa assinatura</span>
                <h2 className="mega">condutas, curso, ebooks,<br /><em>calculadoras e casos.</em></h2>
                <p>Tudo o que você viu até aqui, por cerca de R$ 1,10 ao dia no plano anual. E todo conteúdo novo entra sem custo extra.</p>
              </div>
              <div className="cb-act"><a className="btn btn-gold btn-big" href="#planos">Ver os planos <Seta /></a><Link className="btn btn-line-ink" href={teste("faixa-tudo")}>Testar grátis</Link><small>valor promocional · cancele quando quiser no mensal</small></div>
            </div>
          </section>

          {/* ═════ Novidades ═════ */}
          <section id="novidades">
            <div className="wrap nov-grid">
              <div>
                <span className="eyebrow" style={{ color: "var(--blue)" }}>Sempre em movimento</span>
                <h2 className="mega">a plataforma<br /><em>não para.</em></h2>
                <p className="nov-lead">Conteúdo novo entra o tempo todo. Quem assina recebe tudo sem pagar a mais. Isso é o que chegou por último:</p>
                <div className="tools">
                  <div className="tool"><b>Passagem de plantão</b><span>I-PASS, SBAR ou livre, em PDF pelo WhatsApp</span></div>
                  <div className="tool"><b>Anotações com modelos</b><span>tarefas do plantão com caixas de marcar</span></div>
                  <div className="tool"><b>Desafio Diário</b><span>ranking do mês e geral</span></div>
                  <div className="tool"><b>Copiar conduta</b><span>já formatada para o prontuário</span></div>
                </div>
              </div>
              <ul className="nov-list" aria-label="Novidades recentes">
                {novidades.map((n) => (
                  <li key={n.titulo}><span className="sec">{LBL[n.secao] ?? n.secao}</span><b>{n.titulo}{n.dias < NOVIDADE_DIAS && <span className="novo">novo</span>}</b><time dateTime={n.data}>{quando(n.dias)}</time></li>
                ))}
              </ul>
            </div>
          </section>

          {/* ═════ Planos ═════ */}
          <section id="planos">
            <div className="wrap">
              <div className="sec-head">
                <h2 className="mega">o plantão inteiro<br /><em>por <span className="up">R$</span> 1,10 ao dia.</em></h2>
                <p><span className="promo">Valor promocional</span>No plano anual, R$ 400 por ano. Menos que um cafezinho por dia para ter a plataforma inteira no bolso.</p>
              </div>
              <div className="valor-stack">
                <div className="vs-sep">
                  <p className="vs-title">Se você comprasse separado</p>
                  <ul>
                    <li><span>Curso Destravando o Plantão</span><s>R$ 397</s></li>
                    <li><span>Manual prático de prescrições</span><s>R$ 97</s></li>
                    <li><span>Guia de intubação, sedação e VM</span><s>R$ 47</s></li>
                    <li className="tot"><span>Só o curso e os ebooks</span><s>{BONUS_ANUAL_TOTAL}</s></li>
                  </ul>
                </div>
                <div className="vs-deal">
                  <p className="vs-title">Na assinatura anual</p>
                  <b>R$ 400<small>/ano</small></b>
                  <span>Tudo isso <strong>e ainda</strong> {N} condutas, {NC} calculadoras, {NE} modelos de evolução, casos clínicos e todo conteúdo novo que entrar durante a assinatura.</span>
                </div>
              </div>
              <div className="planos">
                <article className="plano anual">
                  {natal && <span className="fita"><span className="sm-hide">{natal.rotulo}</span><span className="sm-only">🎁 +2 meses grátis · 14 meses de acesso</span></span>}
                  <span className="selo">Valor promocional · melhor escolha</span>
                  <h3>Plano anual</h3>
                  <div className="preco"><small>R$</small><b>33,33</b><small>/mês</small></div>
                  <p className="sub">R$ 400/ano · em até 12x sem juros · cerca de R$ 1,10 por dia</p>
                  <div className="pills"><span>Economize R$ 79/ano</span><span>2 meses grátis</span></div>
                  <div className="bonus-box">
                    <p>+ {BONUS_ANUAL_TOTAL} em bônus que ficam com você mesmo se não renovar</p>
                    <ul>{BONUS_ANUAL_ITENS.map((b) => <li key={b.titulo}><span>{b.titulo} · {b.detalhe}</span><s>{b.preco}</s></li>)}</ul>
                  </div>
                  <Link className="btn btn-cyan" href="/checkout?plano=anual">Assinar o anual <Seta /></Link>
                </article>
                <article className="plano mensal">
                  <span className="selo">Sem compromisso</span>
                  <h3>Plano mensal</h3>
                  <div className="preco"><small>R$</small><b>39,90</b><small>/mês</small></div>
                  <p className="sub">cerca de R$ 1,33 por dia · no cartão · cancele quando quiser</p>
                  <ul className="inclui">
                    <li>{N} condutas e prescrições prontas</li><li>{NC} calculadoras e {NE} modelos de evolução</li>
                    <li>Casos clínicos em imagem e vídeo</li><li>Curso Destravando o Plantão e todos os ebooks</li>
                  </ul>
                  <Link className="btn btn-line-ink" href="/checkout?plano=mensal">Assinar o mensal</Link>
                </article>
              </div>
              <ol className="passos" aria-label="Como funciona o teste">
                <li><span>1</span><b>Crie sua conta</b>no celular ou no computador</li>
                <li><span>2</span><b>Use 7 dias no plantão</b>condutas, evoluções e calculadoras liberadas</li>
                <li><span>3</span><b>Continue ou cancele</b>{exigeCartao ? "o mensal começa no 8º dia; cancele antes em 1 clique e não paga nada" : "depois dos 7 dias, escolha o plano se quiser continuar"}</li>
              </ol>
              <div className="garantias">
                <div className="g-main"><b>Ainda em dúvida?</b><span>Teste grátis por 7 dias: condutas, modelos de evolução e calculadoras liberadas. {exigeCartao ? "Nada é cobrado no teste." : "Sem cartão."}</span>
                  <Link className="btn btn-ink" href={teste("planos")}>Começar meu teste grátis <Seta /></Link></div>
                <div className="g-item"><b>7 dias de garantia</b><span>reembolso integral depois de assinar</span></div>
                <div className="g-item"><b>Pagamento seguro</b><span>acesso imediato após a confirmação</span></div>
              </div>
              <div className="faq">
                <details open>
                  {exigeCartao
                    ? <><summary>Preciso de cartão para testar? Quando cobra?</summary><p>O cartão é pedido para ativar os 7 dias, mas nada é cobrado no teste. Se você quiser continuar, o plano mensal de R$ 39,90 começa no 8º dia. Se não quiser, cancele antes em 1 clique e não paga nada.</p></>
                    : <><summary>Preciso de cartão para testar?</summary><p>Não. Você cria a conta e usa por 7 dias sem cartão. Se gostar, escolhe o plano depois.</p></>}
                </details>
                <details><summary>O que são os bônus do plano anual?</summary><p>No anual você leva {BONUS_ANUAL_TOTAL} em bônus que ficam com você mesmo se não renovar: o Manual Prático de Prescrições e o material de Sedação, Intubação e Ventilação Mecânica em PDF para baixar, e o curso Destravando o Plantão com acesso vitalício.</p></details>
                <details><summary>Posso cancelar quando quiser?</summary><p>Sim. No plano mensal você cancela a qualquer momento, sem multa. No plano anual, o acesso se mantém até o fim do período contratado.</p></details>
                <details><summary>O conteúdo é atualizado com frequência?</summary><p>Sim. Novos casos clínicos e condutas entram com frequência, e as prescrições são revisadas continuamente com base nas diretrizes mais recentes.</p></details>
                <details><summary>Funciona no celular?</summary><p>Perfeitamente. A plataforma é totalmente responsiva: acesse pelo celular, tablet ou computador, em qualquer lugar.</p></details>
              </div>
            </div>
          </section>

          {/* ═════ Final ═════ */}
          <section id="final" className="grain">
            <svg className="ecg-final" viewBox="0 0 800 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 H260 l14 -5 l14 5 H330 l12 18 l20 -110 l22 146 l16 -49 H460 l20 -9 l20 9 H800" /></svg>
            <div className="wrap" style={{ position: "relative" }}>
              <h2 className="mega">seu próximo<br />plantão começa<br />mais seguro.</h2>
              <p>Condutas, modelos de evolução e calculadoras liberados por 7 dias. {exigeCartao ? "Nada é cobrado no teste e você cancela em 1 clique." : "Sem cartão e sem compromisso."}</p>
              <div className="cta-row">
                <Link className="btn btn-ink" href={teste("final")}>Testar grátis por 7 dias <Seta /></Link>
                <a className="btn btn-line-ink" href="#planos">Ver planos</a>
              </div>
              <p className="preco">Planos a partir de R$ 33,33/mês.</p>
            </div>
          </section>
        </main>

        <Link className="cta-float" id="ctaFloat" href={teste("flutuante")}>Testar grátis{exigeCartao ? " · cancele em 1 clique" : " por 7 dias"} <Seta s={16} /></Link>
        <HomeFx />
      </div>
      <SiteFooter />
    </>
  );
}
