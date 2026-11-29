// Últimos itens abertos no painel (condutas, evoluções, calculadoras), só no navegador.
// Serve ao atalho "Continuar de onde parou" no início do painel.

export type RecenteTipo = "conduta" | "evolucao" | "calculadora";
export type Recente = { tipo: RecenteTipo; id: string; titulo: string; href: string; t: number };

const KEY = "rc:recentes";
const MAX = 8;

export function lerRecentes(): Recente[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? (JSON.parse(raw) as Recente[]) : [];
    return Array.isArray(arr) ? arr.filter((r) => r && r.href && r.titulo).slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function salvarRecente(r: Omit<Recente, "t">) {
  try {
    const lista = lerRecentes().filter((x) => !(x.tipo === r.tipo && x.id === r.id));
    lista.unshift({ ...r, t: Date.now() });
    localStorage.setItem(KEY, JSON.stringify(lista.slice(0, MAX)));
  } catch {
    // navegador sem armazenamento: o atalho simplesmente não aparece
  }
}
