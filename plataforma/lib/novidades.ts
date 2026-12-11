// Novidades exibidas no dashboard e selo "Novo" nas seções.
// Ao adicionar conteúdo na plataforma, registre aqui (uma entrada por item).
// Cada item fica em destaque por NOVIDADE_DIAS a partir de `data`; depois vira conteúdo normal.
// Itens da mesma seção no mesmo dia são agrupados num único card ("10 novas condutas").

export const NOVIDADE_DIAS = 7;

export type SecaoNovidade = "condutas" | "evolucoes" | "calculadoras" | "casos" | "cursos" | "materiais" | "plataforma";

export interface Novidade {
  secao: SecaoNovidade;
  titulo: string;
  /** Link direto para o item. Condutas: /dashboard/prescricoes?id=ID · Vídeos de casos: /dashboard/casos?video=YOUTUBE_ID */
  href: string;
  /** Data de publicação, AAAA-MM-DD (horário de Brasília) */
  data: string;
}

export const NOVIDADES: Novidade[] = [
  { secao: "plataforma", titulo: "Passagem de plantão: modelos I-PASS, SBAR ou livre, em PDF pelo WhatsApp", href: "/dashboard/passagem-plantao", data: "2026-12-10" },
  { secao: "plataforma", titulo: "Anotações com modelos: livre, tarefas do plantão (com caixas de marcar) e estudo", href: "/dashboard/anotacoes", data: "2026-12-10" },
  { secao: "condutas", titulo: "Hipocalcemia pós-tireoidectomia: rotina prática", href: "/dashboard/prescricoes?id=257", data: "2026-12-10" },
  { secao: "condutas", titulo: "H. pylori: tratamento de primeira linha (Atualização!)", href: "/dashboard/prescricoes?id=258", data: "2026-12-10" },
  { secao: "casos", titulo: "IAM com supra de ST: por que repetir o ECG", href: "/dashboard/casos?video=BfoV7wLByHI", data: "2026-10-20" },
  { secao: "casos", titulo: "Dor suprapúbica após troca de sonda", href: "/dashboard/casos?caso=dor-suprapubica-svd", data: "2026-12-06" },
  { secao: "casos", titulo: "Aumento progressivo da coxa", href: "/dashboard/casos?caso=aumento-coxa", data: "2026-11-17" },
  { secao: "materiais", titulo: "Osteoporose: abordagem prática", href: "/dashboard/materiais", data: "2026-11-02" },
  { secao: "materiais", titulo: "Ebook: Abordagem da HAS e DM2 na Atenção Primária", href: "/dashboard/materiais", data: "2026-11-02" },
  { secao: "materiais", titulo: "Ebook: O Racional da Prescrição Médica", href: "/dashboard/materiais", data: "2026-11-02" },
  { secao: "materiais", titulo: "Ebook: Manual de Prescrições (Amostra)", href: "/dashboard/materiais", data: "2026-11-02" },
  { secao: "plataforma", titulo: "Copie as condutas já formatadas para colar no seu prontuário", href: "/dashboard/prescricoes", data: "2026-12-06" },
  { secao: "plataforma", titulo: "Visual renovado: mais cor, contraste e conforto para o seu plantão", href: "/dashboard", data: "2026-11-02" },
  { secao: "plataforma", titulo: "Ranking do Desafio Diário: veja quem lidera o mês e o geral", href: "/dashboard/quiz#ranking", data: "2026-11-02" },
];

export const SECOES_NOVIDADE: Record<SecaoNovidade, { label: string; singular: string; plural: string; rota: string; acao: string }> = {
  condutas: { label: "Condutas clínicas", singular: "Nova conduta", plural: "novas condutas", rota: "/dashboard/prescricoes", acao: "Abrir" },
  evolucoes: { label: "Modelos de evolução", singular: "Novo modelo de evolução", plural: "novos modelos de evolução", rota: "/dashboard/evolucoes", acao: "Abrir" },
  calculadoras: { label: "Calculadoras", singular: "Nova calculadora", plural: "novas calculadoras", rota: "/dashboard/calculadoras", acao: "Abrir" },
  casos: { label: "Casos clínicos", singular: "Novo caso clínico", plural: "novos casos clínicos", rota: "/dashboard/casos", acao: "Ver" },
  cursos: { label: "Cursos e videoaulas", singular: "Nova aula", plural: "novas aulas", rota: "/dashboard/cursos", acao: "Assistir" },
  materiais: { label: "Ebooks e materiais", singular: "Novo material", plural: "novos materiais", rota: "/dashboard/materiais", acao: "Abrir" },
  plataforma: { label: "Plataforma", singular: "Novidade na plataforma", plural: "novidades na plataforma", rota: "/dashboard", acao: "Ver" },
};

const DIA_MS = 86_400_000;

function inicioDoDia(data: string) {
  return new Date(`${data}T00:00:00-03:00`).getTime();
}

export function novidadeAtiva(n: Novidade, agora = Date.now()) {
  const inicio = inicioDoDia(n.data);
  return agora >= inicio && agora < inicio + NOVIDADE_DIAS * DIA_MS;
}

/** Selo "Novo" nas seções: true enquanto o item estiver no período de destaque. */
export function isNovo(href: string, agora = Date.now()) {
  return NOVIDADES.some((n) => n.href === href && novidadeAtiva(n, agora));
}

export interface GrupoNovidade {
  chave: string;
  secao: SecaoNovidade;
  data: string;
  itens: { titulo: string; href: string }[];
}

/** Novidades ativas agrupadas por seção + dia, mais recentes primeiro. */
export function gruposNovidades(agora = Date.now()): GrupoNovidade[] {
  const grupos = new Map<string, GrupoNovidade>();
  for (const n of NOVIDADES) {
    if (!novidadeAtiva(n, agora)) continue;
    const chave = `${n.secao}|${n.data}`;
    const g = grupos.get(chave) ?? { chave, secao: n.secao, data: n.data, itens: [] };
    g.itens.push({ titulo: n.titulo, href: n.href });
    grupos.set(chave, g);
  }
  // A chave inclui a quantidade de itens: se entrar item novo num grupo já dispensado, ele volta a aparecer
  return [...grupos.values()]
    .map((g) => ({ ...g, chave: `${g.chave}|${g.itens.length}` }))
    .sort((a, b) => b.data.localeCompare(a.data));
}
