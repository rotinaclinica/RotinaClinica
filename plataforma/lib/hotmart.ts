/**
 * Links da Hotmart dos produtos avulsos. O caminho principal é o checkout do próprio site;
 * a Hotmart aparece só como alternativa discreta no fim do checkout.
 *
 * `sck` identifica a venda no relatório da Hotmart (Vendas > modelo detalhado, "Código SCK").
 * Até 30 caracteres, com hífen (a Hotmart reserva o "_").
 */
const HOTMART_LINKS: Record<string, string> = {
  "manual-prescricoes": "https://pay.hotmart.com/X103386000T?off=93hk0q5o&checkoutMode=10&sck=site-manual",
  "sedacao-iot-vm": "https://pay.hotmart.com/F93057611I?off=fpgutvut&checkoutMode=10&sck=site-sedacao-iot",
  "destravando-o-plantao": "https://pay.hotmart.com/T106092708E?checkoutMode=10&sck=site-destravando",
};

export function hotmartLink(slug: string): string | null {
  return HOTMART_LINKS[slug] ?? null;
}
