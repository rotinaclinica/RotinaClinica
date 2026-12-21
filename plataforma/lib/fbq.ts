type Fbq = (...args: unknown[]) => void;

/**
 * Dispara um evento padrão no pixel da Meta. O script do pixel carrega depois da página:
 * num acesso direto (anúncio, bio) `fbq` ainda não existe quando o componente monta, e o
 * evento se perdia. Aqui esperamos até ~5 s. Falha silenciosa. Devolve a função que cancela.
 */
export function trackPixel(
  event: string,
  data?: Record<string, unknown>,
  options?: { eventID?: string; onSent?: () => void },
): () => void {
  let attempts = 0;
  let timer: ReturnType<typeof setInterval> | undefined;

  function attempt() {
    attempts++;
    try {
      const { fbq } = window as unknown as { fbq?: Fbq };
      if (fbq) {
        fbq("track", event, data ?? {}, options?.eventID ? { eventID: options.eventID } : undefined);
        options?.onSent?.();
        return true;
      }
    } catch {
      return true;
    }
    return attempts >= 10;
  }

  if (!attempt()) {
    timer = setInterval(() => {
      if (attempt()) clearInterval(timer);
    }, 500);
  }
  return () => clearInterval(timer);
}
