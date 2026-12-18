import { escapeHtml } from "@/lib/escape";

// Emails de onboarding (novos assinantes) e de recuperação de checkout
// abandonado. Disparados pelo cron /api/cron/drip-emails.

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://www.rotinaclinica.com";

function base(title: string, content: string) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f5f9;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table width="520" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #dde6ef">
        <tr><td style="background:#0f2d4a;padding:28px 32px">
          <p style="margin:0 0 4px;color:#3db8d4;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase">Rotina Clínica</p>
          <p style="margin:0;color:#fff;font-size:20px;font-weight:700">${title}</p>
        </td></tr>
        <tr><td style="padding:32px">
          ${content}
          <p style="margin:28px 0 0;color:#0f2d4a;font-size:14px;line-height:1.6">
            Um abraço,<br><strong>Lucas e Yan</strong> · Rotina Clínica
          </p>
          <p style="margin:20px 0 0;color:#94a3b8;font-size:12px;text-align:center;line-height:1.6">
            Dúvidas? É só responder este email ou escrever para contato@rotinaclinica.com
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

const hello = (name: string) =>
  `<p style="margin:0 0 14px;color:#0f2d4a;font-size:16px">Olá${name ? `, <strong>${escapeHtml(name)}</strong>` : ""}!</p>`;

const p = (html: string) =>
  `<p style="margin:0 0 16px;color:#4a6a80;font-size:15px;line-height:1.65">${html}</p>`;

function btn(href: string, label: string) {
  return `<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:8px 0 20px">
    <a href="${href}" style="display:inline-block;background:#3db8d4;color:#fff;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:600;font-size:15px">${label}</a>
  </td></tr></table>`;
}

function item(emoji: string, title: string, desc: string, href: string) {
  return `<tr><td style="padding:10px 0;border-bottom:1px solid #eef3f7">
    <a href="${href}" style="text-decoration:none">
      <p style="margin:0;color:#0f2d4a;font-size:15px;font-weight:700">${emoji} ${title}</p>
      <p style="margin:4px 0 0;color:#64748b;font-size:13px;line-height:1.5">${desc}</p>
    </a>
  </td></tr>`;
}

const list = (rows: string) =>
  `<table width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px">${rows}</table>`;

// ── Onboarding ──────────────────────────────────────────────────────────────

// D1: os 3 atalhos que resolvem o plantão
export function onboardingD1(name: string) {
  return base("Seu primeiro plantão com o Rotina Clínica", `
    ${hello(name)}
    ${p("Seja muito bem-vindo(a)! Para tirar proveito desde o primeiro plantão, comece por estes três atalhos:")}
    ${list(
      item("📋", "Condutas Clínicas", "Mais de 250 temas: busque pela queixa, diagnóstico ou medicamento e tenha a conduta em segundos.", `${APP_URL}/dashboard/prescricoes`) +
      item("🧮", "Calculadoras e escores", "Os cálculos e escores do dia a dia, prontos para usar à beira do leito.", `${APP_URL}/dashboard/calculadoras`) +
      item("📝", "Modelos de evolução", "Evoluções prontas para copiar e adaptar, ganhando tempo no atendimento.", `${APP_URL}/dashboard/evolucoes`)
    )}
    ${p("💡 <strong>Dica:</strong> adicione o site à tela inicial do celular. Assim a plataforma do Rotina Clínica fica a um toque, como um aplicativo.")}
    ${btn(`${APP_URL}/dashboard`, "Acessar a plataforma →")}
  `);
}

// D3: quem ainda não entrou recebe um empurrão; quem entrou, o resto do arsenal
export function onboardingD3(name: string, jaAcessou: boolean) {
  if (!jaAcessou) {
    return base("Seu acesso está pronto esperando por você", `
      ${hello(name)}
      ${p("Vimos que você ainda não entrou na plataforma desde a assinatura. Está tudo liberado: condutas, calculadoras, modelos de evolução, cursos e muito mais.")}
      ${p("Leva menos de um minuto: entre com o mesmo email da compra e faça uma busca pela queixa do seu próximo paciente.")}
      ${btn(`${APP_URL}/dashboard`, "Fazer meu primeiro acesso →")}
      ${p("Se algo impediu o acesso (senha, login, pagamento), responda este email que resolvemos para você.")}
    `);
  }
  return base("Você ainda não viu tudo o que tem aqui", `
    ${hello(name)}
    ${p("Além das condutas e calculadoras, sua assinatura inclui:")}
    ${list(
      item("🎓", "Cursos e videoaulas", "Aulas práticas para o dia a dia do plantão.", `${APP_URL}/dashboard/cursos`) +
      item("🩺", "Casos clínicos", "Treine o raciocínio com casos do mundo real.", `${APP_URL}/dashboard/casos`) +
      item("🎯", "Desafio clínico", "Questões para testar e fixar o conhecimento.", `${APP_URL}/dashboard/quiz`) +
      item("📚", "Materiais e ebooks", "Materiais de apoio para consultar quando precisar.", `${APP_URL}/dashboard/materiais`)
    )}
    ${btn(`${APP_URL}/dashboard`, "Explorar a plataforma →")}
  `);
}

