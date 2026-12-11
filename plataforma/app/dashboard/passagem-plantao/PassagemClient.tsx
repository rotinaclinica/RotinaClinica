"use client";

// Passagem de plantão — tudo no navegador (LGPD): nenhum dado de paciente vai ao servidor.
// O PDF é gerado com jsPDF no próprio aparelho; o rascunho (opcional) fica só no localStorage
// e expira em 24 h. O rastreio de uso envia apenas a ação ("pdf", "compartilhar", "whatsapp").

import { useEffect, useRef, useState } from "react";
import type { jsPDF as JsPDFType } from "jspdf";
import { trackEvento } from "@/lib/track-evento";
import Referencias from "./Referencias";

type Modelo = "ipass" | "sbar" | "livre";
type Gravidade = "" | "estavel" | "observar" | "instavel";
type Campo = "quadro" | "antecedentes" | "avaliacao" | "condutas" | "pendencias" | "contingencia";

interface Paciente {
  id: string;
  nome: string;
  idade: string;
  leito: string;
  gravidade: Gravidade;
  quadro: string;
  antecedentes: string;
  avaliacao: string;
  condutas: string;
  pendencias: string;
  contingencia: string;
  /** Cartão fechado e formatado (true) ou em edição */
  salvo?: boolean;
}

interface Rascunho {
  modelo: Modelo | null;
  pacientes: Paciente[];
  salvoEm: number;
}

const LABEL = "flex items-center text-xs font-bold uppercase tracking-wide text-[#0f2d4a]/70 dark:text-[#9ec4de] mb-1.5";
const INPUT = "w-full rounded-xl border border-[#dbe8f1] dark:border-white/15 bg-white dark:bg-[#0f1b2d] px-3 py-2.5 text-[15px] text-zinc-800 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-[#9ec4de]/50 focus:outline-none focus:ring-2 focus:ring-[#3db8d4]/60 focus:border-[#3db8d4]";

const STORAGE_KEY = "rc-passagem-plantao-v1";
const PREF_KEY = "rc-passagem-plantao-salvar";
const RASCUNHO_TTL_MS = 24 * 60 * 60 * 1000;

const GRAVIDADES: { v: Exclude<Gravidade, "">; label: string; on: string; pdf: [number, number, number] }[] = [
  { v: "estavel", label: "Estável", on: "bg-emerald-500 text-white border-emerald-500", pdf: [16, 150, 100] },
  { v: "observar", label: "Observar", on: "bg-amber-400 text-[#0f2d4a] border-amber-400", pdf: [214, 150, 10] },
  { v: "instavel", label: "Instável", on: "bg-red-500 text-white border-red-500", pdf: [214, 48, 49] },
];

interface CampoDef {
  campo: Campo;
  letra: string;
  label: string;
  dica: string;
  linhas: number;
}

const CAMPOS: Record<Modelo, CampoDef[]> = {
  ipass: [
    { campo: "quadro", letra: "P", label: "Resumo do paciente: quadro clínico", dica: "Diagnóstico/motivo da internação, evolução e estado atual", linhas: 3 },
    { campo: "antecedentes", letra: "P", label: "Antecedentes", dica: "Comorbidades, alergias, medicações em uso", linhas: 2 },
    { campo: "pendencias", letra: "A", label: "Ações / pendências", dica: "Uma por linha: o que fazer, quando e quem (ex.: Repetir eletrólitos às 22h)", linhas: 3 },
    { campo: "contingencia", letra: "S", label: "Situação e contingência", dica: "Se… então… (o que fazer se piorar); status de reanimação", linhas: 2 },
  ],
  sbar: [
    { campo: "quadro", letra: "S", label: "Situação", dica: "Quadro clínico atual e motivo da passagem", linhas: 3 },
    { campo: "antecedentes", letra: "B", label: "Breve histórico", dica: "Internação, comorbidades, alergias, medicações em uso", linhas: 2 },
    { campo: "avaliacao", letra: "A", label: "Avaliação", dica: "Sinais vitais, exame, exames e sua impressão clínica", linhas: 3 },
    { campo: "pendencias", letra: "R", label: "Recomendação / pendências", dica: "Uma por linha: o que fazer, quando e o que reavaliar", linhas: 3 },
  ],
  livre: [
    { campo: "quadro", letra: "", label: "HDA", dica: "História da doença atual e evolução", linhas: 3 },
    { campo: "antecedentes", letra: "", label: "Antecedentes", dica: "Comorbidades, alergias, medicações em uso", linhas: 2 },
    { campo: "avaliacao", letra: "", label: "Exame físico e exames complementares", dica: "Só os achados relevantes", linhas: 3 },
    { campo: "condutas", letra: "", label: "Condutas", dica: "O que já foi feito/prescrito", linhas: 2 },
    { campo: "pendencias", letra: "", label: "Pendências", dica: "Uma por linha (ex.: Checar resultado de exame às 22h)", linhas: 3 },
  ],
};

