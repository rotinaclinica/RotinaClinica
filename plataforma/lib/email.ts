import { Resend } from "resend";
import { escapeHtml } from "@/lib/escape";

const resend = new Resend(process.env.RESEND_API_KEY ?? "re_placeholder");
const FROM = "Rotina Clínica <contato@rotinaclinica.com>";

export async function sendPurchaseConfirmation({
  to,
  customerName,
  productTitle,
  productType,
  dashboardUrl,
}: {
  to: string;
  customerName: string;
  productTitle: string;
  productType: "COURSE" | "DOWNLOAD" | "EBOOK_FREE" | "SUBSCRIPTION";
  dashboardUrl: string;
}) {
  const isSubscription = productType === "SUBSCRIPTION";
  const subject = isSubscription
    ? "Bem-vindo ao Rotina Clínica — sua assinatura está ativa!"
    : `Seu acesso a "${productTitle}" está liberado!`;

  const headline = isSubscription ? "Assinatura ativa ✅" : "Acesso liberado ✅";
  const body = isSubscription
    ? `Seu pagamento foi confirmado e você já tem acesso completo à plataforma Rotina Clínica.`
    : `Seu pagamento foi confirmado e o acesso a <strong>${escapeHtml(productTitle)}</strong> já está disponível na sua área.`;

  const actionLabel = isSubscription ? "Acessar a plataforma" : productType === "COURSE" ? "Acessar curso" : "Baixar arquivo";

  const subscriptionFeatures = isSubscription ? `
            <!-- Features -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px">
              <tr>
                <td style="padding:20px 24px;background:#f0f7ff;border-radius:12px;border:1px solid #dde6ef">
                  <p style="margin:0 0 14px;color:#0f2d4a;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px">O que você tem acesso:</p>
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr><td style="padding:5px 0;color:#2d5a7a;font-size:14px;line-height:1.5">📋 &nbsp;<strong>Prescrições prontas</strong> — mais de 250 temas organizados por especialidade</td></tr>
                    <tr><td style="padding:5px 0;color:#2d5a7a;font-size:14px;line-height:1.5">📝 &nbsp;<strong>Modelos de evolução</strong> — registros clínicos estruturados para o dia a dia</td></tr>
                    <tr><td style="padding:5px 0;color:#2d5a7a;font-size:14px;line-height:1.5">🧮 &nbsp;<strong>Calculadoras clínicas</strong> — escores e cálculos de uso rápido no plantão</td></tr>
                    <tr><td style="padding:5px 0;color:#2d5a7a;font-size:14px;line-height:1.5">📚 &nbsp;<strong>Ebooks para uso offline</strong> — conteúdo para baixar e consultar sem internet</td></tr>
                    <tr><td style="padding:5px 0;color:#2d5a7a;font-size:14px;line-height:1.5">🎓 &nbsp;<strong>Cursos e videoaulas</strong> — treinamentos práticos para o médico plantonista</td></tr>
                  </table>
                </td>
              </tr>
            </table>` : "";

  await resend.emails.send({
    from: FROM,
    to,
    subject,
    html: `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde6ef">

        <!-- Header -->
        <tr>
          <td style="background:#0f2d4a;padding:36px 40px">
            <p style="margin:0 0 4px;color:#3db8d4;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase">Rotina Clínica</p>
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">${headline}</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 40px">
            <p style="margin:0 0 16px;color:#0f2d4a;font-size:16px">Olá, <strong>${escapeHtml(customerName)}</strong>!</p>
            <p style="margin:0 0 24px;color:#4a6a80;font-size:15px;line-height:1.7">
              ${body}
            </p>

            ${subscriptionFeatures}

            <!-- CTA Button -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr><td align="center">
                <a href="${dashboardUrl}"
                   style="display:inline-block;background:#3db8d4;color:#ffffff;text-decoration:none;
                          padding:14px 36px;border-radius:12px;font-weight:600;font-size:15px">
                  ${actionLabel} →
                </a>
              </td></tr>
            </table>

            <p style="margin:32px 0 0;color:#94a8b8;font-size:13px;text-align:center;line-height:1.6">
              Em caso de dúvidas, entre em contato pelo <a href="mailto:contato@rotinaclinica.com" style="color:#3db8d4;text-decoration:none">contato@rotinaclinica.com</a>
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f0f4f8;padding:20px 40px;text-align:center">
            <p style="margin:0;color:#94a8b8;font-size:12px">
              © ${new Date().getFullYear()} Rotina Clínica · <a href="https://www.rotinaclinica.com/privacidade" style="color:#94a8b8">Política de Privacidade</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}

export async function sendNewSubscriberNotification({
  customerName,
  customerEmail,
  paymentMethod,
  subscriptionPeriod = "Anual (1 ano)",
}: {
  customerName: string;
  customerEmail: string;
  paymentMethod: "stripe" | "mercadopago" | "pix" | "asaas";
  subscriptionPeriod?: string;
}) {
  const gateway = paymentMethod === "stripe" ? "Stripe (cartão de crédito)" : paymentMethod === "pix" ? "PIX" : paymentMethod === "asaas" ? "Asaas" : "Mercado Pago (cartão de crédito)";
  await resend.emails.send({
    from: FROM,
    to: "rotinaclinica77@gmail.com",
    subject: "Novo Assinante!",
    html: `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde6ef">
        <tr>
          <td style="background:#0f2d4a;padding:36px 40px">
            <p style="margin:0 0 4px;color:#3db8d4;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase">Rotina Clínica — Admin</p>
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">Novo Assinante! 🎉</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px">
            <p style="margin:0 0 20px;color:#4a6a80;font-size:15px;line-height:1.7">
              Um novo assinante acaba de assinar a plataforma Rotina Clínica. Confira os dados abaixo:
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;border-radius:12px;margin-bottom:24px">
              <tr><td style="padding:20px 24px">
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>Nome:</strong> ${escapeHtml(customerName)}</p>
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>E-mail:</strong> ${escapeHtml(customerEmail)}</p>
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>Período:</strong> ${escapeHtml(subscriptionPeriod)}</p>
                <p style="margin:0;color:#0f2d4a;font-size:15px"><strong>Método de pagamento:</strong> ${gateway}</p>
              </td></tr>
            </table>
            <p style="margin:0;color:#94a8b8;font-size:13px;text-align:center">
              Acesse o <a href="https://rotina-clinica.vercel.app/admin/usuarios" style="color:#3db8d4;text-decoration:none">painel admin</a> para ver todos os assinantes.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#f0f4f8;padding:20px 40px;text-align:center">
            <p style="margin:0;color:#94a8b8;font-size:12px">© ${new Date().getFullYear()} Rotina Clínica</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}

export async function sendEbookSaleNotification({
  customerName,
  customerEmail,
  productTitle,
  valueCents,
  paymentMethod,
}: {
  customerName: string;
  customerEmail: string;
  productTitle: string;
  valueCents: number;
  paymentMethod: string;
}) {
  const valor = (valueCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const gateway = paymentMethod === "pix" ? "PIX" : paymentMethod === "credit_card" ? "Cartão de crédito" : "Asaas";
  await resend.emails.send({
    from: FROM,
    to: "rotinaclinica77@gmail.com",
    subject: `Nova venda de ebook: ${productTitle}`,
    html: `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde6ef">
        <tr>
          <td style="background:#0f2d4a;padding:36px 40px">
            <p style="margin:0 0 4px;color:#3db8d4;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase">Rotina Clínica — Admin</p>
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">Nova venda de ebook! 📚</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px">
            <p style="margin:0 0 20px;color:#4a6a80;font-size:15px;line-height:1.7">
              Um ebook acaba de ser vendido na plataforma. Confira os dados abaixo:
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;border-radius:12px;margin-bottom:24px">
              <tr><td style="padding:20px 24px">
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>Produto:</strong> ${escapeHtml(productTitle)}</p>
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>Valor:</strong> ${valor}</p>
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>Cliente:</strong> ${escapeHtml(customerName)}</p>
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>E-mail:</strong> ${escapeHtml(customerEmail)}</p>
                <p style="margin:0;color:#0f2d4a;font-size:15px"><strong>Pagamento:</strong> ${gateway}</p>
              </td></tr>
            </table>
            <p style="margin:0;color:#94a8b8;font-size:13px;text-align:center">
              Acesse o <a href="https://rotina-clinica.vercel.app/admin/usuarios" style="color:#3db8d4;text-decoration:none">painel admin</a> para ver os detalhes.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#f0f4f8;padding:20px 40px;text-align:center">
            <p style="margin:0;color:#94a8b8;font-size:12px">&copy; ${new Date().getFullYear()} Rotina Clínica</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}

export async function sendCancellationNotification({
  customerName,
  customerEmail,
  accessUntil,
}: {
  customerName: string;
  customerEmail: string;
  accessUntil: Date;
}) {
  const data = accessUntil.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
  await resend.emails.send({
    from: FROM,
    to: "rotinaclinica77@gmail.com",
    subject: "Assinante cancelou a assinatura",
    html: `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde6ef">
        <tr>
          <td style="background:#4a3000;padding:36px 40px">
            <p style="margin:0 0 4px;color:#f4c97a;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase">Rotina Clínica — Admin</p>
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">Cancelamento de assinatura</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px">
            <p style="margin:0 0 20px;color:#4a6a80;font-size:15px;line-height:1.7">
              Um assinante cancelou a assinatura pela plataforma. O acesso permanece ativo até o fim do período pago.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;border-radius:12px;margin-bottom:24px">
              <tr><td style="padding:20px 24px">
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>Nome:</strong> ${escapeHtml(customerName)}</p>
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>E-mail:</strong> ${escapeHtml(customerEmail)}</p>
                <p style="margin:0;color:#0f2d4a;font-size:15px"><strong>Acesso ativo até:</strong> ${data}</p>
              </td></tr>
            </table>
            <p style="margin:0;color:#94a8b8;font-size:13px;text-align:center">
              Acesse o <a href="https://rotina-clinica.vercel.app/admin/usuarios" style="color:#3db8d4;text-decoration:none">painel admin</a> para ver os detalhes.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#f0f4f8;padding:20px 40px;text-align:center">
            <p style="margin:0;color:#94a8b8;font-size:12px">© ${new Date().getFullYear()} Rotina Clínica</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}

export async function sendRefundNotification({
  customerName,
  customerEmail,
  amountCents,
  paymentMethod,
}: {
  customerName: string;
  customerEmail: string;
  amountCents: number;
  paymentMethod: "stripe" | "mercadopago" | "asaas";
}) {
  const gateway = paymentMethod === "stripe" ? "Stripe (cartão de crédito)" : paymentMethod === "asaas" ? "Asaas" : "Mercado Pago";
  const valor = (amountCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  await resend.emails.send({
    from: FROM,
    to: "rotinaclinica77@gmail.com",
    subject: "Reembolso processado",
    html: `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde6ef">
        <tr>
          <td style="background:#7a1a1a;padding:36px 40px">
            <p style="margin:0 0 4px;color:#f4a0a0;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase">Rotina Clínica — Admin</p>
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">Reembolso processado</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px">
            <p style="margin:0 0 20px;color:#4a6a80;font-size:15px;line-height:1.7">
              Um reembolso foi processado na plataforma Rotina Clínica. Confira os dados abaixo:
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;border-radius:12px;margin-bottom:24px">
              <tr><td style="padding:20px 24px">
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>Nome:</strong> ${escapeHtml(customerName)}</p>
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>E-mail:</strong> ${escapeHtml(customerEmail)}</p>
                <p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>Valor reembolsado:</strong> ${valor}</p>
                <p style="margin:0;color:#0f2d4a;font-size:15px"><strong>Gateway:</strong> ${gateway}</p>
              </td></tr>
            </table>
            <p style="margin:0;color:#94a8b8;font-size:13px;text-align:center">
              Acesse o <a href="https://rotina-clinica.vercel.app/admin/usuarios" style="color:#3db8d4;text-decoration:none">painel admin</a> para ver os detalhes do pedido.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#f0f4f8;padding:20px 40px;text-align:center">
            <p style="margin:0;color:#94a8b8;font-size:12px">© ${new Date().getFullYear()} Rotina Clínica</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}

/** Alerta ao admin: pagamento de assinatura que parece duplicado (estornar/cancelar no Asaas). */
export async function sendDuplicateChargeAlert({
  customerName,
  customerEmail,
  orderId,
  paymentId,
  incomingSubscriptionId,
  trackedSubscriptionId,
  valueCents,
  motivo,
}: {
  customerName: string;
  customerEmail: string;
  orderId: string;
  paymentId: string;
  incomingSubscriptionId: string;
  trackedSubscriptionId: string | null;
  valueCents: number;
  motivo: string;
}) {
  const valor = (valueCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const linha = (k: string, v: string) =>
    `<p style="margin:0 0 10px;color:#0f2d4a;font-size:15px"><strong>${k}:</strong> ${escapeHtml(v)}</p>`;

  await resend.emails.send({
    from: FROM,
    to: "rotinaclinica77@gmail.com",
    subject: `⚠️ Possível cobrança duplicada — ${customerName}`,
    html: `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde6ef">
        <tr>
          <td style="background:#7a1a1a;padding:36px 40px">
            <p style="margin:0 0 4px;color:#f4a0a0;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase">Rotina Clínica — Admin</p>
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">Possível cobrança duplicada</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px">
            <p style="margin:0 0 20px;color:#4a6a80;font-size:15px;line-height:1.7">${escapeHtml(motivo)}</p>
            ${linha("Aluno", `${customerName} (${customerEmail})`)}
            ${linha("Valor", valor)}
            ${linha("Pedido", orderId)}
            ${linha("Cobrança Asaas", paymentId)}
            ${linha("Assinatura Asaas desta cobrança", incomingSubscriptionId || "—")}
            ${linha("Assinatura Asaas registrada na plataforma", trackedSubscriptionId ?? "—")}
            <p style="margin:20px 0 0;color:#4a6a80;font-size:14px;line-height:1.7">
              Confira no Asaas: se for duplicada, estorne a cobrança e cancele a assinatura extra para não cobrar de novo no próximo mês.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}

export async function sendDownloadHealthAlert(
  failures: { name: string; ok: boolean; error?: string }[]
) {
  const rows = failures
    .map(
      (f) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f2d4a;font-size:14px">${escapeHtml(f.name)}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#b91c1c;font-size:14px">${escapeHtml(f.error ?? "Erro desconhecido")}</td></tr>`
    )
    .join("");

  await resend.emails.send({
    from: FROM,
    to: "rotinaclinica77@gmail.com",
    subject: `⚠️ Alerta: ${failures.length} ebook(s) com problema de download`,
    html: `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde6ef">
        <tr>
          <td style="background:#7a1a1a;padding:36px 40px">
            <p style="margin:0 0 4px;color:#f4a0a0;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase">Rotina Clínica — Monitor</p>
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">Downloads com problema</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px">
            <p style="margin:0 0 20px;color:#4a6a80;font-size:15px;line-height:1.7">
              O check automático detectou <strong>${failures.length}</strong> ebook(s) com falha no download.
              Verifique o Vercel Blob e os arquivos do deploy.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin-bottom:24px">
              <tr style="background:#f0f4f8">
                <th style="padding:10px 12px;text-align:left;color:#0f2d4a;font-size:13px;font-weight:600">Ebook</th>
                <th style="padding:10px 12px;text-align:left;color:#0f2d4a;font-size:13px;font-weight:600">Erro</th>
              </tr>
              ${rows}
            </table>
            <p style="margin:0;color:#94a8b8;font-size:13px;text-align:center">
              Verificação realizada em ${new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#f0f4f8;padding:20px 40px;text-align:center">
            <p style="margin:0;color:#94a8b8;font-size:12px">© ${new Date().getFullYear()} Rotina Clínica</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}

export async function sendEbookDownloadLinks({
  to,
  name,
  downloads,
  appUrl,
}: {
  to: string;
  name: string;
  downloads: { title: string; slug: string; url: string | null }[];
  appUrl: string;
}) {
  const buttons = downloads
    .map((d) =>
      d.url
        ? `<tr><td style="padding:8px 0">
            <a href="${appUrl}${d.url}"
               style="display:block;background:#3db8d4;color:#0f2d4a;text-decoration:none;
                      padding:13px 24px;border-radius:10px;font-weight:700;font-size:14px;text-align:center">
              Baixar: ${escapeHtml(d.title)} →
            </a>
           </td></tr>`
        : `<tr><td style="padding:8px 0">
            <div style="display:block;background:#e2e8f0;color:#94a3b8;
                        padding:13px 24px;border-radius:10px;font-size:14px;text-align:center">
              ${escapeHtml(d.title)} — em breve
            </div>
           </td></tr>`
    )
    .join("");

  await resend.emails.send({
    from: FROM,
    to,
    subject: "Seus 3 ebooks gratuitos do Rotina Clínica",
    html: `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde6ef">

        <tr>
          <td style="background:#0f2d4a;padding:36px 40px">
            <p style="margin:0 0 4px;color:#3db8d4;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase">Rotina Clínica</p>
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">Seus ebooks estão aqui! 📥</p>
          </td>
        </tr>

        <tr>
          <td style="padding:36px 40px">
            <p style="margin:0 0 16px;color:#0f2d4a;font-size:16px">Olá, <strong>${escapeHtml(name)}</strong>!</p>
            <p style="margin:0 0 28px;color:#4a6a80;font-size:15px;line-height:1.7">
              Obrigado por se cadastrar! Clique nos botões abaixo para baixar seus ebooks gratuitos.
              Guarde este email — você pode usar esses links sempre que precisar.
            </p>

            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px">
              ${buttons}
            </table>

            <!-- Promo box -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr><td style="background:#0f2d4a;border-radius:14px;padding:28px 28px 24px">
                <p style="margin:0 0 4px;color:#3db8d4;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:2px">
                  Rotina Clínica — Plataforma
                </p>
                <p style="margin:0 0 6px;color:#ffffff;font-size:18px;font-weight:700;line-height:1.3">
                  Pare de travar no plantão.
                </p>
                <p style="margin:0 0 18px;color:#9ec4de;font-size:13px;line-height:1.6">
                  Tudo que você precisa para agir com segurança e agilidade, em qualquer cenário clínico:
                </p>
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px">
                  <tr><td style="padding:5px 0;color:#c8dff0;font-size:13px;line-height:1.5">📋 &nbsp;<strong style="color:#ffffff">Condutas Clínicas</strong> — +250 prescrições para PS, UPA, UBS e internação</td></tr>
                  <tr><td style="padding:5px 0;color:#c8dff0;font-size:13px;line-height:1.5">🧮 &nbsp;<strong style="color:#ffffff">Calculadoras Clínicas</strong> — escores validados para uso imediato no plantão</td></tr>
                  <tr><td style="padding:5px 0;color:#c8dff0;font-size:13px;line-height:1.5">📝 &nbsp;<strong style="color:#ffffff">Modelos de Evolução</strong> — registros prontos para agilizar cada atendimento</td></tr>
                  <tr><td style="padding:5px 0;color:#c8dff0;font-size:13px;line-height:1.5">🎓 &nbsp;<strong style="color:#ffffff">Cursos e Aulas Online</strong> — Destravando o Plantão e muito mais</td></tr>
                  <tr><td style="padding:5px 0;color:#c8dff0;font-size:13px;line-height:1.5">🔍 &nbsp;<strong style="color:#ffffff">CID-10 Completo</strong> — busca rápida para atestados, laudos e AIH</td></tr>
                  <tr><td style="padding:5px 0;color:#c8dff0;font-size:13px;line-height:1.5">🗒️ &nbsp;<strong style="color:#ffffff">Anotações Clínicas</strong> — bloco de notas salvo na sua conta, exportável em PDF</td></tr>
                </table>
                <a href="https://www.rotinaclinica.com/assinatura#planos"
                   style="display:inline-block;background:#3db8d4;color:#0f2d4a;text-decoration:none;
                          padding:12px 24px;border-radius:10px;font-size:14px;font-weight:700">
                  Quero assinar o Rotina Clínica →
                </a>
              </td></tr>
            </table>

            <p style="margin:28px 0 0;color:#94a8b8;font-size:13px;text-align:center;line-height:1.6">
              Em caso de dúvidas: <a href="mailto:contato@rotinaclinica.com" style="color:#3db8d4;text-decoration:none">contato@rotinaclinica.com</a>
            </p>
          </td>
        </tr>

        <tr>
          <td style="background:#f0f4f8;padding:20px 40px;text-align:center">
            <p style="margin:0;color:#94a8b8;font-size:12px">
              © ${new Date().getFullYear()} Rotina Clínica · <a href="https://www.rotinaclinica.com/privacidade" style="color:#94a8b8">Política de Privacidade</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}

/**
 * Envia a nota fiscal (NFS-e) autorizada com o PDF anexado.
 * Chamado pelo cron de emissão, após a nota ser autorizada pelo provedor.
 */
export async function sendNotaFiscal({
  to,
  customerName,
  pdfUrl,
  amountCents,
}: {
  to: string;
  customerName: string;
  numero: string;
  pdfUrl: string;
  amountCents: number;
}) {
  const valorFormatado = (amountCents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  await resend.emails.send({
    from: FROM,
    to,
    bcc: "rotinaclinica77@gmail.com",
    subject: "Sua nota fiscal — Rotina Clínica",
    attachments: [{ filename: "nota-fiscal-rotina-clinica.pdf", path: pdfUrl }],
    html: `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde6ef">
        <tr>
          <td style="background:#0f2d4a;padding:36px 40px">
            <p style="margin:0 0 4px;color:#3db8d4;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase">Rotina Clínica</p>
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">Obrigado pela confiança! 💙</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px">
            <p style="margin:0 0 16px;color:#0f2d4a;font-size:16px">Olá, <strong>${escapeHtml(customerName)}</strong>!</p>
            <p style="margin:0 0 16px;color:#4a6a80;font-size:15px;line-height:1.7">
              Obrigado pela confiança! Aproveite para acessar a plataforma criada para
              transformar sua prática clínica — do internato aos plantões.
            </p>
            <p style="margin:0 0 24px;color:#4a6a80;font-size:15px;line-height:1.7">
              Sua nota fiscal segue em anexo neste email.
            </p>
            <table cellpadding="0" cellspacing="0" style="margin:0 auto 28px">
              <tr><td style="background:#3db8d4;border-radius:10px">
                <a href="https://www.rotinaclinica.com/dashboard" style="display:inline-block;padding:14px 28px;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none">Acessar a plataforma</a>
              </td></tr>
            </table>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;border-radius:12px">
              <tr><td style="padding:14px 20px;color:#4a6a80;font-size:13px">
                🧾 <strong style="color:#0f2d4a">Nota fiscal</strong> · ${valorFormatado} · PDF em anexo
              </td></tr>
            </table>
            <p style="margin:28px 0 0;color:#0f2d4a;font-size:15px;line-height:1.6">
              Muito obrigado,<br>
              <strong>Lucas e Yan</strong> · Rotina Clínica
            </p>
            <p style="margin:24px 0 0;color:#94a8b8;font-size:13px;text-align:center;line-height:1.6">
              Em caso de dúvidas, entre em contato pelo <a href="mailto:contato@rotinaclinica.com" style="color:#3db8d4;text-decoration:none">contato@rotinaclinica.com</a>
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#f0f4f8;padding:20px 40px;text-align:center">
            <p style="margin:0;color:#94a8b8;font-size:12px">
              © ${new Date().getFullYear()} Rotina Clínica · <a href="https://www.rotinaclinica.com/privacidade" style="color:#94a8b8">Política de Privacidade</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}