// D6: ferramentas de organização + convite a responder (feedback)
export function onboardingD6(name: string) {
  return base("Deixe a plataforma com a sua cara", `
    ${hello(name)}
    ${p("Duas ferramentas que fazem a plataforma virar parte da sua rotina:")}
    ${list(
      item("🗒️", "Anotações", "Guarde seus resumos e lembretes num só lugar, acessível de qualquer dispositivo.", `${APP_URL}/dashboard/anotacoes`) +
      item("🔎", "CID-10", "Encontre o código certo rapidamente na hora de preencher documentos.", `${APP_URL}/dashboard/cid`)
    )}
    ${p("E queremos te ouvir: <strong>o que você mais gostaria de encontrar aqui?</strong> Responda este email. Lemos todas as mensagens e elas viram melhorias na plataforma.")}
    ${btn(`${APP_URL}/dashboard`, "Acessar a plataforma →")}
  `);
}

// Assinante vigente que parou de usar (10+ dias sem acesso): reativar o hábito
// antes do vencimento, mostrando o valor do que ele já paga.
export function inativoReativacao(name: string) {
  return base("Separamos 3 atalhos para o seu próximo plantão", `
    ${hello(name)}
    ${p("Faz alguns dias que você não passa pela plataforma, então separamos o caminho mais rápido para ela voltar a trabalhar por você:")}
    ${list(
      item("📋", "Condutas", "Busque pela queixa, diagnóstico ou medicamento do paciente e tenha a conduta pronta em segundos.", `${APP_URL}/dashboard/prescricoes`) +
      item("📝", "Modelos de evolução", "Copie a evolução pronta e ganhe tempo no fim do plantão.", `${APP_URL}/dashboard/evolucoes`) +
      item("🧮", "Calculadoras", "Escores e doses (CURB-65, Wells, SOFA, noradrenalina e outras) direto na tela.", `${APP_URL}/dashboard/calculadoras`)
    )}
    ${p("Dica: salve a plataforma na tela inicial do celular. No plantão, ela abre como um aplicativo.")}
    ${btn(`${APP_URL}/dashboard`, "Voltar para a plataforma →")}
    ${p("Se algo não funcionou como você esperava ou faltou algum tema, <strong>responda este email</strong>. Lemos todas as mensagens e seguimos atualizando o conteúdo continuamente.")}
  `);
}

// ── Recuperação de checkout ─────────────────────────────────────────────────

const PLANO_LABEL = { mensal: "mensal", anual: "anual" } as const;

export function checkoutRecovery1(name: string, plano: "mensal" | "anual", oferta = "") {
  return base("Sua assinatura ficou pela metade", `
    ${hello(name)}
    ${p(`Vimos que você iniciou a assinatura do plano <strong>${PLANO_LABEL[plano]}</strong> do Rotina Clínica, mas o pagamento não foi concluído.`)}
    ${p("Se foi só falta de tempo, você retoma de onde parou. No cartão de crédito a liberação é imediata e a renovação é automática: você não precisa se lembrar de pagar e não perde o acesso no meio de um plantão.")}
    ${btn(`${APP_URL}/checkout?plano=${plano}${oferta ? `&oferta=${oferta}` : ""}`, "Concluir minha assinatura →")}
    ${p("Teve algum problema no pagamento? Responda este email que ajudamos você.")}
  `);
}

export function checkoutRecovery2(name: string, plano: "mensal" | "anual", oferta = "") {
  return base("Ainda dá tempo de concluir", `
    ${hello(name)}
    ${p("Passando para lembrar que sua assinatura ainda não foi concluída. Com ela você tem, num só lugar:")}
    ${list(
      item("📋", "Condutas Clínicas", "Mais de 250 temas, de emergência à atenção primária.", `${APP_URL}/assinatura`) +
      item("🧮", "Calculadoras, evoluções e CID-10", "As ferramentas do dia a dia, prontas no celular.", `${APP_URL}/assinatura`) +
      item("🎓", "Cursos, casos clínicos e desafios", "Para estudar no seu ritmo.", `${APP_URL}/assinatura`)
    )}
    ${btn(`${APP_URL}/checkout?plano=${plano}${oferta ? `&oferta=${oferta}` : ""}`, "Concluir no cartão →")}
    ${p(`Prefere outro plano ou forma de pagamento? <a href="${APP_URL}/assinatura#planos" style="color:#1a6aad;font-weight:600">Veja todas as opções</a>.`)}
  `);
}

