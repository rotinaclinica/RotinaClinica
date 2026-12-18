import { ofertaPorCupom } from "@/lib/promocoes";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Resend } from "resend";
import { dripHtml2, dripHtml7 } from "@/lib/emails/drip";
import { onboardingD1, onboardingD3, onboardingD6, checkoutRecovery1, checkoutRecovery2, trialD1, trialD2, trialD4, trialD5, trialD5Cartao, trialEnded, trialAfter3, inativoReativacao, seuMes, ofertaAnualMensalista, resumoSemanal, type UsoDoMes } from "@/lib/emails/retencao";
import { logError } from "@/lib/error-logger";
import { addToBrevoList, BREVO_LIST_TRIAL_EXPIRED } from "@/lib/brevo-queue";
import { ADMIN_TEST_EMAILS } from "@/app/admin/_lib/excluded-emails";
import { getTrialProgress } from "@/lib/subscription";
import { cobrancaDoTeste, formatarDataCobranca } from "@/lib/teste-cartao";
import { pausaAtiva, formatarData } from "@/lib/retencao";
import { NOVIDADES } from "@/lib/novidades";
import { calculadorasLista } from "@/lib/calculadoras-lista";
import { VIDEOS } from "@/lib/casos-data";
import { unsubscribeToken } from "@/lib/brevo-queue";

export const maxDuration = 60;

const resend = new Resend(process.env.RESEND_API_KEY ?? "re_placeholder");
const FROM = "Rotina Clínica <contato@rotinaclinica.com>";

const STEPS: { step: number; minHours: number; maxHours: number; subject: string; html: (n: string) => string }[] = [
  {
    step: 2,
    minHours: 48,
    maxHours: 72,
    subject: "Seus 7 dias grátis ainda estão esperando por você",
    html: dripHtml2,
  },
  {
    step: 7,
    minHours: 168,
    maxHours: 192,
    subject: "Última mensagem — queremos que você faça parte",
    html: dripHtml7,
  },
];

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = Date.now();
  const results: Record<number, { sent: number; failed: number }> = {};

  for (const { step, minHours, maxHours, subject, html } of STEPS) {
    const from = new Date(now - maxHours * 60 * 60 * 1000);
    const to   = new Date(now - minHours * 60 * 60 * 1000);

    const users = await db.user.findMany({
      where: {
        createdAt: { gte: from, lte: to },
        subscription: null,
        trialStartedAt: null, // quem está/esteve em teste recebe a sequência própria do teste
        // Quem abandonou o checkout já recebe a recuperação (301/303) — não duplica
        emailDrips: { none: { step: { in: [step, 301] } } },
      },
      select: { id: true, email: true, name: true },
    });

    let sent = 0;
    let failed = 0;

    for (const user of users) {
      try {
        await resend.emails.send({
          from: FROM,
          to: user.email,
          subject,
          html: html(user.name ?? ""),
        });
        await db.emailDrip.create({ data: { userId: user.id, step } });
        sent++;
      } catch {
        failed++;
      }
    }

    results[step] = { sent, failed };
  }

  const onboarding = await sendOnboarding(now);
  const recovery = await sendCheckoutRecovery(now);
  const trial = await sendTrialEmails(now);
  const inactive = await sendInactiveNudge(now);
  const seuMesOut = await sendSeuMes(now);
  const anualOut = await sendOfertaAnual(now);
  const semanal = await sendResumoSemanal(now);

  return NextResponse.json({ results, onboarding, recovery, trial, inactive, seuMes: seuMesOut, ofertaAnual: anualOut, semanal });
}

// Etapas registradas em EmailDrip (userId+step único → cada uma sai uma vez por usuário)
const ONBOARDING_STEPS = [
  { step: 101, day: 1, subject: "Seu primeiro plantão com o Rotina Clínica" },
  { step: 103, day: 3, subject: "" }, // assunto depende de já ter acessado
  { step: 106, day: 6, subject: "Deixe a plataforma com a sua cara" },
];
const RECOVERY_STEPS = [
  { step: 301, day: 1, subject: "Sua assinatura ficou pela metade" },
  { step: 303, day: 3, subject: "Ainda dá tempo de concluir sua assinatura" },
];

const HOUR = 60 * 60 * 1000;
// Cron diário: janela de 24h centrada no dia-alvo, para nenhum usuário escapar
const dayWindow = (now: number, day: number) => ({
  gte: new Date(now - (day * 24 + 12) * HOUR),
  lt: new Date(now - (day * 24 - 12) * HOUR),
});

const realCustomer = { role: "CUSTOMER" as const, isCourtesy: false, anonymizedAt: null };