const MODELO_INFO: Record<Modelo, { nome: string; resumo: string; desc: string; selo?: string }> = {
  ipass: {
    nome: "I-PASS",
    resumo: "Gravidade · Resumo do paciente · Ações · Situação/contingência · Síntese pelo receptor",
    desc: "Modelo de passagem médica mais estudado. Começa pela gravidade e fecha com o receptor repetindo o plano.",
    selo: "Mais estudado",
  },
  sbar: {
    nome: "SBAR",
    resumo: "Situação · Breve histórico · Avaliação · Recomendação",
    desc: "Estrutura rápida e conhecida pela equipe multiprofissional, boa para passar casos objetivos.",
  },
  livre: {
    nome: "Livre",
    resumo: "HDA · Antecedentes · Exame físico e exames · Condutas · Pendências",
    desc: "Sem sigla, no formato da evolução: HDA, antecedentes, achados relevantes, condutas e pendências.",
  },
};

function novoPaciente(): Paciente {
  return {
    id: Math.random().toString(36).slice(2, 10),
    nome: "", idade: "", leito: "", gravidade: "",
    quadro: "", antecedentes: "", avaliacao: "", condutas: "", pendencias: "", contingencia: "",
  };
}

function vazio(p: Paciente) {
  return !p.nome && !p.idade && !p.leito && !p.gravidade && !p.quadro && !p.antecedentes && !p.avaliacao && !p.condutas && !p.pendencias && !p.contingencia;
}

function carimbo(d: Date) {
  const data = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return { data, hora, texto: `${data} ${hora}` };
}

function nomeArquivo(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `passagem-plantao-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}h${p(d.getMinutes())}.pdf`;
}

// As fontes padrão do jsPDF só têm Latin-1: troca símbolos comuns em texto clínico.
function pdfSafe(s: string) {
  return s
    .replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080))
    .replace(/[⁰¹²³⁴-⁹]/g, (c) => ({ "⁰": "0", "¹": "1", "²": "2", "³": "3" } as Record<string, string>)[c] ?? String(c.charCodeAt(0) - 0x2070))
    .replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/[→⇒]/g, "->").replace(/←/g, "<-")
    .replace(/↑/g, "(+)").replace(/↓/g, "(-)")
    .replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, "...").replace(/[•·]/g, "-")
    .replace(/[^\x09\x0a\x0d\x20-\x7e\xa0-\xff–—]/g, "");
}

function identificacao(p: Paciente) {
  const idade = p.idade.trim();
  return [
    p.nome.trim() || "Paciente",
    idade ? `${idade}${/^d+$/.test(idade) ? " anos" : ""}` : "",
    p.leito.trim() ? `Leito ${p.leito.trim()}` : "",
  ].filter(Boolean).join(" · ");
}

function linhasPendencias(s: string) {
  return s.split(/\r?\n/).map((l) => l.replace(/^\s*[-•*–]\s*/, "").trim()).filter(Boolean);
}

