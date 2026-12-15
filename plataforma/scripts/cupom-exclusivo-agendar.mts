// Campanha do cupom exclusivo (dez/26). Rodar a partir de plataforma/:
//   npx tsx --env-file=.env --env-file=.env.local scripts/cupom-exclusivo-agendar.mts <dry|schedule> <1|2|3>
// dry (padrão): só conta, não envia nem grava. schedule: agenda no Brevo, só com ok de Lucas e Yan.
// E-mail 1 define os convidados. Os e-mails 2 e 3 vão para quem recebeu o 1 e ainda não
// assinou nem se descadastrou: agendar no próprio dia do envio, para a lista estar atual.
import { readFileSync } from "fs";
import { db } from "../lib/db";
import { unsubscribeUrl } from "../lib/brevo-queue";
import { OFERTAS } from "../lib/promocoes";
import { getExcludedEmails } from "../app/admin/_lib/excluded-emails";

const PREFIXO = OFERTAS.exclusivo.campanhaPrefixo!;
const EMAILS = {
  "1": { subject: "Um cupom de 50% no seu nome", at: "2026-12-17T09:00:00-03:00" },
  "2": { subject: "O que mudou no Rotina Clínica em dezembro", at: "2026-12-21T09:00:00-03:00" },
  "3": { subject: "Seu cupom termina hoje às 23h59", at: "2026-12-22T17:00:00-03:00" },
} as const;

const modo = process.argv[2] ?? "dry";
const n = (process.argv[3] ?? "1") as keyof typeof EMAILS;
if (!["dry", "schedule"].includes(modo) || !EMAILS[n]) throw new Error("Uso: <dry|schedule> <1|2|3>");
const { subject, at } = EMAILS[n];
const campanha = `${PREFIXO}_email${n}`;

async function brevo(method: string, path: string, body?: unknown) {
  for (let t = 0; ; t++) {
    const r = await fetch(`https://api.brevo.com/v3${path}`, {
      method,
      headers: { "api-key": process.env.BREVO_API_KEY ?? "", "content-type": "application/json", accept: "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    // Só repete leitura: um POST repetido poderia duplicar o e-mail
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

// Quem nunca pode receber: descadastrados, inválidos, internos, embaixadores e cortesias
const fora = new Set((await getExcludedEmails()).map((e) => e.toLowerCase()));
for (let offset = 0; ; offset += 1000) {
  const l = (await brevo("GET", `/contacts?limit=1000&offset=${offset}`)).contacts ?? [];
  for (const c of l) if (c.emailBlacklisted && c.email) fora.add(c.email.toLowerCase());
  if (l.length < 1000) break;
}
for (const ev of ["hardBounces", "blocked", "unsubscribed", "spam"]) for (const e of await eventos(ev)) fora.add(e);

const agora = new Date();
const users = await db.user.findMany({
  select: { email: true, role: true, anonymizedAt: true, trialEndsAt: true, subscription: { select: { status: true, currentPeriodEnd: true } } },
});
// Período pago ainda vigente conta como assinante, mesmo com a renovação cancelada
for (const u of users) {
  const vigente = !!u.subscription && u.subscription.currentPeriodEnd > agora;
  const emTeste = !!u.trialEndsAt && u.trialEndsAt > agora;
  if (u.role !== "CUSTOMER" || u.anonymizedAt || vigente || emTeste) fora.add(u.email.toLowerCase());
}

let publico: string[];
if (n === "1") {
  const contas = new Set(users.map((u) => u.email.toLowerCase()));
  const abriu = await eventos("opened");
  const leads = (await db.lead.findMany({ select: { email: true } })).map((l) => l.email.trim().toLowerCase());
  publico = [...contas, ...leads.filter((e) => e.includes("@") && !contas.has(e) && abriu.has(e))];
} else {
  publico = (await db.brevoQueueSent.findMany({ where: { campaignId: `${PREFIXO}_email1` }, select: { email: true } })).map((x) => x.email);
}
const ja = new Set((await db.brevoQueueSent.findMany({ where: { campaignId: campanha }, select: { email: true } })).map((x) => x.email));
const enviar = [...new Set(publico)].filter((e) => !fora.has(e) && !ja.has(e));
console.log({ email: n, assunto: subject, quando: at, agendadosAntes: ja.size, aAgendar: enviar.length });
if (enviar.length > 290) throw new Error("Passa do limite de 300 por dia do Brevo: nada foi enviado.");

if (modo === "schedule") {
  if (new Date(at) <= agora) throw new Error("O horário deste envio já passou: nada foi enviado.");
  if (n === "1") {
    const cupom = await db.coupon.findUnique({ where: { code: OFERTAS.exclusivo.couponCode } });
    if (!cupom?.active) throw new Error("O cupom ainda não existe neste banco: crie antes de enviar.");
  }
  const html = readFileSync(`../marketing/email-cupom-${n}-dez26.html`, "utf8").replace(/<!--[\s\S]*?-->\n?/, "");
  let ok = 0;
  const erros = new Set<string>();
  for (const e of enviar) {
    const unsub = unsubscribeUrl(e);
    try {
      await brevo("POST", "/smtp/email", {
        to: [{ email: e }],
        sender: { name: "Lucas e Yan | Rotina Clínica", email: "contato@rotinaclinica.com" },
        replyTo: { email: "contato@rotinaclinica.com", name: "Lucas e Yan" },
        subject,
        htmlContent: html.replaceAll("{{unsubscribe}}", unsub),
        tags: [campanha],
        scheduledAt: at,
        headers: {
          "List-Unsubscribe": `<${unsub}>, <mailto:contato@rotinaclinica.com?subject=descadastrar>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      });
      await db.brevoQueueSent.create({ data: { campaignId: campanha, email: e } });
      ok++;
    } catch (err) {
      erros.add(err instanceof Error ? err.message : String(err));
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  console.log({ agendados: ok, falhas: enviar.length - ok, erros: [...erros] });
}
process.exit(0);