// Onboarding de novos assinantes: D1, D3 (com variação p/ quem nunca entrou) e D6
async function sendOnboarding(now: number) {
  const out: Record<number, { sent: number; failed: number }> = {};

  for (const { step, day, subject } of ONBOARDING_STEPS) {
    const orders = await db.order.findMany({
      where: {
        status: "PAID",
        paidAt: dayWindow(now, day),
        items: { some: { product: { type: "SUBSCRIPTION" } } },
        user: { ...realCustomer, emailDrips: { none: { step } } },
      },
      select: { paidAt: true, user: { select: { id: true, email: true, name: true } } },
    });

    let sent = 0;
    let failed = 0;
    const seen = new Set<string>();
    for (const { paidAt, user } of orders) {
      if (seen.has(user.id)) continue;
      seen.add(user.id);
      // Só a primeira assinatura: renovação não recebe "boas-vindas"
      const anteriores = await db.order.count({
        where: { userId: user.id, status: "PAID", paidAt: { lt: paidAt ?? undefined }, items: { some: { product: { type: "SUBSCRIPTION" } } } },
      });
      if (anteriores > 0) continue;
      const firstName = (user.name ?? "").trim().split(/\s+/)[0] ?? "";
      try {
        let html: string;
        let subj = subject;
        if (step === 101) html = onboardingD1(firstName);
        else if (step === 106) html = onboardingD6(firstName);
        else {
          const acessos = await db.pageView.count({ where: { userId: user.id, createdAt: { gte: paidAt ?? undefined }, path: { not: "/checkout" } } });
          html = onboardingD3(firstName, acessos > 0);
          subj = acessos > 0 ? "Você ainda não viu tudo o que tem aqui" : "Seu acesso ao Rotina Clínica está esperando por você";
        }
        await resend.emails.send({ from: FROM, to: user.email, subject: subj, html });
        await db.emailDrip.create({ data: { userId: user.id, step } });
        sent++;
      } catch (err) {
        failed++;
        await logError({ route: "/api/cron/drip-emails#onboarding", method: "GET", error: err });
      }
    }
    out[step] = { sent, failed };
  }
  return out;
}

// Checkout de assinatura iniciado e não pago: lembretes em D1 e D3
async function sendCheckoutRecovery(now: number) {
  const out: Record<number, { sent: number; failed: number }> = {};

  for (const { step, day, subject } of RECOVERY_STEPS) {
    const orders = await db.order.findMany({
      where: {
        status: { in: ["PENDING", "EXPIRED", "FAILED"] },
        NOT: { paymentMethod: "teste_cartao" }, // teste grátis com cartão tem e-mails próprios
        createdAt: dayWindow(now, day),
        items: { some: { product: { type: "SUBSCRIPTION" } } },
        user: { ...realCustomer, emailDrips: { none: { step } } },
      },
      orderBy: { createdAt: "desc" },
      select: {
        createdAt: true,
        couponCode: true,
        items: { select: { product: { select: { slug: true, type: true } } } },
        user: { select: { id: true, email: true, name: true } },
      },
    });

    let sent = 0;
    let failed = 0;
    const seen = new Set<string>();
    for (const o of orders) {
      if (seen.has(o.user.id)) continue;
      seen.add(o.user.id);

      // Já assinou por outro pedido (ex.: tentou Pix, depois pagou no cartão)?
      const [pagouDepois, vigente] = await Promise.all([
        db.order.count({ where: { userId: o.user.id, status: "PAID", createdAt: { gte: o.createdAt } } }),
        db.subscription.count({ where: { userId: o.user.id, status: "ACTIVE", currentPeriodEnd: { gt: new Date(now) } } }),
      ]);
      if (pagouDepois > 0 || vigente > 0) continue;

      const slug = o.items.find((i) => i.product.type === "SUBSCRIPTION")?.product.slug;
      const plano = slug === "assinatura-anual" ? "anual" : "mensal";
      const firstName = (o.user.name ?? "").trim().split(/\s+/)[0] ?? "";
      try {
        // Quem tentou com cupom volta para a mesma oferta (o checkout confere o prazo)
        const oferta = ofertaPorCupom(o.couponCode);
        const slugOferta = oferta?.ativa ? oferta.slug : "";
        const html = step === 301 ? checkoutRecovery1(firstName, plano, slugOferta) : checkoutRecovery2(firstName, plano, slugOferta);
        await resend.emails.send({ from: FROM, to: o.user.email, subject, html });
        await db.emailDrip.create({ data: { userId: o.user.id, step } });
        sent++;
      } catch (err) {
        failed++;
        await logError({ route: "/api/cron/drip-emails#recovery", method: "GET", error: err });
      }
    }
    out[step] = { sent, failed };
  }
  return out;
}

