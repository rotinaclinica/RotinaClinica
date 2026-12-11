import type { OpcaoCartao } from "@/app/components/CartoesEscolha";

export type ModeloNota = "livre" | "tarefas" | "estudo";

// Opções da tela "Nova anotação". Os modelos são só estrutura (títulos e
// caixas de marcar), sem texto clínico.
export const MODELOS_NOTA: OpcaoCartao<ModeloNota>[] = [
  {
    id: "livre",
    sigla: ["L", "i", "v", "r", "e"],
    titulo: "Livre",
    desc: "Página em branco, para escrever do seu jeito.",
    itens: [
      { k: "N", v: "Negrito, listas e alinhamento" },
      { k: "↓", v: "Copiar ou baixar em PDF" },
    ],
    cor: "#f5a524",
    rgb: "245, 165, 36",
  },
  {
    id: "tarefas",
    sigla: ["T", "a", "r", "e", "f", "a", "s"],
    titulo: "Tarefas",
    desc: "Lista do plantão: um toque marca como feito, Enter cria a próxima tarefa.",
    itens: [
      { k: "☐", v: "Pendências" },
      { k: "☐", v: "Exames para checar" },
      { k: "☐", v: "Reavaliar" },
      { k: "☐", v: "Passar no fim do plantão" },
    ],
    cor: "#3db8d4",
    rgb: "61, 184, 212",
    selo: "Para o plantão",
  },
  {
    id: "estudo",
    sigla: ["E", "s", "t", "u", "d", "o"],
    titulo: "Estudo",
    desc: "Resumo de um tema, com os tópicos que caem na prática.",
    itens: [
      { k: "1", v: "Definição" },
      { k: "2", v: "Quando suspeitar" },
      { k: "3", v: "Diagnóstico" },
      { k: "4", v: "Tratamento" },
      { k: "5", v: "Dicas e pegadinhas" },
    ],
    cor: "#a29bfe",
    rgb: "162, 155, 254",
  },
];

// HTML dos modelos. Estilos em globals.css (.rc-nota). A caixa de marcar é um
// <span> não editável com ☐/☑ dentro (o PDF troca por [ ] e [x]).
export const CAIXA_HTML = '<span class="nota-cx" contenteditable="false">☐</span>';
export const itemHtml = () => `<p class="nota-item" data-ph="Escreva a tarefa">${CAIXA_HTML}<br></p>`;
const secao = (t: string) => `<p class="nota-sec">${t}</p>`;
const texto = (ph: string) => `<p class="nota-txt" data-ph="${ph}"><br></p>`;

export function conteudoModelo(m: ModeloNota): { titulo: string; html: string } {
  if (m === "tarefas") {
    const hoje = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
    const html = ["Pendências", "Exames para checar", "Reavaliar", "Passar no fim do plantão"]
      .map(t => secao(t) + itemHtml())
      .join("");
    return { titulo: `Plantão ${hoje}`, html };
  }
  if (m === "estudo") {
    const html = ["Definição", "Quando suspeitar", "Diagnóstico", "Tratamento", "Dicas e pegadinhas", "Referência"]
      .map(t => secao(t) + texto("Escreva aqui…"))
      .join("");
    return { titulo: "", html };
  }
  return { titulo: "", html: "" };
}