function gerarPdf(JsPDF: typeof JsPDFType, modelo: Modelo, pacientes: Paciente[], quando: Date): Blob {
  const doc = new JsPDF({ unit: "mm", format: "a4" });
  const W = 210, H = 297, M = 15, LARG = W - 2 * M;
  const { texto } = carimbo(quando);
  let y = M;

  const cabecalho = () => {
    doc.setFillColor(15, 45, 74);
    doc.rect(0, 0, W, 24, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Passagem de plantão", M, 11);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(texto, M, 18);
    const qtd = `${pacientes.length} paciente${pacientes.length > 1 ? "s" : ""}`;
    doc.text(modelo === "livre" ? qtd : `Modelo ${MODELO_INFO[modelo].nome}  -  ${qtd}`, W - M, 18, { align: "right" });
    y = 32;
  };

  const garantir = (altura: number) => {
    if (y + altura > H - 18) {
      doc.addPage();
      cabecalho();
    }
  };

  cabecalho();

  pacientes.forEach((p, i) => {
    // Título do paciente
    const ident = [
      `${i + 1}. ${pdfSafe(p.nome.trim()) || "Paciente"}`,
      p.idade.trim() ? `${pdfSafe(p.idade.trim())}${/^\d+$/.test(p.idade.trim()) ? " anos" : ""}` : "",
      p.leito.trim() ? `Leito ${pdfSafe(p.leito.trim())}` : "",
    ].filter(Boolean).join("  -  ");

    garantir(38); // nome + início do primeiro campo, para não ficar órfão no pé da página
    doc.setDrawColor(210, 225, 235);
    doc.setLineWidth(0.4);
    doc.line(M, y, W - M, y);
    y += 7;
    doc.setTextColor(15, 45, 74);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(ident, M, y);

    const g = GRAVIDADES.find((x) => x.v === p.gravidade);
    if (g) {
      doc.setFontSize(9);
      const rotulo = g.label.toUpperCase();
      const lw = doc.getTextWidth(rotulo) + 6;
      doc.setFillColor(...g.pdf);
      doc.roundedRect(W - M - lw, y - 4.6, lw, 6.2, 1.5, 1.5, "F");
      doc.setTextColor(255, 255, 255);
      doc.text(rotulo, W - M - lw / 2, y, { align: "center" });
    }
    y += 6;

    for (const def of CAMPOS[modelo]) {
      const valor = (p[def.campo] ?? "").trim();
      if (!valor) continue;
      const rotulo = def.letra ? `${def.letra} - ${def.label}` : def.label;

      if (def.campo === "pendencias") {
        const itens = linhasPendencias(valor);
        garantir(12);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(26, 106, 173);
        doc.text(pdfSafe(rotulo).toUpperCase(), M, y);
        y += 5;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10.5);
        doc.setTextColor(30, 41, 59);
        for (const item of itens) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(10.5);
          const linhas = doc.splitTextToSize(pdfSafe(item), LARG - 7) as string[];
          garantir(linhas.length * 5 + 1);
          doc.setDrawColor(100, 116, 139);
          doc.setLineWidth(0.3);
          doc.rect(M + 0.5, y - 3.2, 3.4, 3.4);
          doc.text(linhas, M + 7, y);
          y += linhas.length * 5 + 0.8;
        }
        y += 2;
        continue;
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      const linhas = doc.splitTextToSize(pdfSafe(valor), LARG) as string[];
      garantir(10);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(26, 106, 173);
      doc.text(pdfSafe(rotulo).toUpperCase(), M, y);
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(30, 41, 59);
      for (const l of linhas) {
        garantir(5);
        doc.text(l, M, y);
        y += 5;
      }
      y += 2;
    }
    y += 3;
  });

  // Fecha o ciclo (I-PASS: síntese pelo receptor)
  garantir(22);
  doc.setDrawColor(210, 225, 235);
  doc.line(M, y, W - M, y);
  y += 7;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 45, 74);
  doc.setDrawColor(100, 116, 139);
  doc.rect(M + 0.5, y - 3.2, 3.4, 3.4);
  doc.text("Receptor repetiu e confirmou pendências e planos (síntese / read-back)", M + 7, y);
  y += 9;
  doc.setFont("helvetica", "normal");
  doc.text("Recebido por: _____________________________________   Horário: ________", M, y);

  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 130, 145);
    doc.text("Uso interno da equipe. Contém dados de saúde: não encaminhe a terceiros.", M, H - 10);
    doc.setTextColor(61, 184, 212);
    doc.text("Gerado com Rotina Clínica - rotinaclinica.com", M, H - 6);
    doc.setTextColor(120, 130, 145);
    doc.text(`${i}/${total}`, W - M, H - 10, { align: "right" });
  }

  return doc.output("blob");
}

