// Ofertas que entram no checkout por link (?oferta=...). O desconto em si é um
// Coupon do banco (validado no servidor em /api/checkout/asaas); aqui fica só o
// que o modelo Coupon não guarda: o slug do link e por quantas cobranças
// recorrentes o desconto vale no plano mensal.

export interface Oferta {
  couponCode: string;
  nome: string;
  ativa: boolean;
  /** Cobranças com desconto no mensal; depois a assinatura volta ao preço cheio. */
  ciclosMensal: number;
  /** Se definido, o cupom só vale para quem recebeu a campanha: e-mails em
   *  BrevoQueueSent com campaignId começando por este prefixo (lib/cupom-exclusivo.ts). */
  campanhaPrefixo?: string;
}

export const OFERTAS: Record<"blackweek" | "exclusivo", Oferta> = {
  blackweek: {
    couponCode: "BLACKWEEK30",
    nome: "Black Week",
    // Encerrada em 29/11/2026: o link ?oferta=blackweek abre o checkout normal.
    // Fica aqui só para o webhook saber quantas cobranças com desconto aplicar.
    ativa: false,
    // Mensal no cartão: as 12 primeiras cobranças saem com desconto; da 13ª em
    // diante a assinatura no Asaas volta ao preço cheio (webhook do Asaas).
    ciclosMensal: 12,
  },
  // Dez/2026: 50% nas 3 primeiras mensalidades no cartão, só para os convidados.
  // Prazo e produto ficam no Coupon (scripts/seed-coupon-exclusivo.mjs).
  exclusivo: {
    couponCode: "EXCLUSIVO50",
    nome: "Convite exclusivo",
    ativa: true,
    ciclosMensal: 3,
    campanhaPrefixo: "cupom_exclusivo_dez26",
  },
};

export type OfertaSlug = keyof typeof OFERTAS;

export function ofertaPorSlug(slug: string | undefined | null) {
  if (!slug || !(slug in OFERTAS)) return null;
  const o = OFERTAS[slug as OfertaSlug];
  return o.ativa ? { slug: slug as OfertaSlug, ...o } : null;
}

// Bônus de sexta da Black Week: o plano anual cujo pedido foi criado em
// 27/11/2026 (00h00–23h59 de Brasília) ganha +2 meses (61 dias), ou seja, 14
// meses de acesso. Vale pela data do pedido, para o Pix confirmado depois da
// meia-noite não perder o bônus. Usado pelos webhooks (Asaas, Mercado Pago,
// Stripe) e pelo checkout.
export const BONUS_ANUAL = {
  inicio: "2026-11-27T03:00:00Z",
  fim: "2026-11-28T03:00:00Z",
  dias: 61,
} as const;

// Janelas em que o anual ganha +2 meses. A de Natal vai de 18/12/2026, 19h, até
// 31/12/2026, 23h59 de Brasília. Vale pela data do pedido, como na Black Week.
export const JANELAS_BONUS_ANUAL = [
  { ...BONUS_ANUAL, rotulo: "🎁 Só hoje: +2 meses grátis · 14 meses de acesso" },
  { inicio: "2026-12-18T22:00:00Z", fim: "2027-01-01T03:00:00Z", dias: 61, rotulo: "🎄 Presente de Natal: +2 meses grátis · 14 meses de acesso, até 31/12" },
] as const;

export function janelaBonusAnual(agora: Date = new Date()) {
  const t = agora.getTime();
  return JANELAS_BONUS_ANUAL.find((j) => t >= Date.parse(j.inicio) && t < Date.parse(j.fim)) ?? null;
}

export function bonusAnualAtivo(agora: Date = new Date()): boolean {
  return janelaBonusAnual(agora) !== null;
}

/** Dias extras do anual para um pedido criado nesta data (0 fora do bônus). */
export function diasBonusAnual(pedidoCriadoEm: Date): number {
  return janelaBonusAnual(pedidoCriadoEm)?.dias ?? 0;
}

export function ofertaPorCupom(code: string | null | undefined) {
  if (!code) return null;
  const achada = Object.entries(OFERTAS).find(([, o]) => o.couponCode === code.toUpperCase());
  return achada ? { slug: achada[0] as OfertaSlug, ...achada[1] } : null;
}

export function ciclosDoCupom(code: string | null | undefined): number | null {
  return ofertaPorCupom(code)?.ciclosMensal ?? null;
}