// Teste grátis: D1 (início), D2/D4 (ativação, só para quem usou pouco), D5 (faltam 2 dias),
// fim e 3 dias após o fim. "from" = referência da janela: início (trialStartedAt) ou fim (trialEndsAt).
// maxDias: a etapa só sai se a pessoa usou a plataforma em até N dias distintos no teste.
type TrialUso = Awaited<ReturnType<typeof getTrialProgress>>;
const TRIAL_STEPS: { step: number; from: "start" | "end"; day: number; subject: string; maxDias?: number; html: (n: string, uso: TrialUso) => string }[] = [
  { step: 401, from: "start", day: 1, subject: "Seu teste grátis do Rotina Clínica começou", html: trialD1 },
  { step: 402, from: "start", day: 2, subject: "Leve o Rotina Clínica para o seu próximo plantão", maxDias: 1, html: trialD2 },
  { step: 404, from: "start", day: 4, subject: "Ainda faltam 3 dias do seu teste grátis", maxDias: 2, html: trialD4 },
  { step: 405, from: "start", day: 5, subject: "Seu teste grátis termina em 2 dias", html: trialD5 },
  { step: 407, from: "end", day: 0, subject: "Seu teste grátis terminou", html: trialEnded },
  { step: 410, from: "end", day: 3, subject: "Sua aliada na prática clínica continua aqui", html: trialAfter3 },
];

async function sendTrialEmails(now: number) {
  const out: Record<number, { sent: number; failed: number }> = {};

  for (const { step, from, day, subject, maxDias, html } of TRIAL_STEPS) {
    // "fim" no dia 0: janela das últimas 24h após trialEndsAt
    const window = from === "end" && day === 0
      ? { gte: new Date(now - 24 * HOUR), lt: new Date(now) }
      : dayWindow(now, day);
    const users = await db.user.findMany({
      where: {
        ...realCustomer,
        ...(from === "start" ? { trialStartedAt: window } : { trialEndsAt: window }),
        emailDrips: { none: { step } },
      },
      select: { id: true, email: true, name: true, trialStartedAt: true },
    });

    let sent = 0;
    let failed = 0;
    for (const user of users) {
      // Já assinou: para a sequência
      const assinou = await db.subscription.count({ where: { userId: user.id, status: "ACTIVE", currentPeriodEnd: { gt: new Date(now) } } });
      if (assinou > 0) continue;
      // Teste com cartão com a 1ª cobrança ainda em processamento: não diz que o acesso acabou
      if ((step === 407 || step === 410) && (await cobrancaDoTeste(user.id))) continue;
      const uso = await getTrialProgress(user.id, user.trialStartedAt ?? new Date(now));
      if (maxDias != null && uso.dias > maxDias) continue; // já está usando: não precisa do empurrão
      const firstName = (user.name ?? "").trim().split(/\s+/)[0] ?? "";
      try {
        // Teste com cartão: o 5º dia avisa valor e data da cobrança e como cancelar
        const cobranca = step === 405 ? await cobrancaDoTeste(user.id) : null;
        const corpo = cobranca
          ? trialD5Cartao(firstName, { data: formatarDataCobranca(cobranca.data), valor: (cobranca.valorCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) })
          : html(firstName, uso);
        await resend.emails.send({ from: FROM, to: user.email, subject, html: corpo });
        await db.emailDrip.create({ data: { userId: user.id, step } });
        sent++;
        // Teste encerrado sem assinar: entra na lista de remarketing do Brevo
        if (step === 407) {
          await addToBrevoList(user.email, BREVO_LIST_TRIAL_EXPIRED, user.name).catch((err) =>
            logError({ route: "/api/cron/drip-emails#trial-brevo", method: "GET", error: err })
          );
        }
      } catch (err) {
        failed++;
        await logError({ route: "/api/cron/drip-emails#trial", method: "GET", error: err });
      }
    }
    out[step] = { sent, failed };
  }
  return out;
}

// Assinante vigente sem acesso há 10+ dias: um e-mail de reativação, no máximo
// 1 a cada 30 dias. Fica fora do onboarding (assinatura com 10+ dias).
const INACTIVE_STEP = 501;
const INACTIVE_DAYS = 10;