// ── Teste grátis (Condutas, Evoluções e Calculadoras por 7 dias) ────────────

const TRIAL_CHECKOUT = `${APP_URL}/checkout?plano=mensal`;

const trialLista = () =>
  list(
    item("📋", "Condutas Clínicas", "Busque pela queixa, diagnóstico ou medicamento e tenha a conduta em segundos.", `${APP_URL}/dashboard/prescricoes`) +
    item("📝", "Modelos de evolução", "Evoluções prontas para copiar e adaptar.", `${APP_URL}/dashboard/evolucoes`) +
    item("🧮", "Calculadoras e escores", "Os cálculos do dia a dia à beira do leito.", `${APP_URL}/dashboard/calculadoras`)
  );

const assinanteExtras = () =>
  p("Assinando, você mantém tudo isso e libera também <strong>cursos e videoaulas, casos clínicos, desafio clínico, materiais e anotações</strong>.");

export function trialD1(name: string) {
  return base("Seu teste grátis começou", `
    ${hello(name)}
    ${p("Seu teste de 7 dias do Rotina Clínica está ativo. Para aproveitar ao máximo, leve a plataforma para o seu próximo plantão ou atendimento na UBS:")}
    ${trialLista()}
    ${p("💡 <strong>Dica:</strong> adicione o site à tela inicial do celular. Assim a plataforma do Rotina Clínica fica a um toque, como um aplicativo.")}
    ${btn(`${APP_URL}/dashboard`, "Acessar a plataforma →")}
  `);
}

type TrialUso = { conduta: boolean; evolucao: boolean; calculadora: boolean };

// Só as seções que a pessoa ainda não abriu no teste (todas, se já abriu tudo)
function trialPendentes(uso: TrialUso) {
  const rows = [
    !uso.conduta && item("📋", "Busque a conduta de um paciente", "Pela queixa, diagnóstico ou medicamento: a conduta aparece em segundos.", `${APP_URL}/dashboard/prescricoes`),
    !uso.evolucao && item("📝", "Abra um modelo de evolução", "Copie, adapte e ganhe tempo no fim do plantão.", `${APP_URL}/dashboard/evolucoes`),
    !uso.calculadora && item("🧮", "Use uma calculadora", "Escores e doses do dia a dia, direto na tela.", `${APP_URL}/dashboard/calculadoras`),
  ].filter(Boolean);
  return rows.length ? list(rows.join("")) : trialLista();
}

// D2: abriu a plataforma no máximo em 1 dia
export function trialD2(name: string, uso: TrialUso) {
  return base("Seu teste rende mais no plantão", `
    ${hello(name)}
    ${p("O Rotina Clínica faz mais diferença quando está aberto no meio do atendimento. Nos próximos plantões, experimente:")}
    ${trialPendentes(uso)}
    ${p("💡 <strong>Dica:</strong> salve o site na tela inicial do celular. No plantão ele abre como um aplicativo, a um toque.")}
    ${btn(`${APP_URL}/dashboard`, "Abrir a plataforma →")}
  `);
}

// D4: usou no máximo 2 dias; ainda há 3 dias de teste
export function trialD4(name: string, uso: TrialUso) {
  return base("Ainda faltam 3 dias do seu teste", `
    ${hello(name)}
    ${p("Seu teste grátis segue ativo por mais <strong>3 dias</strong>. Leve a plataforma para o próximo atendimento e veja na prática quanto tempo ela economiza:")}
    ${trialPendentes(uso)}
    ${btn(`${APP_URL}/dashboard`, "Usar no próximo plantão →")}
    ${p("Ficou com dúvida ou não encontrou algum tema? <strong>Responda este email</strong>, a gente lê todas as mensagens.")}
  `);
}

export function trialD5(name: string) {
  return base("Seu teste termina em 2 dias", `
    ${hello(name)}
    ${p("Faltam <strong>2 dias</strong> para o fim do seu teste grátis. Se a plataforma já está ajudando no seu dia a dia, garanta a continuidade sem interrupção.")}
    ${assinanteExtras()}
    ${btn(TRIAL_CHECKOUT, "Assinar no cartão →")}
    ${p("💳 No cartão a renovação é automática: você não precisa se lembrar de pagar e não perde o acesso no meio de um plantão. Sem fidelidade.")}
    ${p(`Prefere Pix ou o plano anual? <a href="${APP_URL}/assinatura#planos" style="color:#1a6aad;font-weight:600">Veja todos os planos</a>.`)}
  `);
}

