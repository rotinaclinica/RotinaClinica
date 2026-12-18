// Campanha de Natal 2026. Rodar a partir de plataforma/:
//   npx tsx --env-file=.env --env-file=.env.local scripts/natal-agendar.mts <dry|schedule> <email> [AAAA-MM-DDTHH:MM]
// dry (padrão): só conta, não envia nem grava. schedule: envia/agenda no Brevo, só com ok de Lucas e Yan.
// Sem horário, envia agora. Cada rodada manda no máximo 290 (limite de 300/dia do Brevo), dos mais
// quentes para os mais frios; rodar de novo em outro dia manda os próximos, sem repetir ninguém.
//
// Dois públicos, com e-mails diferentes:
//   anual: já tem conta e já testou ou já assinou (não pode testar de novo) → anual com 14 meses
//   teste: nunca testou (lead sem conta ou conta sem teste) → 7 dias grátis
// Fora: assinatura vigente, teste em andamento, descadastrados, inválidos, internos, embaixadores,
// cortesias e, até 22/12, quem está na campanha do EXCLUSIVO50 (entra no e-mail 2 de Natal).
import { readFileSync } from "fs";
import { db } from "../lib/db";
import { unsubscribeUrl } from "../lib/brevo-queue";
import { getExcludedEmails } from "../app/admin/_lib/excluded-emails";

const EMAILS = {
  "1": {
    anual: { subject: "Natal no Rotina Clínica: 14 meses pelo preço de 12", arquivo: "email-natal-1-anual.html" },
    teste: { subject: "Seu presente de Natal: 7 dias grátis no Rotina Clínica", arquivo: "email-natal-1-teste.html" },
  },
} as const;
const LIMITE = 290;

const modo = process.argv[2] ?? "dry";
const n = (process.argv[3] ?? "1") as keyof typeof EMAILS;
const quando = process.argv[4] ? new Date(`${process.argv[4]}:00-03:00`) : null;
if (!["dry", "schedule"].includes(modo) || !EMAILS[n]) throw new Error("Uso: <dry|schedule> <1> [AAAA-MM-DDTHH:MM]");
const campanha = (seg: "anual" | "teste") => `natal26_email${n}_${seg}`;