// Só celular/tablet usa a folha de compartilhar com arquivo (ela lista o WhatsApp).
// No computador (Windows/Mac) a folha do sistema não oferece o WhatsApp: baixa + wa.me.
function ehCelular() {
  const uaData = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData;
  if (uaData?.mobile) return true;
  const ua = navigator.userAgent;
  return /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

function baixar(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function lerRascunho(): Rascunho | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const r = JSON.parse(raw) as Rascunho;
    if (!r?.salvoEm || Date.now() - r.salvoEm > RASCUNHO_TTL_MS || !Array.isArray(r.pacientes)) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return r;
  } catch {
    return null;
  }
}

export default function PassagemClient() {
  const [modelo, setModelo] = useState<Modelo | null>(null);
  const [pacientes, setPacientes] = useState<Paciente[]>(() => [novoPaciente()]);
  const [salvar, setSalvar] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmarLimpar, setConfirmarLimpar] = useState(false);
  const jsPdfRef = useRef<typeof JsPDFType | null>(null);

  // Pré-carrega o jsPDF para que gerar/compartilhar rode síncrono dentro do clique
  // (o compartilhamento do celular exige o gesto do usuário ainda "ativo").
  useEffect(() => {
    import("jspdf").then((m) => { jsPdfRef.current = m.jsPDF; }).catch(() => {});
  }, []);

  // Restaura rascunho/preferência após montar (localStorage não existe no servidor)
  useEffect(() => {
    const pref = localStorage.getItem(PREF_KEY) === "1";
    const r = pref ? lerRascunho() : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura única do localStorage após hidratação
    setSalvar(pref);
    if (r) {
      setModelo(r.modelo === "sbar" || r.modelo === "ipass" || r.modelo === "livre" ? r.modelo : null);
      setPacientes(r.pacientes.length ? r.pacientes : [novoPaciente()]);
    }
    setPronto(true);
  }, []);

  // Salva rascunho só se o usuário optou por isso
  useEffect(() => {
    if (!pronto) return;
    if (salvar) {
      localStorage.setItem(PREF_KEY, "1");
      const r: Rascunho = { modelo, pacientes, salvoEm: Date.now() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
    } else {
      localStorage.removeItem(PREF_KEY);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [pronto, salvar, modelo, pacientes]);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 4000);
    return () => clearTimeout(t);
  }, [msg]);

  function atualizar(id: string, patch: Partial<Paciente>) {
    setPacientes((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function salvarPaciente(id: string) {
    const p = pacientes.find((x) => x.id === id);
    if (!p || vazio(p)) { setMsg("Preencha algum campo antes de salvar."); return; }
    atualizar(id, { salvo: true });
  }

  // Novo paciente: fecha (formata) os que já têm conteúdo
  function adicionar() {
    setPacientes((ps) => [...ps.map((p) => (vazio(p) ? p : { ...p, salvo: true })), novoPaciente()]);
  }

  function remover(id: string) {
    setPacientes((ps) => (ps.length === 1 ? [novoPaciente()] : ps.filter((p) => p.id !== id)));
  }

  function mover(id: string, dir: -1 | 1) {
    setPacientes((ps) => {
      const i = ps.findIndex((p) => p.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= ps.length) return ps;
      const n = [...ps];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  }

  function limparTudo() {
    setPacientes([novoPaciente()]);
    localStorage.removeItem(STORAGE_KEY);
    setConfirmarLimpar(false);
    setMsg("Tudo apagado deste aparelho.");
  }

  function montarPdf(): { file: File; blob: Blob; quando: Date } | null {
    const validos = pacientes.filter((p) => !vazio(p));
    if (!validos.length) {
      setMsg("Preencha ao menos um paciente.");
      return null;
    }
    const JsPDF = jsPdfRef.current;
    if (!JsPDF) {
      setMsg("Carregando gerador de PDF… tente de novo em um instante.");
      return null;
    }
    const quando = new Date();
    const blob = gerarPdf(JsPDF, modelo ?? "livre", validos, quando);
    const file = new File([blob], nomeArquivo(quando), { type: "application/pdf" });
    return { file, blob, quando };
  }

  function onGerar() {
    const r = montarPdf();
    if (!r) return;
    baixar(r.blob, r.file.name);
    trackEvento("passagem", "pdf");
    setMsg("PDF gerado.");
  }

  async function onWhatsApp() {
    const r = montarPdf();
    if (!r) return;
    const texto = `Passagem de plantão – ${carimbo(r.quando).texto}`;

    // Celular: compartilha o arquivo direto (abre a folha de compartilhamento → WhatsApp)
    if (ehCelular() && typeof navigator.share === "function" && navigator.canShare?.({ files: [r.file] })) {
      try {
        await navigator.share({ files: [r.file], title: "Passagem de plantão", text: texto });
        trackEvento("passagem", "compartilhar");
        return;
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return; // usuário cancelou
        // cai no fallback abaixo
      }
    }

    // Computador: link do WhatsApp não anexa arquivo — baixa o PDF e abre a conversa com a mensagem
    baixar(r.blob, r.file.name);
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener,noreferrer");
    trackEvento("passagem", "whatsapp");
    setMsg("PDF baixado. Anexe o arquivo na conversa do WhatsApp.");
  }

  const preenchidos = pacientes.filter((p) => !vazio(p)).length;

  if (!pronto) return <div className="h-64" aria-busy="true" />;

  if (!modelo) {
    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-lg font-extrabold text-[#0f2d4a] dark:text-white">Escolha o modelo da passagem</h2>
          <p className="text-sm text-zinc-500 dark:text-[#9ec4de] mt-0.5">Dá para trocar depois sem perder o que já foi preenchido.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {(["ipass", "sbar", "livre"] as Modelo[]).map((m) => {
            const info = MODELO_INFO[m];
            return (
              <button key={m} type="button" onClick={() => setModelo(m)}
                className="group relative text-left rounded-2xl bg-white dark:bg-[#172741] border border-[#dbe8f1] dark:border-white/10 p-4 sm:p-5 shadow-sm hover:border-[#3db8d4] hover:shadow-md transition-all flex flex-col">
                {info.selo && (
                  <span className="absolute top-3 right-3 rounded-full bg-[#3db8d4]/15 text-[#0f6b86] dark:text-[#3db8d4] text-[10px] font-bold uppercase tracking-wide px-2 py-0.5">{info.selo}</span>
                )}
                <span className="text-xl font-extrabold text-[#0f2d4a] dark:text-white">{info.nome}</span>
                <span className="mt-1 text-xs font-semibold text-[#1a6aad] dark:text-[#3db8d4]">{info.resumo}</span>
                <span className="mt-2 text-sm text-zinc-600 dark:text-[#c3dbeb] flex-1">{info.desc}</span>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#0f2d4a] dark:text-white group-hover:text-[#1a6aad] dark:group-hover:text-[#3db8d4]">
                  Usar este modelo
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-zinc-500 dark:text-[#9ec4de]">
          Os dados digitados ficam só neste aparelho: nada é enviado ou salvo no servidor do Rotina Clínica.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-28 lg:pb-24">
      {/* Aviso LGPD */}
      <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 dark:bg-[#2e2714] dark:border-amber-400/30 p-3.5 text-sm text-amber-900 dark:text-amber-100">
        <svg className="flex-shrink-0 mt-0.5" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        <p>
          Use só <strong>primeiro nome ou iniciais</strong>. Os dados ficam apenas neste aparelho: nada é enviado ou salvo no servidor do Rotina Clínica.
        </p>
      </div>

      {/* Modelo */}
      <section className="rounded-2xl bg-white dark:bg-[#172741] border border-[#dbe8f1] dark:border-white/10 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
          <div>
            <p className="text-sm font-bold text-[#0f2d4a] dark:text-white">Modelo {MODELO_INFO[modelo].nome}</p>
            <p className="text-xs text-zinc-500 dark:text-[#9ec4de] mt-0.5">{MODELO_INFO[modelo].resumo}</p>
          </div>
          <button type="button" onClick={() => setModelo(null)}
            className="self-start px-3 py-1.5 rounded-lg border border-[#dbe8f1] dark:border-white/15 text-sm font-semibold text-[#1a6aad] dark:text-[#3db8d4] hover:bg-[#3db8d4]/10">
            Trocar modelo
          </button>
        </div>
      </section>

      {/* Pacientes */}
      {pacientes.map((p, i) => (
        <section key={p.id} className="rounded-2xl bg-white dark:bg-[#172741] border border-[#dbe8f1] dark:border-white/10 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#f6fafc] dark:bg-white/5 border-b border-[#dbe8f1] dark:border-white/10">
            <div className="min-w-0 flex items-center gap-2">
              <p className="text-sm font-bold text-[#0f2d4a] dark:text-white break-words">
                {i + 1}. {p.salvo ? identificacao(p) : "Paciente " + (i + 1)}
              </p>
              {p.salvo && p.gravidade && (() => { const g = GRAVIDADES.find((x) => x.v === p.gravidade)!; return (
                <span className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${g.on}`}>{g.label}</span>
              ); })()}
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => mover(p.id, -1)} disabled={i === 0} aria-label="Mover para cima"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/10 disabled:opacity-30">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15" /></svg>
              </button>
              <button type="button" onClick={() => mover(p.id, 1)} disabled={i === pacientes.length - 1} aria-label="Mover para baixo"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/10 disabled:opacity-30">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
              </button>
              <button type="button" onClick={() => remover(p.id)} aria-label={`Remover paciente ${i + 1}`}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
              </button>
            </div>
          </div>

          {p.salvo ? (
          <div className="p-4 space-y-3">
            {CAMPOS[modelo].filter((def) => (p[def.campo] ?? "").trim()).map((def) => (
              <div key={def.campo}>
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#1a6aad] dark:text-[#3db8d4]">
                  {def.letra ? `${def.letra} · ` : ""}{def.label}
                </p>
                {def.campo === "pendencias" ? (
                  <ul className="mt-1 space-y-1">
                    {linhasPendencias(p.pendencias).map((l, k) => (
                      <li key={k} className="flex gap-2 text-[15px] text-zinc-800 dark:text-[#e3eef6]">
                        <span className="mt-1 w-3.5 h-3.5 flex-shrink-0 rounded border border-zinc-400" aria-hidden="true" />
                        <span>{l}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-0.5 text-[15px] text-zinc-800 dark:text-[#e3eef6] whitespace-pre-line">{p[def.campo].trim()}</p>
                )}
              </div>
            ))}
            <button type="button" onClick={() => atualizar(p.id, { salvo: false })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#dbe8f1] dark:border-white/15 text-sm font-semibold text-[#1a6aad] dark:text-[#3db8d4] hover:bg-[#3db8d4]/10">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
              Editar
            </button>
          </div>
          ) : (
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-6 gap-3">
              <label className="col-span-6 sm:col-span-3">
                <span className={LABEL}>Primeiro nome ou iniciais</span>
                <input className={INPUT} value={p.nome} maxLength={30} autoComplete="off" placeholder="Ex.: J.S."
                  onChange={(e) => atualizar(p.id, { nome: e.target.value })} />
              </label>
              <label className="col-span-3 sm:col-span-1">
                <span className={LABEL}>Idade</span>
                <input className={INPUT} value={p.idade} maxLength={12} inputMode="numeric" autoComplete="off" placeholder="68"
                  onChange={(e) => atualizar(p.id, { idade: e.target.value })} />
              </label>
              <label className="col-span-3 sm:col-span-2">
                <span className={LABEL}>Leito <span className="font-normal normal-case text-zinc-400">(opcional)</span></span>
                <input className={INPUT} value={p.leito} maxLength={20} autoComplete="off" placeholder="Obs. 4"
                  onChange={(e) => atualizar(p.id, { leito: e.target.value })} />
              </label>
            </div>

            <div>
              <span className={LABEL}>{modelo === "ipass" ? "I · Gravidade" : "Gravidade (opcional)"}</span>
              <div className="grid grid-cols-3 gap-2">
                {GRAVIDADES.map((g) => (
                  <button key={g.v} type="button" aria-pressed={p.gravidade === g.v}
                    onClick={() => atualizar(p.id, { gravidade: p.gravidade === g.v ? "" : g.v })}
                    className={`py-2 rounded-xl border text-sm font-semibold transition-colors ${
                      p.gravidade === g.v ? g.on : "border-[#dbe8f1] dark:border-white/15 text-zinc-600 dark:text-[#c3dbeb] hover:bg-zinc-50 dark:hover:bg-white/5"
                    }`}>
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {CAMPOS[modelo].map((def) => (
              <label key={def.campo} className="block">
                <span className={LABEL}>
                  {def.letra && <span className="inline-flex items-center justify-center w-5 h-5 mr-1.5 rounded-md bg-[#0f2d4a] text-white text-[11px] dark:bg-[#3db8d4] dark:text-[#0f2d4a]">{def.letra}</span>}
                  {def.label}
                </span>
                <textarea className={`${INPUT} resize-y min-h-[3.5rem]`} rows={def.linhas} value={p[def.campo] ?? ""} placeholder={def.dica}
                  onChange={(e) => atualizar(p.id, { [def.campo]: e.target.value } as Partial<Paciente>)} />
              </label>
            ))}

            <button type="button" onClick={() => salvarPaciente(p.id)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1a6aad] text-white text-sm font-bold hover:bg-[#155a94]">
              Salvar paciente
            </button>
          </div>
          )}
        </section>
      ))}

      <button type="button" onClick={adicionar}
        className="w-full rounded-2xl border-2 border-dashed border-[#3db8d4]/60 py-3 text-sm font-bold text-[#1a6aad] dark:text-[#3db8d4] hover:bg-[#3db8d4]/10 transition-colors">
        + Adicionar paciente
      </button>

      {/* Rascunho / limpar */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl bg-white dark:bg-[#172741] border border-[#dbe8f1] dark:border-white/10 p-4">
        <label className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-[#c3dbeb] cursor-pointer">
          <input type="checkbox" className="mt-0.5 w-4 h-4 accent-[#1a6aad]" checked={salvar} onChange={(e) => setSalvar(e.target.checked)} />
          <span>
            Guardar rascunho neste aparelho
            <span className="block text-xs text-zinc-500 dark:text-[#9ec4de]">Apaga sozinho após 24 h. Evite em computador compartilhado.</span>
          </span>
        </label>
        {confirmarLimpar ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-zinc-600 dark:text-[#c3dbeb]">Apagar todos os pacientes?</span>
            <button type="button" onClick={limparTudo} className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-sm font-semibold">Apagar</button>
            <button type="button" onClick={() => setConfirmarLimpar(false)} className="px-3 py-1.5 rounded-lg text-sm font-semibold text-zinc-600 dark:text-[#c3dbeb]">Cancelar</button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmarLimpar(true)}
            className="self-start sm:self-auto px-3 py-1.5 rounded-lg border border-red-200 text-red-600 dark:border-red-400/40 dark:text-red-300 text-sm font-semibold hover:bg-red-50 dark:hover:bg-red-500/10">
            Limpar tudo
          </button>
        )}
      </section>

      {modelo !== "livre" && <Referencias modelo={modelo} />}

      {/* Barra de ações fixa */}
      <div className="fixed left-0 right-0 bottom-[64px] lg:bottom-0 lg:left-64 z-40 border-t border-[#dbe8f1] dark:border-white/10 bg-white/95 dark:bg-[#13233c]/95 backdrop-blur px-4 py-3">
        <div className="max-w-3xl lg:px-4 flex items-center gap-2">
          <span className="hidden sm:block text-xs text-zinc-500 dark:text-[#9ec4de] mr-auto">
            {preenchidos} paciente{preenchidos === 1 ? "" : "s"} preenchido{preenchidos === 1 ? "" : "s"}
          </span>
          <button type="button" onClick={onGerar}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f2d4a] text-white text-sm font-bold hover:bg-[#1a3f63] dark:bg-white/10 dark:hover:bg-white/15">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
            Gerar PDF
          </button>
          <button type="button" onClick={onWhatsApp}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25d366] text-white text-sm font-bold hover:bg-[#1ebe5b]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8 8 0 01-2.4-1.5 9 9 0 01-1.6-2c-.2-.3 0-.5.1-.6l.5-.5.3-.5a.5.5 0 000-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 00-.8.4 3.4 3.4 0 00-1 2.5 5.9 5.9 0 001.2 3.1 13.4 13.4 0 005.2 4.6c1.9.8 2.7.9 3.6.7a3.1 3.1 0 002-1.4 2.5 2.5 0 00.2-1.4c-.1-.1-.3-.2-.6-.4zM12 21.8a9.8 9.8 0 01-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1112 21.8zm0-21.6A11.8 11.8 0 001.8 17.9L.1 24l6.3-1.6A11.8 11.8 0 1012 .2z" /></svg>
            <span className="sm:hidden">WhatsApp</span>
            <span className="hidden sm:inline">Compartilhar no WhatsApp</span>
          </button>
        </div>
        {msg && (
          <p role="status" className="max-w-3xl lg:px-4 mt-2 text-xs font-semibold text-[#1a6aad] dark:text-[#3db8d4]">{msg}</p>
        )}
      </div>
    </div>
  );
}
