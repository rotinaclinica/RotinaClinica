"use client";

// Tela de escolha do modelo de passagem: cartões escuros com sigla grande,
// brilho que segue o dedo/mouse e letras que acendem em sequência no hover/foco.

import CartoesEscolha, { type OpcaoCartao } from "@/app/components/CartoesEscolha";

export type ModeloEscolha = "ipass" | "sbar" | "livre";

const OPCOES: OpcaoCartao<ModeloEscolha>[] = [
  {
    id: "ipass",
    sigla: ["I", "P", "A", "S", "S"],
    titulo: "I-PASS",
    desc: "O modelo de passagem médica mais estudado. Começa pela gravidade e fecha com o receptor repetindo o plano.",
    itens: [
      { k: "I", v: "Gravidade" },
      { k: "P", v: "Resumo do paciente" },
      { k: "A", v: "Ações e pendências" },
      { k: "S", v: "Situação e contingência" },
      { k: "S", v: "Síntese pelo receptor" },
    ],
    cor: "#3db8d4",
    rgb: "61, 184, 212",
    selo: "Mais estudado",
  },
  {
    id: "sbar",
    sigla: ["S", "B", "A", "R"],
    titulo: "SBAR",
    desc: "Estrutura rápida, conhecida por toda a equipe multiprofissional. Boa para casos objetivos.",
    itens: [
      { k: "S", v: "Situação" },
      { k: "B", v: "Breve histórico" },
      { k: "A", v: "Avaliação" },
      { k: "R", v: "Recomendação" },
    ],
    cor: "#a29bfe",
    rgb: "162, 155, 254",
  },
  {
    id: "livre",
    sigla: ["L", "i", "v", "r", "e"],
    titulo: "Livre",
    desc: "Sem sigla, no formato da evolução que você já escreve todo plantão.",
    itens: [
      { k: "1", v: "HDA" },
      { k: "2", v: "Antecedentes" },
      { k: "3", v: "Exame físico e exames" },
      { k: "4", v: "Condutas" },
      { k: "5", v: "Pendências" },
    ],
    cor: "#f5a524",
    rgb: "245, 165, 36",
  },
];

export default function EscolhaModelo({ onEscolher }: { onEscolher: (m: ModeloEscolha) => void }) {
  return (
    <div className="space-y-6">
      <div className="rc-pop">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1a6aad] dark:text-[#3db8d4]">Passo 1 de 2</p>
        <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-[#0f2d4a] dark:text-white">
          Como você quer passar o plantão?
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-[#9ec4de]">
          Escolha a estrutura. Dá para trocar depois sem perder nada do que foi digitado.
        </p>
      </div>

      <CartoesEscolha opcoes={OPCOES} onEscolher={onEscolher} />

      <div className="rc-pop flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-[#9ec4de]" style={{ animationDelay: "480ms" }}>
        <span className="inline-flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
          Nada sai do seu aparelho
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
          PDF pronto para o WhatsApp
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg>
          Pacientes ilimitados
        </span>
      </div>
    </div>
  );
}
