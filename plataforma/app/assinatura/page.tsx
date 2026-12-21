import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import PixelViewContent from "@/app/components/PixelViewContent";
import { auth } from "@/lib/auth";
import { trialEligibility, getActiveTrialEnd } from "@/lib/subscription";
import { shareMeta } from "@/lib/seo";
import { db } from "@/lib/db";
import { prescricoesMeta } from "@/lib/prescricoes-meta";
import { evolucoesMeta } from "@/lib/evolucoes-meta";
import { calculadorasLista } from "@/lib/calculadoras-lista";
import { VIDEOS, SEQUENCIAS } from "@/lib/casos-data";
import { EBOOKS } from "@/lib/materiais-data";
import { BONUS_ANUAL_ITENS, BONUS_ANUAL_TOTAL } from "@/lib/bonus-anual";
import { janelaBonusAnual } from "@/lib/promocoes";
import { testeExigeCartao } from "@/lib/teste-cartao";
import { SiteFooter } from "@/app/_components/site/ui";
import "@/app/_components/site27/rc27.css";

export const metadata = {
  title: "Planos e Assinatura",
  description:
    "Assine o Rotina Clínica e tenha acesso a prescrições prontas, calculadoras clínicas, casos, cursos e ebooks para o plantão, a UBS e a emergência. A partir de R$ 33,33/mês.",
  ...shareMeta(
    "/assinatura",
    "Assine o Rotina Clínica · a partir de R$ 33,33/mês",
    "Condutas prontas, modelos de evolução, calculadoras, casos, cursos e ebooks para o plantão, a UBS e a emergência. Garantia de 7 dias."
  ),
};

// Depoimentos reais de alunos (os mesmos do checkout)
const DEPOIMENTOS = [
  { nome: "Joana", texto: "Melhor aquisição possível! Está sendo meu amigo fiel em todos os plantões. Não deixa ninguém passar sufoco." },
  { nome: "Leticia", texto: "Indispensável para os plantões. Atualizado, claro e objetivo. Muito prático e com ótimas referências." },
  { nome: "Ruth", texto: "Pensado exatamente para o que é mais necessário na prática clínica: seja no pronto-socorro, na enfermaria ou nos ambulatórios." },
  { nome: "Mateus", texto: "Produto excelente. O conteúdo é confiável, baseado em evidências, completo e reúne todos os principais tópicos da prática do generalista." },
];