async function brevo(method: string, path: string, body?: unknown) {
  for (let t = 0; ; t++) {
    const r = await fetch(`https://api.brevo.com/v3${path}`, {
      method,
      headers: { "api-key": process.env.BREVO_API_KEY ?? "", "content-type": "application/json", accept: "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (r.status === 429 && method === "GET" && t < 4) { await new Promise((s) => setTimeout(s, 15_000)); continue; }
    const txt = await r.text();
    if (!r.ok) throw new Error(`Brevo ${r.status}: ${txt.slice(0, 150)}`);
    return txt ? JSON.parse(txt) : {};
  }
}
async function eventos(event: string) {
  const s = new Set<string>();
  for (let offset = 0; ; offset += 2500) {
    const l = (await brevo("GET", `/smtp/statistics/events?event=${event}&days=90&limit=2500&offset=${offset}`)).events ?? [];
    for (const e of l) s.add(e.email.toLowerCase());
    if (l.length < 2500) return s;
  }
}

const fora = new Set((await getExcludedEmails()).map((e) => e.toLowerCase()));
for (let offset = 0; ; offset += 1000) {
  const l = (await brevo("GET", `/contacts?limit=1000&offset=${offset}`)).contacts ?? [];
  for (const c of l) if (c.emailBlacklisted && c.email) fora.add(c.email.toLowerCase());
  if (l.length < 1000) break;
}
for (const ev of ["hardBounces", "blocked", "unsubscribed", "spam"]) for (const e of await eventos(ev)) fora.add(e);

const agora = new Date();
if (agora < new Date("2026-12-23T03:00:00Z")) {
  for (const x of await db.brevoQueueSent.findMany({ where: { campaignId: { startsWith: "cupom_exclusivo_dez26" } }, select: { email: true } }))
    fora.add(x.email.toLowerCase());
}

const users = await db.user.findMany({
  select: {
    email: true, role: true, anonymizedAt: true, trialStartedAt: true, trialEndsAt: true, lastSeenAt: true, createdAt: true,
    subscription: { select: { currentPeriodEnd: true } },
    orders: { where: { status: "PAID" }, select: { id: true }, take: 1 },
  },
});
const abriu = await eventos("opened");
const clicou = await eventos("clicks");

type Alvo = { email: string; seg: "anual" | "teste"; prioridade: number };
const alvos = new Map<string, Alvo>();
for (const u of users) {
  const e = u.email.toLowerCase();
  const vigente = !!u.subscription && u.subscription.currentPeriodEnd > agora;
  const emTeste = !!u.trialEndsAt && u.trialEndsAt > agora;
  if (u.role !== "CUSTOMER" || u.anonymizedAt || vigente || emTeste || fora.has(e) || !e.includes("@")) continue;
  const jaConhece = !!u.trialStartedAt || !!u.subscription || u.orders.length > 0;
  // prioridade: 0 = mais quente
  const prioridade = clicou.has(e) ? 0 : abriu.has(e) || (u.lastSeenAt && u.lastSeenAt > new Date(+agora - 90 * 864e5)) ? 1 : 2;
  alvos.set(e, { email: e, seg: jaConhece ? "anual" : "teste", prioridade });
}
for (const l of await db.lead.findMany({ select: { email: true } })) {
  const e = l.email.trim().toLowerCase();
  if (!e.includes("@") || alvos.has(e) || fora.has(e) || users.some((u) => u.email.toLowerCase() === e)) continue;
  alvos.set(e, { email: e, seg: "teste", prioridade: clicou.has(e) ? 1 : abriu.has(e) ? 2 : 3 });
}

const ja = new Set(
  (await db.brevoQueueSent.findMany({ where: { campaignId: { startsWith: `natal26_email${n}_` } }, select: { email: true } })).map((x) => x.email.toLowerCase())
);
const fila = [...alvos.values()].filter((a) => !ja.has(a.email)).sort((a, b) => a.prioridade - b.prioridade || (a.seg === "anual" ? -1 : 1));
const lote = fila.slice(0, LIMITE);
const conta = (l: Alvo[]) => ({
  anual: l.filter((a) => a.seg === "anual").length,
  teste: l.filter((a) => a.seg === "teste").length,
  porPrioridade: [0, 1, 2, 3].map((p) => l.filter((a) => a.prioridade === p).length),
});
console.log({ email: n, quando: quando?.toISOString() ?? "agora", jaEnviados: ja.size, publicoTotal: conta(fila), desteLote: conta(lote) });

if (modo === "schedule") {
  if (quando && quando <= agora) throw new Error("O horário já passou: nada foi enviado.");
  const html = {
    anual: readFileSync(`../marketing/${EMAILS[n].anual.arquivo}`, "utf8").replace(/<!--[\s\S]*?-->\n?/, ""),
    teste: readFileSync(`../marketing/${EMAILS[n].teste.arquivo}`, "utf8").replace(/<!--[\s\S]*?-->\n?/, ""),
  };
  let ok = 0;
  const erros = new Set<string>();
  for (const a of lote) {
    const unsub = unsubscribeUrl(a.email);
    try {
      await brevo("POST", "/smtp/email", {
        to: [{ email: a.email }],
        sender: { name: "Lucas e Yan | Rotina Clínica", email: "contato@rotinaclinica.com" },
        replyTo: { email: "contato@rotinaclinica.com", name: "Lucas e Yan" },
        subject: EMAILS[n][a.seg].subject,
        htmlContent: html[a.seg].replaceAll("{{unsubscribe}}", unsub),
        tags: [campanha(a.seg)],
        ...(quando ? { scheduledAt: quando.toISOString() } : {}),
        headers: {
          "List-Unsubscribe": `<${unsub}>, <mailto:contato@rotinaclinica.com?subject=descadastrar>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      });
      await db.brevoQueueSent.create({ data: { campaignId: campanha(a.seg), email: a.email } });
      ok++;
    } catch (err) {
      erros.add(err instanceof Error ? err.message : String(err));
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  console.log({ enviados: ok, falhas: lote.length - ok, erros: [...erros] });
}
process.exit(0);
