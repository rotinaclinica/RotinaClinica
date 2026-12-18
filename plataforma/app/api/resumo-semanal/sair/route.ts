import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyUnsubscribeToken } from "@/lib/brevo-queue";

// Sair do resumo semanal (EmailDrip 799). GET só confirma, para scanners de link
// não descadastrarem ninguém; POST grava. E-mails da conta continuam chegando.
const STEP_SEMANAL_SAIR = 799;

function page(title: string, body: string, status = 200) {
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Rotina Clínica</title></head>
<body style="margin:0;background:#f3f4f6;font-family:Arial,sans-serif;color:#111827">
<div style="max-width:440px;margin:48px auto;padding:32px 24px;background:#fff;border-radius:12px;text-align:center">
<p style="margin:0 0 8px;font-size:13px;color:#6b7280;letter-spacing:.04em;text-transform:uppercase">Rotina Clínica</p>
<h1 style="margin:0 0 16px;font-size:20px">${title}</h1>${body}</div></body></html>`;
  return new NextResponse(html, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

function params(req: NextRequest) {
  const e = (req.nextUrl.searchParams.get("e") ?? "").trim().toLowerCase();
  const t = req.nextUrl.searchParams.get("t") ?? "";
  return { e, t, valid: !!e && !!t && verifyUnsubscribeToken(e, t) };
}

const invalido = () => page("Link inválido", `<p style="color:#4b5563;line-height:1.5">Responda o e-mail do resumo com "parar" que removemos você.</p>`, 400);

export async function GET(req: NextRequest) {
  const { e, t, valid } = params(req);
  if (!valid) return invalido();
  return page(
    "Parar o resumo semanal",
    `<p style="color:#4b5563;line-height:1.5">Você deixará de receber o resumo semanal. Avisos da sua assinatura continuam chegando.</p>
<form method="post" action="/api/resumo-semanal/sair?e=${encodeURIComponent(e)}&t=${encodeURIComponent(t)}"><button type="submit" style="margin-top:16px;padding:12px 24px;background:#1e3a8a;color:#fff;border:0;border-radius:8px;font-size:15px;cursor:pointer">Confirmar</button></form>`
  );
}

export async function POST(req: NextRequest) {
  const { e, valid } = params(req);
  if (!valid) return invalido();
  const user = await db.user.findFirst({ where: { email: { equals: e, mode: "insensitive" } }, select: { id: true } });
  if (user) {
    await db.emailDrip.upsert({
      where: { userId_step: { userId: user.id, step: STEP_SEMANAL_SAIR } },
      create: { userId: user.id, step: STEP_SEMANAL_SAIR },
      update: {},
    });
  }
  return page("Pronto", `<p style="color:#4b5563;line-height:1.5">Você não vai mais receber o resumo semanal.</p>`);
}