async function sendInactiveNudge(now: number) {
  const cutoff = new Date(now - INACTIVE_DAYS * 24 * HOUR);
  const subs = await db.subscription.findMany({
    where: {
      status: "ACTIVE",
      currentPeriodEnd: { gt: new Date(now) },
      createdAt: { lt: cutoff },
      user: {
        ...realCustomer,
        email: { notIn: ADMIN_TEST_EMAILS }, // contas dos fundadores e de teste
        OR: [{ lastSeenAt: null }, { lastSeenAt: { lt: cutoff } }],
        emailDrips: { none: { step: INACTIVE_STEP, sentAt: { gte: new Date(now - 30 * 24 * HOUR) } } },
      },
    },
    select: { user: { select: { id: true, email: true, name: true } } },
  });

  let sent = 0;
  let failed = 0;
  for (const { user } of subs) {
    const firstName = (user.name ?? "").trim().split(/\s+/)[0] ?? "";
    try {
      await resend.emails.send({
        from: FROM,
        to: user.email,
        subject: "Separamos 3 atalhos para o seu próximo plantão",
        html: inativoReativacao(firstName),
      });
      await db.emailDrip.upsert({
        where: { userId_step: { userId: user.id, step: INACTIVE_STEP } },
        create: { userId: user.id, step: INACTIVE_STEP },
        update: { sentAt: new Date(now) },
      });
      sent++;
    } catch (err) {
      failed++;
      await logError({ route: "/api/cron/drip-emails#inactive", method: "GET", error: err });
    }
  }
  return { [INACTIVE_STEP]: { sent, failed } };
}

// ── Retenção de assinantes ──────────────────────────────────────────────────
// 601: "Seu mês" 3 dias antes de cada renovação do mensal (no máximo 1 a cada 20 dias)
// 602: oferta do anual antes da 2ª renovação do mensal (uma vez por pessoa)
// 701: resumo semanal às segundas para assinantes; 799 = pediu para não receber
const STEP_SEU_MES = 601;
const STEP_OFERTA_ANUAL = 602;
const STEP_SEMANAL = 701;
const STEP_SEMANAL_SAIR = 799;
const DIA = 24 * HOUR;
const diaBrt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });

const mensalRecorrente = (now: number) => ({
  plan: "MONTHLY" as const,
  status: "ACTIVE" as const,
  asaasSubscriptionId: { not: null },
  cancelledAt: null,
  user: { ...realCustomer, email: { notIn: ADMIN_TEST_EMAILS } },
  currentPeriodEnd: { gt: new Date(now) },
});

function primeiroNome(name: string | null) {
  return (name ?? "").trim().split(/\s+/)[0] ?? "";
}

async function enviarRegistrando(userId: string, email: string, step: number, subject: string, html: string) {
  await resend.emails.send({ from: FROM, to: email, subject, html });
  await db.emailDrip.upsert({
    where: { userId_step: { userId, step } },
    create: { userId, step },
    update: { sentAt: new Date() },
  });
}

async function usoDoMes(userId: string, now: number): Promise<UsoDoMes> {
  const views = await db.pageView.findMany({
    where: { userId, createdAt: { gte: new Date(now - 30 * DIA) } },
    select: { path: true, createdAt: true },
  });
  const nomes = new Map(calculadorasLista.map((c) => [c.slug, c.nome]));
  const calcs = new Set<string>();
  const aulas = new Set<string>();
  const dias = new Set<string>();
  let buscas = 0, condutas = 0, evolucoes = 0;
  for (const v of views) {
    if (v.path.startsWith("/dashboard")) dias.add(diaBrt.format(v.createdAt));
    if (v.path === "/evento/busca/conduta") buscas++;
    else if (v.path.startsWith("/dashboard/prescricoes")) condutas++;
    else if (v.path.startsWith("/dashboard/evolucoes")) evolucoes++;
    const calc = v.path.match(/^\/dashboard\/calculadoras\/([^/?]+)/);
    if (calc) calcs.add(nomes.get(calc[1]) ?? calc[1]);
    if (/^\/dashboard\/cursos\/[^/]+\/[^/]+/.test(v.path) || /^\/dashboard\/cursos\/\d+/.test(v.path)) aulas.add(v.path);
  }
  return { dias: dias.size, buscas, condutas, evolucoes, calculadoras: [...calcs], aulas: aulas.size };
}

function novidadesDesde(desde: number) {
  const corte = diaBrt.format(new Date(desde));
  const site = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.rotinaclinica.com";
  return NOVIDADES.filter((n) => n.data >= corte).map((n) => ({ titulo: n.titulo, href: `${site}${n.href}` }));
}

