# Campanha: cupom exclusivo de assinatura (dez/2026)

**Situação em 15/12/2026:** código publicado (commit ac7a81f), cupom criado em produção e e-mail 1 agendado no Brevo para 17/12 às 9h (135 pessoas, 0 falhas). E-mails 2 e 3 dependem de novo ok e devem ser agendados no próprio dia.

## Oferta
- Cupom `EXCLUSIVO50`: 50% nas 3 primeiras mensalidades (R$ 19,95); depois, R$ 39,90 por mês.
- Só no plano mensal, no cartão. Uma vez por pessoa.
- Só para o e-mail que recebeu a campanha.
- Prazo: 22/12/2026, 23h59 (Brasília).

## Público (simulação de 15/12: 135 pessoas)
Ex-assinantes, checkout sem pagamento, teste expirado, cadastro sem assinatura e leads que abriram e-mail nos últimos 90 dias.
Fora: período pago vigente, teste em andamento, descadastrados, e-mails inválidos, internos, embaixadores e cortesias.

## Envios
| E-mail | Quando | Assunto | Arquivo |
|---|---|---|---|
| 1 | qui 17/12, 9h | Um cupom de 50% no seu nome | email-cupom-1-dez26.html |
| 2 | seg 21/12, 9h | O que mudou no Rotina Clínica em dezembro | email-cupom-2-dez26.html |
| 3 | ter 22/12, 17h | Seu cupom termina hoje às 23h59 | email-cupom-3-dez26.html |

## Passos depois da liberação, nesta ordem
1. Publicar o código e conferir `/checkout?plano=mensal&oferta=exclusivo` no site.
2. Criar o cupom em produção: `npx tsx --env-file=.env scripts/seed-coupon-exclusivo.mjs`
3. Simular e depois agendar o e-mail 1: `npx tsx --env-file=.env --env-file=.env.local scripts/cupom-exclusivo-agendar.mts dry 1` (trocar `dry` por `schedule`).
4. Agendar os e-mails 2 e 3 no próprio dia, antes do horário, para tirar quem já assinou ou se descadastrou.

Comandos rodados em `plataforma/`.

## Medição
- `/admin/metricas`, seção "Cupom exclusivo": convidados, checkouts abertos e vendas.
- Brevo: entregas, aberturas e cliques pelas tags `cupom_exclusivo_dez26_email1`, `_email2` e `_email3`.
- 23/12: resultado da campanha. A partir de 22/03/2027: quantos seguem ativos com o preço cheio.
