import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasBlockingSubscription } from "@/lib/subscription";
import { redirect } from "next/navigation";
import Link from "next/link";
import CheckoutButton from "./CheckoutButton";
import PageTracker from "@/app/dashboard/_components/PageTracker";
import QuickSignup from "./QuickSignup";
import AnonCheckoutTracker from "./AnonCheckoutTracker";
import OfferVisitTracker from "@/app/_components/OfferVisitTracker";
import OfferCountdown from "./OfferCountdown";
import { ofertaPorSlug, janelaBonusAnual, BONUS_ANUAL } from "@/lib/promocoes";
import { pixMensalRecorrente } from "@/lib/payments/asaas";
import { motivoCupomRecusado, MENSAGEM_CUPOM } from "@/lib/cupom-exclusivo";
import { BONUS_ANUAL_ITENS, BONUS_ANUAL_TOTAL } from "@/lib/bonus-anual";
import { prescricoesMeta } from "@/lib/prescricoes-meta";
import { evolucoesMeta } from "@/lib/evolucoes-meta";
import { calculadorasLista } from "@/lib/calculadoras-lista";
import "@/app/_components/site27/rc27.css";

const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const PLANS = {
  anual:  { slug: "assinatura-anual",  label: "Plano Anual",   price: "R$ 33,33/mês",  detail: "R$ 400/ano · acesso por 12 meses" },
  mensal: { slug: "assinatura-mensal", label: "Plano Mensal",  price: "R$ 39,90/mês", detail: "Cancele quando quiser" },
} as const;

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ plano?: string; oferta?: string; simular?: string }>;
}) {
  const { plano, oferta: ofertaParam, simular } = await searchParams;
  const plan = PLANS[plano as keyof typeof PLANS];

  if (!plan) redirect("/assinatura");

  // Visitante sem conta não é mais mandado ao login: cria a conta aqui mesmo
  // (nome, e-mail e senha) e a página recarrega já logada, com o pagamento.
  const session = await auth();
  const userId = session?.user?.id ?? null;

  const [product, userProfile, existing] = await Promise.all([
    db.product.findUnique({ where: { slug: plan.slug, active: true }, select: { id: true, priceCents: true } }),
    userId ? db.user.findUnique({ where: { id: userId }, select: { email: true, cpf: true, phone: true, cep: true } }) : null,
    userId ? db.subscription.findUnique({ where: { userId }, select: { status: true, asaasSubscriptionId: true, currentPeriodEnd: true } }) : null,
  ]);

  if (!product) redirect("/assinatura");

  // Oferta por link (?oferta=blackweek): só vale com o cupom ativo, no prazo e
  // válido para este produto. O desconto de verdade é recalculado no servidor.
  const oferta = ofertaPorSlug(ofertaParam);
  const coupon = oferta
    ? await db.coupon.findUnique({
        where: { code: oferta.couponCode },
        select: { active: true, expiresAt: true, discountType: true, discountValue: true, maxUses: true, usedCount: true, products: { select: { slug: true } } },
      })
    : null;
  const noPrazo =
    oferta && coupon && coupon.active &&
    (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
    (!coupon.maxUses || coupon.usedCount < coupon.maxUses)
      ? { oferta, coupon }
      : null;
  // Cupom de campanha: logado com outro e-mail (ou já usou) vê o preço normal e o motivo
  const recusa = noPrazo && userId && userProfile
    ? await motivoCupomRecusado(noPrazo.oferta.couponCode, { id: userId, email: userProfile.email })
    : null;
  const ofertaValida = recusa ? null : noPrazo;
  const cobre = (slug: string) =>
    !!ofertaValida && (ofertaValida.coupon.products.length === 0 || ofertaValida.coupon.products.some((p) => p.slug === slug));
  const promo = cobre(plan.slug) ? ofertaValida : null;
  // Identidade preta/amarela só na Black Week; as outras ofertas usam as cores da marca
  const bw = promo?.oferta.slug === "blackweek";
  const descontoDe = (cents: number, slug: string) =>
    !ofertaValida || !cobre(slug) ? 0 : Math.min(cents, ofertaValida.coupon.discountType === "PERCENT" ? Math.round((cents * ofertaValida.coupon.discountValue) / 100) : ofertaValida.coupon.discountValue);
  const finalCents = product.priceCents - descontoDe(product.priceCents, plan.slug);
  // Mantém a oferta ao trocar de plano, mesmo que ela só valha para um deles
  const ofQs = ofertaValida ? `&oferta=${ofertaValida.oferta.slug}` : "";
  const pct = promo?.coupon.discountType === "PERCENT" ? promo.coupon.discountValue : null;
  if (userId) {
    // Recorrente no cartão já renova sozinho; avulso pode renovar a qualquer momento
    if (existing?.status === "ACTIVE" && existing.asaasSubscriptionId) redirect("/dashboard");
    if (await hasBlockingSubscription(userId, plano === "anual" ? "ANNUAL" : "MONTHLY")) redirect("/dashboard");
  }

  const isMensal = plano === "mensal";
  // Bônus de sexta (27/11): anual com +2 meses. ?simular=sexta só fora de produção, para testar a tela.
  const agora = process.env.NODE_ENV !== "production" && simular === "sexta" ? new Date(BONUS_ANUAL.inicio) : new Date();
  const janelaBonus = isMensal ? null : janelaBonusAnual(agora);
  const bonusAnual = !!janelaBonus;
  const ciclos = promo?.oferta.ciclosMensal ?? 0;
  const head = !promo
    ? { label: plan.label, price: plan.price, detail: janelaBonus ? "R$ 400/ano · acesso por 14 meses" : plan.detail, de: null as string | null }
    : isMensal
      ? { label: `Plano Mensal · ${promo.oferta.nome}`, price: `${brl(finalCents)}/mês`, de: `${brl(product.priceCents)}/mês`,
          detail: `${pct ? `${pct}% off` : "Desconto"} nas ${ciclos} primeiras mensalidades. Depois, ${brl(product.priceCents)}/mês. Cancele quando quiser.` }
      : { label: `Plano Anual · ${promo.oferta.nome}`, price: `12x de ${brl(finalCents / 12)}`, de: `${brl(product.priceCents)} no ano`,
          detail: `${brl(finalCents)} no ano · Pix ou cartão em até 12x` };
  const anualFinal = 40000 - descontoDe(40000, "assinatura-anual");
  const mensalFinal = 3990 - descontoDe(3990, "assinatura-mensal");
  const promoAnual = cobre("assinatura-anual");
  const promoMensal = cobre("assinatura-mensal");
  const ciclosOferta = ofertaValida?.oferta.ciclosMensal ?? 0;
  const pctOferta = ofertaValida?.coupon.discountType === "PERCENT" ? ofertaValida.coupon.discountValue : null;

  // Renovação antecipada de quem paga avulso: o novo período soma ao fim do atual
  // (mesma regra dos webhooks), então mostramos as duas datas para evitar compra
  // duplicada por engano.
  const renewal =
    existing?.status === "ACTIVE" && existing.currentPeriodEnd > new Date()
      ? (() => {
          const novoFim = new Date(existing.currentPeriodEnd);
          novoFim.setDate(novoFim.getDate() + (isMensal ? 30 : 365 + (janelaBonus?.dias ?? 0)));
          const fmt = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" });
          return { atual: fmt(existing.currentPeriodEnd), novo: fmt(novoFim) };
        })()
      : null;

  const faq = [
    { q: "O acesso é imediato após o pagamento?", a: "Sim. Assim que o pagamento for confirmado, você já pode acessar toda a plataforma." },
    { q: "Funciona no celular?", a: "Sim. A plataforma funciona em qualquer dispositivo — celular, tablet ou computador." },
    ...(isMensal ? [{ q: "Posso cancelar quando quiser?", a: "Sim. Você pode cancelar sua assinatura a qualquer momento diretamente pela plataforma, sem burocracia." }] : []),
    { q: "Os e-books funcionam offline?", a: "Sim. Os e-books e materiais em PDF podem ser baixados e consultados sem conexão com a internet." },
    { q: "Para quem é a plataforma?", a: "Para médicos e estudantes de medicina que desejam evoluir na sua prática clínica através de conteúdos baseados em evidências e desenvolvidos por especialistas em Clínica Médica." },
    { q: "Novos conteúdos são adicionados?", a: "Sim. A plataforma está em constante evolução — novas prescrições, calculadoras, aulas e materiais são adicionados continuamente." },
  ];

  const resumoCorpo = (
    <>
      {bonusAnual && <span className="r-natal">{janelaBonus?.rotulo}</span>}
      {!isMensal && (
        <div className="r-bonus">
          <p>🎁 Bônus do anual · ficam com você para sempre</p>
          <ul>
            {BONUS_ANUAL_ITENS.map((b) => (
              <li key={b.titulo}><span>{b.titulo}<small>{b.detalhe}</small></span><s>{b.preco}</s></li>
            ))}
          </ul>
          <p className="obs">Mesmo se você não renovar, eles continuam na sua conta.</p>
        </div>
      )}
      <div className="r-inc">
        <ul className="check">
          <li>{prescricoesMeta.length} condutas com dose, via e diluição</li>
          <li>{evolucoesMeta.length} modelos de evolução e {calculadorasLista.length} calculadoras</li>
          <li>Casos clínicos novos toda semana</li>
          <li>Curso Destravando o Plantão e todos os ebooks</li>
        </ul>
      </div>
      <ul className="r-conf">
        <li>⚡ Acesso imediato após a confirmação do pagamento</li>
        {isMensal && <li>✕ Cancele quando quiser, direto pela plataforma</li>}
        {/* Renovação não tem garantia de 7 dias pelo site (só a primeira assinatura) */}
        {!renewal && <li>🛡️ Garantia de 7 dias: reembolso total sem perguntas</li>}
      </ul>
    </>
  );
  const faixa = promo && (
    <div className="r-faixa">
      <span>{bw ? `${promo.oferta.nome} · ${pct ? `${pct}% off` : "Oferta"}` : pct ? `Cupom de ${pct}%` : promo.oferta.nome}</span>
      <span style={{ fontVariantNumeric: "tabular-nums" }}>
        {promo.coupon.expiresAt
          ? <OfferCountdown endsAt={promo.coupon.expiresAt.toISOString()} fallback="Por tempo limitado" />
          : "Por tempo limitado"}
      </span>
    </div>
  );

  return (
    <div className="rc27 ck-page">
      {userId ? <PageTracker /> : <AnonCheckoutTracker />}
      {promo && <OfferVisitTracker slug={promo.oferta.slug} step="checkout" />}
      <div className="ck">
        {/* Resumo do pedido: coluna escura no computador, barra recolhível no celular */}
        <aside className={`resumo${bw ? " bw" : ""}`}>
          <div className="ck-top">
            <Link href="/" aria-label="Rotina Clínica">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo-branco-web.png" alt="Rotina Clínica" width={960} height={144} />
            </Link>
            <span className="seg">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
              Pagamento seguro
            </span>
          </div>
          <div className="resumo-in">
            <div className="r-mob-wrap">
              {faixa && <div className="r-mob-faixa">{faixa}</div>}
              {bonusAnual && <p className="r-mob-natal">{janelaBonus?.rotulo}</p>}
              <details className="r-mob">
                <summary>
                  <span><small>{head.label}</small><b>{head.price}</b></span>
                  <u>ver o que está incluído</u>
                </summary>
                <div className="r-body">
                  {head.de && <p className="r-de">{head.de}</p>}
                  <p className="r-det">{head.detail}</p>
                  {resumoCorpo}
                </div>
              </details>
            </div>
            <div className="r-full">
              {faixa}
              <p className="r-label">{head.label}</p>
              {head.de && <p className="r-de">{head.de}</p>}
              <p className="r-preco">{head.price}</p>
              <p className="r-det">{head.detail}</p>
              {resumoCorpo}
            </div>
          </div>
        </aside>

        <section className="form-side">
          <div className="card">
            {/* Troca de plano no próprio checkout: o anual fica sempre à vista */}
            <div className="planseg" role="group" aria-label="Escolha o plano">
              {[
                promoAnual
                  ? { id: "anual", nome: "Anual", valor: `${brl(anualFinal / 12)}/mês`, nota: `${brl(anualFinal)} no ano · Pix ou até 12x`, selo: pctOferta ? `${pctOferta}% off` : "Oferta" }
                  : { id: "anual", nome: "Anual", valor: "R$ 33,33/mês", nota: promoMensal ? "R$ 400 no ano · até 12x" : `Economize R$ 79 + ${BONUS_ANUAL_TOTAL} em bônus`, selo: promoMensal ? null : "Melhor valor" },
                promoMensal
                  ? { id: "mensal", nome: "Mensal", valor: `${brl(mensalFinal)}/mês`, nota: `Nos ${ciclosOferta} primeiros meses · cartão`, selo: pctOferta ? `${pctOferta}% off` : "Oferta" }
                  : { id: "mensal", nome: "Mensal", valor: "R$ 39,90/mês", nota: "Renova no cartão", selo: null },
              ].map((p) => (
                <Link key={p.id} href={`/checkout?plano=${p.id}${ofQs}`} aria-current={p.id === plano ? "true" : undefined}>
                  {p.selo && <i>{p.selo}</i>}
                  <small>{p.nome}</small>
                  <b>{p.valor}</b>
                  <span>{p.nota}</span>
                </Link>
              ))}
            </div>
            {/* Quem está no mensal: mostrar quanto economiza no anual (e que o Pix fica lá) */}
            {isMensal && !(promoMensal && !promoAnual) && (
              <Link href={`/checkout?plano=anual${ofQs}`} className="troca">
                💡 No <b>anual</b> você paga <b>{brl(anualFinal / 12)}/mês</b>, economiza{" "}
                <b>{brl(mensalFinal * ciclosOferta + 3990 * (12 - ciclosOferta) - anualFinal)}</b> no ano e ainda leva{" "}
                <b>{BONUS_ANUAL_TOTAL} em bônus</b> que ficam com você. <u>Trocar para o anual</u>
              </Link>
            )}
            {recusa && <div className="ck-msg ambar">{MENSAGEM_CUPOM[recusa]} Abaixo está o preço normal.</div>}
            {ofertaValida && !promo && (
              <div className="ck-msg ciano">
                Seu cupom vale só no plano mensal.{" "}
                <Link href={`/checkout?plano=mensal${ofQs}`} style={{ fontWeight: 800, textDecoration: "underline" }}>Usar o cupom</Link>
              </div>
            )}
            {renewal && (
              <div className="ck-msg verde">
                Você já tem acesso até <strong>{renewal.atual}</strong>. Este pagamento estende seu acesso até{" "}
                <strong>{renewal.novo}</strong>, sem perder nenhum dia.
                <span style={{ display: "block", marginTop: 4, fontSize: 12 }}>
                  No cartão, a renovação passa a ser automática e você não precisa mais se preocupar com o vencimento.
                </span>
              </div>
            )}
            {userId && (
              <p className="logado">Logado como <b>{session?.user?.email}</b></p>
            )}
            <div className="ck-body">
              {userId ? (
                <CheckoutButton
                  key={plano}
                  productId={product.id}
                  userCpf={userProfile?.cpf}
                  userPhone={userProfile?.phone}
                  userHasCep={!!userProfile?.cep}
                  plano={isMensal ? "mensal" : "anual"}
                  priceCents={finalCents}
                  couponCode={promo?.oferta.couponCode}
                  cardOnly={isMensal && !pixMensalRecorrente()}
                  mensalNote={
                    promo && isMensal
                      ? `Cobrança de ${brl(finalCents)} por mês nos ${ciclos} primeiros meses, renovada automaticamente; depois, ${brl(product.priceCents)} por mês.`
                      : undefined
                  }
                />
              ) : (
                <QuickSignup
                  plano={isMensal ? "mensal" : "anual"}
                  oferta={ofertaValida?.oferta.slug}
                  aviso={promo?.oferta.campanhaPrefixo ? "Use o mesmo e-mail que recebeu o convite: o cupom está ligado a ele." : undefined}
                />
              )}
            </div>
            <Link href="/assinatura" className="voltar">← Ver outros planos</Link>
          </div>

          <div className="faq ck-faq">
            {faq.map(({ q, a }) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
