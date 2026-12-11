// Eventos de uso do painel (busca única, "Continuar", atalhos), gravados em PageView
// com path "/evento/<acao>/<detalhe>". Lidos em /admin/comportamento.
// Nunca grava o texto digitado: só a ação e o tipo do item.

export type EventoAcao = "busca" | "continuar" | "atalho" | "passagem";

export function trackEvento(acao: EventoAcao, detalhe: string) {
  const d = detalhe.toLowerCase().replace(/[^a-z-]/g, "").slice(0, 20) || "item";
  try {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: `/evento/${acao}/${d}` }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // rastreio nunca atrapalha a navegação
  }
}