function Seta() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default async function AssinaturaPage({
  searchParams,
}: {
  searchParams: Promise<{ motivo?: string }>;
}) {
  const { motivo } = await searchParams;
  const semAcesso = motivo === "acesso";
  const doTeste = motivo === "teste";

  // Teste grátis: visitante sempre pode; logado só se ainda não usou
  const session = await auth();
  let podeTestar = !session?.user?.id;
  if (session?.user?.id && !(await getActiveTrialEnd(session.user.id))) {
    podeTestar = (await trialEligibility(session.user.id)).ok;
  }
  // Quem perdeu o acesso vê o próprio caso e um botão direto para voltar
  let exAssinatura: { venceu: string; plano: "mensal" | "anual" } | null = null;
  let testeTerminou = false;
  if (semAcesso && session?.user?.id && !podeTestar) {
    const u = await db.user.findUnique({
      where: { id: session.user.id },
      select: { trialStartedAt: true, subscription: { select: { plan: true, currentPeriodEnd: true } } },
    });
    if (u?.subscription) {
      const fim = u.subscription.currentPeriodEnd;
      exAssinatura = {
        venceu: fim > new Date() ? "" : fim.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }),
        plano: u.subscription.plan === "ANNUAL" ? "anual" : "mensal",
      };
    } else if (u?.trialStartedAt) {
      testeTerminou = true;
    }
  }
  const testeHref = (medium: string) => `/teste?utm_source=site&utm_medium=${medium}&utm_campaign=teste-gratis`;
  const natal = janelaBonusAnual();
  const comCartao = testeExigeCartao();

  // Números sempre da fonte: entrou conteúdo novo, a página acompanha
  const nCondutas = prescricoesMeta.length;
  const nEvolucoes = evolucoesMeta.length;
  const nCalc = calculadorasLista.length;
  const nCasos = VIDEOS.length + SEQUENCIAS.length;
  const nEbooks = EBOOKS.filter((e) => !/amostra/i.test(e.titulo)).length; // a amostra é parte do Manual

  const faqs = [
    { q: "O que são os bônus do plano anual?", a: `No anual você leva ${BONUS_ANUAL_TOTAL} em bônus que ficam com você mesmo se não renovar: o Manual Prático de Prescrições e o material de Sedação, Intubação e Ventilação Mecânica em PDF para baixar, e o curso Destravando o Plantão com acesso vitalício.` },
    comCartao
      ? { q: "Preciso de cartão para testar? Quando cobra?", a: "O cartão é pedido para ativar os 7 dias, mas nada é cobrado no teste. Se você quiser continuar, o plano mensal de R$ 39,90 começa no 8º dia. Se não quiser, cancele antes em 1 clique e não paga nada." }
      : { q: "Como funciona o teste grátis?", a: "São 7 dias com condutas, modelos de evolução e calculadoras liberadas. Se gostar, é só escolher um plano." },
    { q: "Posso cancelar quando quiser?", a: "Sim. No plano mensal você cancela a qualquer momento, sem multa. No plano anual, o acesso se mantém até o fim do período contratado." },
    { q: "E se eu não gostar?", a: "Você tem 7 dias de garantia depois de assinar: se não gostar, devolvemos 100% do valor." },
    { q: "O conteúdo é atualizado com frequência?", a: "Sim. Novos casos clínicos toda semana e prescrições revisadas continuamente com base nas diretrizes mais recentes." },
    { q: "Como funciona o acesso após o pagamento?", a: "Imediatamente após a confirmação do pagamento você recebe o acesso completo à plataforma." },
    { q: "Funciona no celular?", a: "Perfeitamente. A plataforma é totalmente responsiva: acesse pelo celular, tablet ou computador, em qualquer lugar." },
  ];

  return (
    <main data-theme="light" className="rc27 min-h-screen">
      <PixelViewContent name="Planos" />
      <Navbar />

      {doTeste && (
        <div className="aviso claro">
          <div className="wrap" style={{ justifyContent: "center" }}>
            <p>Esta área é exclusiva para assinantes. <b>Assine no cartão e tenha acesso completo, com renovação automática.</b></p>
          </div>
        </div>
      )}
      {semAcesso && podeTestar && session?.user?.id && (
        <div className="aviso escuro">
          <div className="wrap">
            <p><b>🎁 Você ainda pode testar grátis por 7 dias.</b><small>Condutas, modelos de evolução e calculadoras liberadas na hora!</small></p>
            <Link href={testeHref("planos-topo")} className="btn btn-cyan">Ativar meus 7 dias grátis <Seta /></Link>
          </div>
        </div>
      )}
      {(exAssinatura || testeTerminou) && (
        <div className="aviso escuro">
          <div className="wrap">
            <p>
              <b>
                {exAssinatura
                  ? exAssinatura.venceu ? `Sua assinatura venceu em ${exAssinatura.venceu}.` : "Sua assinatura foi encerrada."
                  : "Seu teste grátis terminou."}
              </b>
              <small>
                {exAssinatura
                  ? "Suas anotações e seu histórico continuam salvos. Reative e volte de onde parou."
                  : "Gostou? Assine e continue com condutas, modelos de evolução e calculadoras no plantão."}
              </small>
            </p>
            <Link href={`/checkout?plano=${exAssinatura?.plano ?? "mensal"}`} className="btn btn-cyan">
              {exAssinatura ? "Reativar meu acesso" : "Continuar com o Rotina Clínica"} <Seta />
            </Link>
          </div>
        </div>
      )}
      {semAcesso && !(podeTestar && session?.user?.id) && !exAssinatura && !testeTerminou && (
        <div className="aviso ambar">
          <div className="wrap" style={{ justifyContent: "center" }}>
            <p>Sua conta não possui uma assinatura ativa. <b>Assine um plano para acessar a plataforma.</b></p>
          </div>
        </div>
      )}

      <section className="top">
        <div className="wrap">
          <div className="tags">
            <span className="tag promo">Valor promocional</span>
            {natal && <span className="tag natal">🎄 Natal: 14 meses pelo preço de 12</span>}
          </div>
          <h1 className="mega">o plantão inteiro<br /><em>por <span className="up">R$</span> 1,10 ao dia.</em></h1>
          <p className="lead">Condutas, modelos de evolução, calculadoras, casos clínicos, o curso Destravando o Plantão e todos os ebooks. Uma assinatura, tudo incluso, e todo conteúdo novo sem custo extra.</p>
        </div>
      </section>

      <div className="wrap" id="planos">
        <div className="planos">
          <article className="plano anual">
            <span className="selo">Valor promocional · melhor escolha</span>
            <h2>Plano anual</h2>
            <div className="preco"><small>R$</small><b>33,33</b><small>/mês</small></div>
            <p className="sub">R$ 400/ano · em até 12x sem juros no cartão ou Pix</p>
            {natal && <span className="natal-line">{natal.rotulo}</span>}
            <div className="pills"><span>Economize R$ 79/ano</span><span>2 meses grátis</span></div>
            <div className="bonus">
              <p>+ {BONUS_ANUAL_TOTAL} em bônus que ficam com você mesmo se não renovar</p>
              <ul>
                {BONUS_ANUAL_ITENS.map((b) => (
                  <li key={b.titulo}><span>{b.titulo}<small>{b.detalhe}</small></span><s>{b.preco}</s></li>
                ))}
              </ul>
            </div>
            <Link className="btn btn-cyan btn-big" href="/checkout?plano=anual">Assinar o anual <Seta /></Link>
            <p className="dia">cerca de R$ 1,10 por dia · 7 dias de garantia</p>
          </article>

          <article className="plano mensal">
            <span className="selo">Sem compromisso</span>
            <h2>Plano mensal</h2>
            <div className="preco"><small>R$</small><b>39,90</b><small>/mês</small></div>
            <p className="sub">no cartão, renova sozinho · cancele quando quiser</p>
            <ul className="check">
              <li>{nCondutas} condutas e prescrições prontas</li>
              <li>{nEvolucoes} modelos de evolução e {nCalc} calculadoras</li>
              <li>Casos clínicos toda semana</li>
              <li>Curso Destravando o Plantão e todos os ebooks na plataforma</li>
            </ul>
            <p className="dica">No anual você paga <b>R$ 78,80 a menos</b> no ano e leva <b>{BONUS_ANUAL_TOTAL} em bônus</b> que ficam com você.</p>
            <Link className="btn btn-line" href="/checkout?plano=mensal">Assinar o mensal</Link>
            <p className="dia">cerca de R$ 1,33 por dia · 7 dias de garantia</p>
          </article>
        </div>

        {podeTestar && (
          <div className="teste">
            <b>Ainda em dúvida?</b>
            <span>
              Teste 7 dias grátis: condutas, modelos de evolução e calculadoras liberadas.
              {comCartao ? " Nada é cobrado no teste e você cancela em 1 clique." : ""}
            </span>
            <Link className="btn btn-ink" href={testeHref("planos-cartoes")}>Começar meu teste grátis <Seta /></Link>
          </div>
        )}
      </div>

      <section className="sec" id="leva">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="mega">tudo o que<br /><em>você leva.</em></h2>
            <p>Nos dois planos, acesso completo à plataforma desde o primeiro dia, no celular ou no computador.</p>
          </div>
          <div className="leva">
            <div className="item"><b>{nCondutas}</b><h3>condutas</h3><p>Dose, via, diluição e tempo de infusão, da UBS à emergência.</p></div>
            <div className="item"><b>{nEvolucoes}</b><h3>modelos de evolução</h3><p>Anamnese e exame físico prontos para copiar no prontuário.</p></div>
            <div className="item"><b>{nCalc}</b><h3>calculadoras</h3><p>Escores clínicos com o resultado e a conduta sugerida.</p></div>
            <div className="item dark"><b>11+3</b><h3>Destravando o Plantão</h3><p>11 aulas e 3 bônus sobre as queixas mais comuns da urgência e da UBS.</p></div>
            <div className="item"><b>{nCasos}</b><h3>casos clínicos</h3><p>Vídeos e slides com o raciocínio do sintoma à conduta. Novos toda semana.</p></div>
            <div className="item"><b>{nEbooks}</b><h3>ebooks</h3><p>Todos os ebooks do Rotina Clínica e os materiais de apoio das aulas.</p></div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ background: "#fff", paddingTop: "clamp(70px,8vw,110px)" }}>
        <div className="wrap">
          <div className="sec-head">
            <h2 className="mega">faça a conta<br /><em>com a gente.</em></h2>
            <p>Só o curso e os dois ebooks principais já custam mais que um ano inteiro de assinatura.</p>
          </div>
          <div className="valor">
            <div className="sep">
              <p className="vt">Se você comprasse separado</p>
              <ul>
                <li><span>Curso Destravando o Plantão</span><s>R$ 397</s></li>
                <li><span>Manual Prático de Prescrições</span><s>R$ 97</s></li>
                <li><span>Sedação, Intubação e Ventilação Mecânica</span><s>R$ 47</s></li>
                <li className="tot"><span>Só o curso e os ebooks</span><s>{BONUS_ANUAL_TOTAL}</s></li>
              </ul>
            </div>
            <div className="deal">
              <p className="vt">Na assinatura anual</p>
              <b>R$ 400<small>/ano</small></b>
              <span>Tudo isso <strong>e ainda</strong> {nCondutas} condutas, {nCalc} calculadoras, {nEvolucoes} modelos de evolução, casos clínicos toda semana e todo conteúdo novo que entrar na plataforma.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="comparar">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="mega">anual ou mensal?<br /><em>lado a lado.</em></h2>
            <p>O conteúdo é o mesmo nos dois. O anual sai mais barato e deixa bônus que ficam com você.</p>
          </div>
          <table className="cmp">
            <thead><tr><th><span className="sr-only">Item</span></th><th className="hl">Anual</th><th>Mensal</th></tr></thead>
            <tbody>
              <tr><td>Valor por mês</td><td className="hl">R$ 33,33</td><td>R$ 39,90</td></tr>
              <tr><td>Total em 12 meses</td><td className="hl">R$ 400</td><td>R$ 478,80</td></tr>
              <tr><td>Pagamento</td><td className="hl">Cartão em até 12x sem juros ou Pix</td><td>Cartão, renova sozinho todo mês</td></tr>
              <tr><td>Acesso completo à plataforma</td><td className="hl yes">✓</td><td className="yes">✓</td></tr>
              <tr><td>Curso Destravando o Plantão</td><td className="hl">Acesso vitalício</td><td>Enquanto for assinante</td></tr>
              <tr><td>Manual e Guia de IOT em PDF para guardar</td><td className="hl yes">✓ R$ 144</td><td className="no">—</td></tr>
              <tr><td>Cancelamento</td><td className="hl">Acesso até o fim do período</td><td>Quando quiser, sem multa</td></tr>
              <tr><td>Garantia</td><td className="hl">7 dias, reembolso integral</td><td>7 dias, reembolso integral</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="sec prova">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="mega">quem assina<br /><em>recomenda.</em></h2>
            <p>900+ alunos na comunidade e 127+ nos cursos presenciais, desde 2023.</p>
          </div>
          <div className="prova-grid">
            <figure className="foto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/turma.jpg" alt="Turma de curso presencial do Rotina Clínica" loading="lazy" />
              <figcaption><b>127+ alunos</b>nos cursos presenciais</figcaption>
            </figure>
            <div className="quotes">
              {DEPOIMENTOS.map((d) => (
                <figure className="q" key={d.nome}>
                  <p>“{d.texto}”</p>
                  <footer><span>{d.nome}</span><span className="stars" aria-label="5 estrelas">★★★★★</span></footer>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="duvidas">
        <div className="wrap">
          <div className="sec-head"><h2 className="mega">dúvidas<br /><em>frequentes.</em></h2></div>
          <div className="faq">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </div>
      </section>

      <section className="fim">
        <div className="wrap">
          <h2 className="mega">seu próximo plantão<br /><em>começa mais seguro.</em></h2>
          <p>Escolha o anual, com {BONUS_ANUAL_TOTAL} em bônus{podeTestar ? ", ou comece pelo teste grátis de 7 dias" : ""}.</p>
          <div className="row">
            <Link className="btn btn-ink btn-big" href="/checkout?plano=anual">Assinar o anual · R$ 33,33/mês <Seta /></Link>
            {podeTestar && <Link className="btn btn-line" href={testeHref("planos-rodape")}>Testar grátis por 7 dias</Link>}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
