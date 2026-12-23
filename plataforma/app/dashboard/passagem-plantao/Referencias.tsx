// Referências exibidas no fim da página de cada modelo (só no site; não entram no PDF).

interface Ref {
  cit: string;
  nota: string;
}

interface Grupo {
  titulo: string;
  refs: Ref[];
}

const REFS: Record<"ipass" | "sbar", Grupo[]> = {
  ipass: [
    {
      titulo: "Estudos primários de efetividade",
      refs: [
        {
          cit: "Starmer AJ, Spector ND, Srivastava R, et al. Changes in Medical Errors after Implementation of a Handoff Program. N Engl J Med. 2014;371:1803-1812.",
          nota: "Estudo multicêntrico em 9 hospitais pediátricos acadêmicos: redução relativa de 23% nos erros médicos (24,5 vs 18,8 por 100 internações) e de 30% nos eventos adversos evitáveis (4,7 vs 3,3 por 100 internações), sem mudança nos não evitáveis. Melhorou a qualidade das passagens escrita e verbal, sem aumentar o tempo de passagem. Desenho antes-depois (não estabelece causalidade), testado só em enfermarias pediátricas.",
        },
        {
          cit: "Starmer AJ, Spector ND, O'Toole JK, et al. Implementation of the I-PASS Handoff Program in Diverse Clinical Environments: A Multicenter Prospective Effectiveness Implementation Study. J Hosp Med. 2023. PMID 36326255.",
          nota: "32 hospitais (12 comunitários, 20 acadêmicos) e várias especialidades. Eventos adversos ligados à passagem, relatados pelos residentes, caíram 47%, e aumentou a inclusão dos cinco elementos do I-PASS nas passagens verbal e escrita. Efeito semelhante em adultos e crianças e em hospitais comunitários e acadêmicos.",
        },
      ],
    },
    {
      titulo: "Revisão sistemática",
      refs: [
        {
          cit: "McCarthy S, Motala A, Lawson E, Shekelle PG. Use of Structured Handoff Protocols for Within-Hospital Unit Transitions: A Systematic Review From Making Healthcare Safer IV. BMJ Qual Saf. 2025;34(10):680-690. PMID 40306923.",
          nota: "Dez estudos originais: evidência de certeza moderada de que o I-PASS reduz erros médicos e eventos adversos. Para o SBAR, a certeza foi baixa.",
        },
      ],
    },
    {
      titulo: "Estudos de implementação",
      refs: [
        {
          cit: "Shahian DM, McEachern K, Rossi L, Chisari RG, Mort E. Large-Scale Implementation of the I-PASS Handover System at an Academic Medical Centre. BMJ Qual Saf. 2017. PMID 28280074.",
          nota: "Mais de 6.000 profissionais treinados. A adesão melhorou, mas a síntese pelo receptor (read-back) foi o elemento menos adotado. Modelos no prontuário eletrônico ajudaram na aceitação.",
        },
        {
          cit: "Khan A, Patel SJ, Anderson M, et al. Implementing a Family-Centered Rounds Intervention Using Novel Mentor-Trios. Pediatrics. 2024.",
          nota: "Os danos relatados pelos residentes não caíram significativamente no geral; houve redução em hospitais maiores e naqueles com maior engajamento da enfermagem ou melhor adesão ao I-PASS.",
        },
        {
          cit: "Abdelrahman MM, Hashem R, El-Boudy DF, Elsehrawy MG. Enhancing Nurses' Handoff Practices Through Simulation-Based I-PASS Training. J Clin Nurs. 2026.",
          nota: "Descreve os cinco componentes do I-PASS e cita outras adaptações da ferramenta.",
        },
      ],
    },
  ],
  sbar: [
    {
      titulo: "Revisões sistemáticas (evidência mais forte)",
      refs: [
        {
          cit: "Müller M, Jürgens J, Redaèlli M, et al. Impact of the communication and patient hand-off tool SBAR on patient safety: a systematic review. BMJ Open. 2018. PMID 30139905.",
          nota: "11 estudos: evidência moderada de melhora na segurança do paciente, sobretudo na comunicação por telefone. Aponta falta de pesquisas de alta qualidade.",
        },
        {
          cit: "Lo L, Rotteau L, Shojania K. Can SBAR be implemented with high fidelity and does it improve communication between healthcare workers? A systematic review. BMJ Open. 2021. PMID 34921087.",
          nota: "28 estudos. Uso com alta fidelidade e comunicação mais clara ocorreram principalmente em ambiente de treinamento. Melhora em desfechos do paciente só apareceu com intervenções combinadas, como escores de alerta precoce e times de resposta rápida.",
        },
        {
          cit: "McCarthy S, Motala A, Lawson E, Shekelle PG. Use of structured handoff protocols for within-hospital unit transitions: a systematic review from Making Healthcare Safer IV. BMJ Quality & Safety. 2025. PMID 40306923.",
          nota: "Evidência de baixa certeza de que o SBAR melhora desfechos de segurança, contra certeza moderada para o I-PASS.",
        },
      ],
    },
    {
      titulo: "Estudos de implementação e descritivos",
      refs: [
        {
          cit: "Gadea-Company P, Casal Angulo C, Hurtado Navarro C. Impact of the implementation of the ISBAR tool in a lithotripsy and endourological unit. PLoS One. 2023.",
          nota: "Descreve a variante ISBAR e seu reconhecimento por Joint Commission, AHRQ, IHI e OMS.",
        },
        {
          cit: "Burger D, Jordan S, Kyriacos U. Validation of a modified early warning score-linked SBAR communication tool: a mixed methods study. Journal of Clinical Nursing. 2017.",
          nota: "Traz as definições de cada componente do SBAR.",
        },
        {
          cit: "Lakhani A, Fatima S, Khawaja A, et al. Improving the safety of outpatient to Emergency Department transfers: a quality improvement study in a tertiary hospital in Pakistan. PLoS One. 2025.",
          nota: "Usou o SBAR alinhado ao Safer Handover Toolkit da OMS.",
        },
        {
          cit: "Darawsheh R, Malhis L, Abuhalima D, et al. Perceptions, satisfaction, and barriers to SBAR communication among ICU and non-ICU nurses: a multicentre cross-sectional study in Palestinian hospitals. Scientific Reports. 2026.",
          nota: "Registra que o SBAR se originou na Marinha dos EUA.",
        },
      ],
    },
  ],
};

export default function Referencias({ modelo }: { modelo: "ipass" | "sbar" }) {
  return (
    <details className="group rounded-[22px] bg-white dark:bg-[#0b2238] ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 p-4">
      <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-sm font-bold text-[#0f2d4a] dark:text-white">
        Referências do modelo {modelo === "ipass" ? "I-PASS" : "SBAR"}
        <svg className="transition-transform group-open:rotate-180" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
      </summary>
      <div className="mt-3 space-y-4">
        {REFS[modelo].map((g) => (
          <div key={g.titulo}>
            <p className="text-xs font-bold uppercase tracking-wide text-[#1a6aad] dark:text-[#3db8d4] mb-2">{g.titulo}</p>
            <ol className="space-y-2.5">
              {g.refs.map((r) => (
                <li key={r.cit} className="text-sm">
                  <p className="text-zinc-800 dark:text-[#e3eef6] font-medium">{r.cit}</p>
                  <p className="text-zinc-500 dark:text-[#9ec4de] mt-0.5">{r.nota}</p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </details>
  );
}