// Teste grátis com cartão: aviso do 5º dia com valor e data da 1ª cobrança, a oferta
// do anual e o caminho para cancelar sem cobrança (exigência de transparência do CDC).
export function trialD5Cartao(name: string, cobranca: { data: string; valor: string }) {
  return base("Seu teste termina em 2 dias", `
    ${hello(name)}
    ${p(`Faltam <strong>2 dias</strong> para o fim do seu teste grátis. Em <strong>${escapeHtml(cobranca.data)}</strong> ele vira o <strong>plano mensal de ${escapeHtml(cobranca.valor)}</strong>, cobrado no cartão que você cadastrou. Você não precisa fazer nada para continuar.`)}
    ${p("💡 <strong>Quer economizar?</strong> No plano anual você paga R$ 400 (12x de R$ 33,33), economiza R$ 79 e ainda leva R$ 541 em bônus que ficam com você para sempre: o Manual de Prescrições e o e-book de Sedação, Intubação e Ventilação em PDF, e o curso Destravando o Plantão com acesso vitalício.")}
    ${btn(`${APP_URL}/checkout?plano=anual`, "Quero o anual com bônus →")}
    ${p(`Se preferir não continuar, cancele em 1 clique no <a href="${APP_URL}/dashboard/perfil" style="color:#1a6aad;font-weight:600">seu perfil</a> até ${escapeHtml(cobranca.data)}. Nada será cobrado.`)}
  `);
}

export function trialEnded(name: string) {
  return base("Seu teste grátis terminou", `
    ${hello(name)}
    ${p("Seu teste de 7 dias chegou ao fim e o acesso foi pausado. Obrigado por experimentar o Rotina Clínica!")}
    ${p("Para voltar a usar as condutas, os modelos de evolução e as calculadoras, e liberar todo o resto da plataforma, é só assinar:")}
    ${btn(TRIAL_CHECKOUT, "Continuar com acesso completo →")}
    ${assinanteExtras()}
    ${p("Ficou alguma dúvida ou faltou algo que você esperava encontrar? Responda este email. Sua opinião ajuda a melhorar a plataforma.")}
  `);
}

export function trialAfter3(name: string) {
  return base("Sua aliada na prática clínica continua aqui", `
    ${hello(name)}
    ${p("Há alguns dias seu teste grátis terminou. Seguimos aqui para quando você quiser voltar: condutas, modelos de evolução, calculadoras, cursos e muito mais, num só lugar.")}
    ${btn(TRIAL_CHECKOUT, "Assinar no cartão →")}
    ${p(`Prefere outro plano ou forma de pagamento? <a href="${APP_URL}/assinatura#planos" style="color:#1a6aad;font-weight:600">Veja todas as opções</a>.`)}
  `);
}

// ── Retenção de assinantes ──────────────────────────────────────────────────

export type UsoDoMes = { dias: number; buscas: number; condutas: number; evolucoes: number; calculadoras: string[]; aulas: number };
type Link = { titulo: string; href: string };

function linha(rotulo: string, valor: string) {
  return `<tr><td style="padding:8px 0;border-bottom:1px solid #eef3f7;color:#4a6a80;font-size:14px">${rotulo}</td><td align="right" style="padding:8px 0;border-bottom:1px solid #eef3f7;color:#0f2d4a;font-size:15px;font-weight:700">${valor}</td></tr>`;
}