async function sendSeuMes(now: number) {
  const subs = await db.subscription.findMany({
    where: {
      ...mensalRecorrente(now),
      currentPeriodEnd: { gte: new Date(now + 2 * DIA), lt: new Date(now + 3 * DIA) },
      user: { ...realCustomer, email: { notIn: ADMIN_TEST_EMAILS }, emailDrips: { none: { step: STEP_SEU_MES, sentAt: { gte: new Date(now - 20 * DIA) } } } },
    },
    select: { currentPeriodEnd: true, user: { select: { id: true, email: true, name: true } } },
  });
  let sent = 0, failed = 0;
  const novidades = novidadesDesde(now - 30 * DIA);
  for (const s of subs) {
    if (await pausaAtiva(s.user.id)) continue;
    try {
      const uso = await usoDoMes(s.user.id, now);
      const subject = uso.dias >= 2 ? "Seu mês no Rotina Clínica" : "Seu próximo plantão com o Rotina Clínica";
      await enviarRegistrando(s.user.id, s.user.email, STEP_SEU_MES, subject, seuMes(primeiroNome(s.user.name), uso, formatarData(s.currentPeriodEnd), novidades));
      sent++;
    } catch (err) {
      failed++;
      await logError({ route: "/api/cron/drip-emails#seu-mes", method: "GET", error: err });
    }
  }
  return { sent, failed };
}

async function sendOfertaAnual(now: number) {
  const subs = await db.subscription.findMany({
    where: {
      ...mensalRecorrente(now),
      currentPeriodEnd: { gte: new Date(now + 5 * DIA), lt: new Date(now + 6 * DIA) },
      user: { ...realCustomer, email: { notIn: ADMIN_TEST_EMAILS }, emailDrips: { none: { step: STEP_OFERTA_ANUAL } } },
    },
    select: { createdAt: true, currentPeriodEnd: true, user: { select: { id: true, email: true, name: true } } },
  });
  let sent = 0, failed = 0;
  for (const s of subs) {
    // Só antes da 2ª renovação em diante (a 1ª renovação recebe o "Seu mês")
    if (s.currentPeriodEnd.getTime() - s.createdAt.getTime() < 55 * DIA) continue;
    if (await pausaAtiva(s.user.id)) continue;
    try {
      await enviarRegistrando(s.user.id, s.user.email, STEP_OFERTA_ANUAL, "Quer pagar menos e ganhar R$ 541 em bônus?", ofertaAnualMensalista(primeiroNome(s.user.name), formatarData(s.currentPeriodEnd)));
      sent++;
    } catch (err) {
      failed++;
      await logError({ route: "/api/cron/drip-emails#oferta-anual", method: "GET", error: err });
    }
  }
  return { sent, failed };
}

async function sendResumoSemanal(now: number) {
  // Só às segundas (horário de Brasília); o cron roda 1x por dia
  const semana = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short" }).format(new Date(now));
  if (semana !== "Mon") return { sent: 0, failed: 0, skipped: "não é segunda" };

  const subs = await db.subscription.findMany({
    where: {
      status: "ACTIVE",
      currentPeriodEnd: { gt: new Date(now) },
      user: {
        ...realCustomer,
        email: { notIn: ADMIN_TEST_EMAILS },
        AND: [
          { emailDrips: { none: { step: STEP_SEMANAL, sentAt: { gte: new Date(now - 6 * DIA) } } } },
          { emailDrips: { none: { step: STEP_SEMANAL_SAIR } } },
        ],
      },
    },
    take: 80, // limite diário do Resend: o resto sai no próximo ciclo
    select: { user: { select: { id: true, email: true, name: true } } },
  });
  if (subs.length === 0) return { sent: 0, failed: 0 };

  const site = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.rotinaclinica.com";
  const n = Math.floor(now / (7 * DIA));
  const calc = calculadorasLista[n % calculadorasLista.length];
  const video = VIDEOS.length ? VIDEOS[n % VIDEOS.length] : null;
  const conteudo = {
    novidades: novidadesDesde(now - 7 * DIA),
    calculadora: { titulo: calc.nome, desc: calc.descricao, href: `${site}/dashboard/calculadoras/${calc.slug}` },
    caso: video ? { titulo: video.titulo, href: `${site}/dashboard/casos?video=${video.id}` } : null,
  };

  let sent = 0, failed = 0;
  for (const s of subs) {
    const sair = `${site}/api/resumo-semanal/sair?e=${encodeURIComponent(s.user.email.toLowerCase())}&t=${unsubscribeToken(s.user.email.toLowerCase())}`;
    try {
      await enviarRegistrando(s.user.id, s.user.email, STEP_SEMANAL, "Sua semana no Rotina Clínica", resumoSemanal(primeiroNome(s.user.name), conteudo, sair));
      sent++;
    } catch (err) {
      failed++;
      await logError({ route: "/api/cron/drip-emails#semanal", method: "GET", error: err });
    }
  }
  return { sent, failed };
}
