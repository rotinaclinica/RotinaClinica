// Calculadoras com página pública (indexável) em /calculadoras/[slug].
// ABERTAS funcionam sem login; as demais mostram só a vitrine e o convite ao teste grátis.
// Ao criar uma calculadora nova: acrescente em lib/calculadoras-lista.ts e decida aqui se ela é aberta
// (se for, registre o Conteudo em app/calculadoras/[slug]/registro.tsx).
import { calculadorasLista, type CalculadoraItem } from "./calculadoras-lista";

export const CALCULADORAS_ABERTAS = new Set([
  "glasgow", "qsofa", "sofa", "news2", "heart-score", "indice-choque",
  "curb-65", "crb-65", "psi-port", "pf-ratio",
  "wells-tep", "wells-tvp", "padua", "chadsvasc", "hasbled", "qtc",
  "ckd-epi", "child-pugh", "meld-na", "anion-gap", "centor-mcisaac", "imc", "braden",
]);

export type CalculadoraPublica = CalculadoraItem & { aberta: boolean };

export const calculadorasPublicas: CalculadoraPublica[] = calculadorasLista.map((c) => ({
  ...c,
  aberta: CALCULADORAS_ABERTAS.has(c.slug),
}));

export function getCalculadoraPublica(slug: string) {
  return calculadorasPublicas.find((c) => c.slug === slug);
}

/** Grupos da página índice, na ordem de exibição. */
export const GRUPOS_CALCULADORAS: { titulo: string; especialidades: string[] }[] = [
  { titulo: "Emergência e UTI", especialidades: ["Emergência", "Urgência/Emergência", "Pneumologia/UTI", "Clínica Médica/Emergência"] },
  { titulo: "Cardiologia", especialidades: ["Cardiologia"] },
  { titulo: "Pneumologia", especialidades: ["Pneumologia"] },
  { titulo: "Clínica médica", especialidades: ["Clínica Médica", "Clínica Geral", "Hematologia", "Infectologia"] },
  { titulo: "Nefrologia e hepatologia", especialidades: ["Nefrologia", "Gastroenterologia"] },
];

export function linkTeste(slug: string) {
  return `/teste?utm_source=site&utm_medium=calculadora-publica&utm_campaign=seo-calculadoras&utm_content=${slug}`;
}