/** 3 dias antes da renovação do mensal: o que a pessoa usou no mês + novidades. */
export function seuMes(name: string, uso: UsoDoMes, renovaEm: string, novidades: Link[]) {
  const usou = uso.dias >= 2;
  const novas = novidades.length
    ? `${p("<strong>Chegou na plataforma este mês:</strong>")}${list(novidades.slice(0, 5).map((n) => item("🆕", escapeHtml(n.titulo), "", n.href)).join(""))}`
    : "";
  const corpo = usou
    ? `${p("Fizemos um resumo do seu mês na plataforma:")}
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px">
        ${linha("Dias em que você usou", String(uso.dias))}
        ${uso.buscas + uso.condutas > 0 ? linha("Condutas consultadas", String(uso.buscas + uso.condutas)) : ""}
        ${uso.evolucoes > 0 ? linha("Modelos de evolução abertos", String(uso.evolucoes)) : ""}
        ${uso.calculadoras.length ? linha("Calculadoras usadas", escapeHtml(uso.calculadoras.slice(0, 4).join(", "))) : ""}
        ${uso.aulas > 0 ? linha("Aulas assistidas", String(uso.aulas)) : ""}
      </table>
      ${novas}
      ${btn(`${APP_URL}/dashboard`, "Abrir a plataforma →")}`
    : `${p("Notamos que você quase não usou a plataforma neste mês. Para ela começar a trabalhar por você no próximo plantão, comece por aqui:")}
      ${list(
        item("📋", "Busque a conduta do próximo paciente", "Pela queixa, diagnóstico ou medicamento, com dose e prescrição prontas.", `${APP_URL}/dashboard/prescricoes`) +
        item("📝", "Copie um modelo de evolução", "Ganhe tempo no fim do plantão.", `${APP_URL}/dashboard/evolucoes`) +
        item("🧮", "Use uma calculadora", "CURB-65, Wells, SOFA, noradrenalina e outras direto na tela.", `${APP_URL}/dashboard/calculadoras`)
      )}
      ${novas}
      ${btn(`${APP_URL}/dashboard`, "Começar agora →")}`;
  return base("Seu mês no Rotina Clínica", `
    ${hello(name)}
    ${corpo}
    ${p(`Sua assinatura renova em <strong>${escapeHtml(renovaEm)}</strong>. Para pausar, trocar de plano ou cancelar, é só ir ao <a href="${APP_URL}/dashboard/perfil" style="color:#1a6aad;font-weight:600">seu perfil</a>.`)}
  `);
}

/** Antes da 2ª renovação do mensal: troca para o anual com bônus, sem perder dias. */
export function ofertaAnualMensalista(name: string, renovaEm: string) {
  return base("Quer pagar menos e ganhar R$ 541 em bônus?", `
    ${hello(name)}
    ${p("Você já está com a gente há 2 meses. Se a plataforma virou parte do seu plantão, o plano anual sai mais em conta:")}
    ${list(
      item("💳", "R$ 400 por ano, ou 12x de R$ 33,33", "Economia de R$ 79 em relação a 12 meses do mensal.", `${APP_URL}/checkout?plano=anual&utm_source=email&utm_medium=retencao&utm_campaign=mensal-para-anual`) +
      item("🎁", "R$ 541 em bônus que ficam com você para sempre", "Manual de Prescrições e e-book de Sedação, Intubação e Ventilação em PDF, e o curso Destravando o Plantão com acesso vitalício.", `${APP_URL}/checkout?plano=anual&utm_source=email&utm_medium=retencao&utm_campaign=mensal-para-anual`)
    )}
    ${p(`<strong>Você não perde nenhum dia:</strong> o anual começa quando o mês já pago terminar (${escapeHtml(renovaEm)}), e a cobrança mensal é encerrada sozinha.`)}
    ${btn(`${APP_URL}/checkout?plano=anual&utm_source=email&utm_medium=retencao&utm_campaign=mensal-para-anual`, "Trocar para o anual →")}
  `);
}

/** Resumo semanal para assinantes: novidades, calculadora e caso da semana. */
export function resumoSemanal(name: string, c: { novidades: Link[]; calculadora: Link & { desc: string }; caso: Link | null }, sairUrl: string) {
  const html = base("Sua semana no Rotina Clínica", `
    ${hello(name)}
    ${c.novidades.length
      ? `${p("<strong>Novidades desta semana:</strong>")}${list(c.novidades.slice(0, 6).map((n) => item("🆕", escapeHtml(n.titulo), "", n.href)).join(""))}`
      : p("Três atalhos para o seu próximo plantão:")}
    ${list(
      item("🧮", `Calculadora da semana: ${escapeHtml(c.calculadora.titulo)}`, escapeHtml(c.calculadora.desc), c.calculadora.href) +
      (c.caso ? item("🎬", `Caso da semana: ${escapeHtml(c.caso.titulo)}`, "Um caso clínico comentado em poucos minutos.", c.caso.href) : "") +
      item("📋", "Busque a conduta do próximo paciente", "Dose, diluição e prescrição prontas, pela queixa ou diagnóstico.", `${APP_URL}/dashboard/prescricoes`)
    )}
    ${btn(`${APP_URL}/dashboard`, "Abrir a plataforma →")}
  `);
  return html.replace(
    "</body>",
    `<p style="margin:0 0 32px;text-align:center;font-family:sans-serif;font-size:11px;color:#94a3b8">Não quer receber o resumo semanal? <a href="${sairUrl}" style="color:#94a3b8">Parar de receber</a>.</p></body>`
  );
}
