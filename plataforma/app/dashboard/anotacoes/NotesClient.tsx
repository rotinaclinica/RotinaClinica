"use client";
import { useState, useRef, useEffect } from "react";
import CartoesEscolha from "@/app/components/CartoesEscolha";
import { CursosHero, Seta } from "@/app/components/plataforma/ui";
import { MODELOS_NOTA, conteudoModelo, itemHtml, type ModeloNota } from "./modelos-nota";

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

const LIMIT = 50;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

// Caixa de marcar dos modelos: clicar em ☐ vira ☑ (e vice-versa) dentro do editor.
function alternarCaixa(x: number, y: number): boolean {
  type CaretDoc = Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  };
  const d = document as CaretDoc;
  let node: Node | null = null;
  let offset = 0;
  if (d.caretPositionFromPoint) {
    const p = d.caretPositionFromPoint(x, y);
    if (p) { node = p.offsetNode; offset = p.offset; }
  } else if (document.caretRangeFromPoint) {
    const r = document.caretRangeFromPoint(x, y);
    if (r) { node = r.startContainer; offset = r.startOffset; }
  }
  if (!node || node.nodeType !== Node.TEXT_NODE) return false;
  const t = node.textContent ?? "";
  for (const i of [offset, offset - 1]) {
    const c = t[i];
    if (c === "☐" || c === "☑") {
      node.textContent = t.slice(0, i) + (c === "☐" ? "☑" : "☐") + t.slice(i + 1);
      return true;
    }
  }
  return false;
}

function cursorEm(el: Node, fim = false) {
  const r = document.createRange();
  const ultimo = el.lastChild;
  if (ultimo?.nodeName === "BR") {
    // Linha vazia: o cursor fica antes do <br>, senão o texto cai na linha seguinte.
    r.setStartBefore(ultimo);
    r.collapse(true);
  } else {
    r.selectNodeContents(el);
    r.collapse(!fim);
  }
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(r);
}

// Enter nos modelos: depois de um título abre linha comum; numa tarefa cria a
// próxima tarefa (ou sai da lista se a atual estiver vazia).
function tratarEnter(editor: HTMLElement): boolean {
  const sel = window.getSelection();
  let n: Node | null = sel?.anchorNode ?? null;
  while (n && n.parentNode !== editor) n = n.parentNode;
  if (!(n instanceof HTMLElement)) return false;
  if (n.classList.contains("nota-sec")) {
    const p = document.createElement("p");
    p.innerHTML = "<br>";
    n.after(p);
    cursorEm(p);
    return true;
  }
  if (n.classList.contains("nota-item")) {
    const txt = (n.textContent ?? "").replace(/[☐☑]/g, "").trim();
    if (!txt) {
      const p = document.createElement("p");
      p.innerHTML = "<br>";
      n.replaceWith(p);
      cursorEm(p);
      return true;
    }
    const tmp = document.createElement("div");
    tmp.innerHTML = itemHtml();
    const novo = tmp.firstElementChild as HTMLElement;
    n.after(novo);
    cursorEm(novo, true);
    return true;
  }
  return false;
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function IconeMais() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
}

function IconeLapis({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>;
}

export default function NotesClient({ initialNotes }: { initialNotes: Note[] }) {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [open, setOpen] = useState<Note | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [escolhendo, setEscolhendo] = useState(false);
  const [busca, setBusca] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const cheio = notes.length >= LIMIT;
  const termo = busca.trim().toLowerCase();
  const visiveis = termo
    ? notes.filter(n => `${n.title} ${stripHtml(n.content)}`.toLowerCase().includes(termo))
    : notes;

  function acquireLock() {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    return true;
  }
  function releaseLock() {
    busyRef.current = false;
    setBusy(false);
  }

  useEffect(() => {
    if (open !== null && editorRef.current) {
      editorRef.current.innerHTML = open.content;
      // Nota nova de modelo: cursor já na primeira linha para escrever.
      if (!open.id) {
        const alvo = editorRef.current.querySelector(".nota-txt, .nota-item");
        if (alvo) { editorRef.current.focus(); cursorEm(alvo, true); }
      }
    }
  }, [open]);

  useEffect(() => {
    if (!escolhendo) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setEscolhendo(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [escolhendo]);

  function openNew() {
    setEscolhendo(true);
  }

  function escolherModelo(m: ModeloNota) {
    const { titulo, html } = conteudoModelo(m);
    setEscolhendo(false);
    setIsNew(true);
    setTitle(titulo);
    setOpen({ id: "", title: titulo, content: html, createdAt: "", updatedAt: "" });
  }

  function openNote(note: Note) {
    setIsNew(false);
    setTitle(note.title);
    setOpen(note);
  }

  function closeEditor() {
    setOpen(null);
    setIsNew(false);
  }

  async function save() {
    if (!open || !acquireLock()) return;
    const content = editorRef.current?.innerHTML ?? "";
    try {
      if (isNew) {
        const res = await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: title.trim() || "Sem título", content }),
        });
        if (!res.ok) {
          const err = await res.json();
          alert(err.error ?? "Erro ao salvar");
          return;
        }
        const note: Note = await res.json();
        setNotes(prev => [note, ...prev]);
        setOpen(note);
        setTitle(note.title);
        setIsNew(false);
      } else {
        await fetch(`/api/notes/${open.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: title.trim() || "Sem título", content }),
        });
        const updated = { ...open, title: title.trim() || "Sem título", content, updatedAt: new Date().toISOString() };
        setNotes(prev => prev.map(n => n.id === open.id ? updated : n));
        setOpen(updated);
      }
    } finally {
      releaseLock();
    }
  }

  async function deleteNote(id: string) {
    if (!acquireLock()) return;
    try {
      await fetch(`/api/notes/${id}`, { method: "DELETE" });
      setNotes(prev => prev.filter(n => n.id !== id));
      setDeleteConfirm(null);
      if (open?.id === id) closeEditor();
    } finally {
      releaseLock();
    }
  }

  async function copyText() {
    const html = `<h2>${title}</h2>${editorRef.current?.innerHTML ?? ""}`;
    const plain = `${title}\n\n${editorRef.current?.innerText ?? ""}`;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plain], { type: "text/plain" }),
        }),
      ]);
    } catch {
      await navigator.clipboard.writeText(plain);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function downloadPdf() {
    if (!open?.id || !acquireLock()) return;
    try {
      const res = await fetch(`/api/notes/${open.id}/pdf`);
      if (!res.ok) throw new Error("pdf");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title || "anotacao"}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      alert("Erro ao gerar PDF. Tente novamente.");
    } finally {
      releaseLock();
    }
  }

  function exec(cmd: string, value?: string) {
    document.execCommand(cmd, false, value ?? undefined);
    editorRef.current?.focus();
  }

  const tbBtn = (label: string, cmd: string, val?: string, ttl?: string) => (
    <button
      type="button"
      onMouseDown={e => { e.preventDefault(); exec(cmd, val); }}
      title={ttl ?? label}
      className="px-2 py-1 rounded hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 text-sm font-medium transition-colors"
    >
      {label}
    </button>
  );

  return (
    <>
      <div className="flex-1 flex flex-col">
        <CursosHero
          voltar={{ href: "/dashboard", rotulo: "Início" }}
          eyebrow="No plantão"
          titulo="Suas"
          destaque="anotações."
          texto="Tarefas, lembretes e estudo do plantão num só lugar. Copie para o prontuário ou baixe em PDF."
        >
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <button
              onClick={openNew}
              disabled={cheio || busy}
              className="inline-flex items-center gap-2 rounded-full bg-[#3db8d4] px-5 py-3 text-sm font-extrabold text-[#06131f] shadow-[0_12px_30px_-12px_rgba(61,184,212,.8)] transition-colors hover:bg-[#5cc8e8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconeMais />
              Nova anotação
            </button>
            <div className="min-w-[180px]">
              <div className="flex items-baseline gap-1.5">
                <span className="font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-[-.04em] text-white tabular-nums">{notes.length}</span>
                <span className="text-[11px] font-semibold uppercase tracking-[.12em] text-[#8fb0c8]">de {LIMIT} salvas</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-[#3db8d4] transition-[width] duration-500" style={{ width: `${Math.min(100, (notes.length / LIMIT) * 100)}%` }} />
              </div>
            </div>
          </div>
        </CursosHero>

        <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
          <div className="max-w-6xl">
            {notes.length === 0 ? (
              <button
                type="button"
                onClick={openNew}
                className="group flex w-full flex-col items-center rounded-[28px] border-2 border-dashed border-[#0f2d4a]/15 dark:border-white/15 px-6 py-16 text-center transition-colors hover:border-[#3db8d4]/70"
              >
                <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#0f2d4a] text-[#8fdcec] transition-transform duration-300 group-hover:scale-105">
                  <IconeLapis size={28} />
                </span>
                <span className="mt-4 font-[family-name:var(--font-jakarta)] text-xl font-extrabold tracking-[-.02em] text-[#0f2d4a] dark:text-white">Sua primeira anotação</span>
                <span className="mt-1 max-w-md text-sm text-[#0f2d4a]/70 dark:text-[#9ec0d8]">Comece por um modelo pronto (tarefas do plantão ou estudo) ou por uma página em branco.</span>
              </button>
            ) : (
              <>
                {notes.length > 6 && (
                  <label className="mb-5 flex max-w-md items-center gap-2.5 rounded-full bg-white dark:bg-[#0b2238] px-4 py-2.5 ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 focus-within:ring-[#3db8d4]/60">
                    <svg className="shrink-0 text-[#5f86a3]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                    <input
                      type="search"
                      value={busca}
                      onChange={e => setBusca(e.target.value)}
                      placeholder="Buscar nas anotações"
                      className="w-full bg-transparent text-sm text-[#0f2d4a] dark:text-white outline-none placeholder:text-[#5f86a3]"
                    />
                  </label>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {!busca && (
                    <button
                      type="button"
                      onClick={openNew}
                      disabled={cheio || busy}
                      className="group hidden sm:flex min-h-[176px] flex-col items-center justify-center gap-3 rounded-[22px] border-2 border-dashed border-[#0f2d4a]/15 dark:border-white/15 text-[#1a6aad] dark:text-[#8fdcec] transition-colors hover:border-[#3db8d4]/70 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-[#3db8d4]/15 transition-transform duration-300 group-hover:scale-110"><IconeMais /></span>
                      <span className="text-sm font-bold">{cheio ? `Limite de ${LIMIT} atingido` : "Nova anotação"}</span>
                    </button>
                  )}
                  {visiveis.map(note => (
                    <article
                      key={note.id}
                      className="group relative flex min-h-[176px] cursor-pointer flex-col overflow-hidden rounded-[22px] bg-white dark:bg-[#0b2238] p-5 ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 shadow-[0_24px_50px_-38px_rgba(15,45,74,.6)] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:ring-[#1a6aad]/40 dark:hover:ring-[#3db8d4]/50"
                      onClick={() => openNote(note)}
                    >
                      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1a6aad] to-[#3db8d4] opacity-0 transition-opacity group-hover:opacity-100" />
                      <div className="flex items-start gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0f2d4a] text-[#8fdcec]"><IconeLapis size={17} /></span>
                        <h3 className="min-w-0 flex-1 pr-7 font-[family-name:var(--font-jakarta)] text-base font-extrabold leading-snug tracking-[-.01em] text-[#0f2d4a] dark:text-white line-clamp-2">
                          {note.title || "Sem título"}
                        </h3>
                      </div>
                      <p className="mt-3 text-[13.5px] leading-relaxed text-[#0f2d4a]/75 dark:text-[#9ec0d8] line-clamp-3">
                        {stripHtml(note.content) || "Sem conteúdo"}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-4">
                        <span className="text-[11px] font-semibold uppercase tracking-[.1em] text-[#5f86a3]">{formatDate(note.updatedAt)}</span>
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0f2d4a]/[.06] dark:bg-white/[.06] text-[#1a6aad] dark:text-[#8fdcec] transition-transform group-hover:translate-x-0.5"><Seta /></span>
                      </div>
                      <button
                        onClick={e => { e.stopPropagation(); setDeleteConfirm(note.id); }}
                        className="absolute right-3 top-3 rounded-full p-2 text-[#5f86a3] transition-all hover:bg-red-500/10 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                        title="Excluir"
                        aria-label={`Excluir ${note.title || "anotação"}`}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                      </button>
                    </article>
                  ))}
                </div>
                {busca && visiveis.length === 0 && (
                  <p className="py-10 text-center text-sm text-[#0f2d4a]/70 dark:text-[#9ec0d8]">Nenhuma anotação com &quot;{busca}&quot;.</p>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Editor Modal */}
      {open !== null && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#f4f8fc] dark:bg-[#06131f]">
          {/* Modal header */}
          <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-3 bg-[#06131f] text-white border-b border-white/10">
            <button onClick={closeEditor} aria-label="Voltar para as anotações" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[.04] text-[#8fdcec] transition-colors hover:border-[#3db8d4]/60 hover:text-white">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            </button>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Título da anotação"
              className="min-w-0 flex-1 font-[family-name:var(--font-jakarta)] text-base sm:text-lg font-extrabold tracking-[-.02em] text-white bg-transparent border-none outline-none placeholder:text-white/35"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={copyText}
                disabled={busy}
                className="flex items-center gap-1.5 text-xs font-bold text-[#cfe3f1] hover:text-white border border-white/15 hover:border-[#3db8d4]/60 bg-white/[.04] px-2.5 sm:px-3.5 py-2 rounded-full transition-colors disabled:opacity-40"
              >
                {copied ? (
                  <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span className="hidden sm:inline">Copiado</span></>
                ) : (
                  <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span className="hidden sm:inline">Copiar</span></>
                )}
              </button>
              <button
                onClick={downloadPdf}
                disabled={busy}
                className="flex items-center gap-1.5 text-xs font-bold text-[#cfe3f1] hover:text-white border border-white/15 hover:border-[#3db8d4]/60 bg-white/[.04] px-2.5 sm:px-3.5 py-2 rounded-full transition-colors disabled:opacity-40"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                <span className="hidden sm:inline">{busy ? "Gerando…" : "Baixar PDF"}</span>
              </button>
              <button
                onClick={save}
                disabled={busy}
                className="flex items-center gap-1.5 text-xs font-extrabold bg-[#3db8d4] hover:bg-[#5cc8e8] disabled:opacity-60 text-[#06131f] px-4 py-2 rounded-full transition-colors"
              >
                {busy ? "Salvando…" : "Salvar"}
              </button>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-0.5 px-3 sm:px-5 py-2 border-b border-[#0f2d4a]/10 dark:border-white/10 bg-white dark:bg-[#0b2238] text-xs">
            {tbBtn("N", "bold", undefined, "Negrito")}
            <button type="button" onMouseDown={e => { e.preventDefault(); exec("italic"); }} title="Itálico" className="px-2 py-1 rounded hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 italic text-sm font-medium transition-colors">I</button>
            <button type="button" onMouseDown={e => { e.preventDefault(); exec("underline"); }} title="Sublinhado" className="px-2 py-1 rounded hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 underline text-sm font-medium transition-colors">S</button>
            <div className="w-px h-5 bg-zinc-300 dark:bg-white/10 mx-1" />
            <select
              onChange={e => exec("fontName", e.target.value)}
              defaultValue=""
              className="text-xs border border-[#d9e3ec] dark:border-white/15 rounded px-1 py-0.5 bg-white dark:bg-[#1a2a3a] text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              <option value="" disabled>Fonte</option>
              <option value="Arial, sans-serif">Sans-serif</option>
              <option value="Georgia, serif">Serif</option>
              <option value="'Courier New', monospace">Mono</option>
            </select>
            <select
              onChange={e => exec("fontSize", e.target.value)}
              defaultValue=""
              className="text-xs border border-[#d9e3ec] dark:border-white/15 rounded px-1 py-0.5 bg-white dark:bg-[#1a2a3a] text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              <option value="" disabled>Tamanho</option>
              <option value="2">Pequeno</option>
              <option value="3">Normal</option>
              <option value="4">Grande</option>
              <option value="5">X-Grande</option>
            </select>
            <div className="w-px h-5 bg-zinc-300 dark:bg-white/10 mx-1" />
            {[
              { title: "Alinhar à esquerda", cmd: "justifyLeft", d: "M3 6h18M3 12h12M3 18h15" },
              { title: "Centralizar",        cmd: "justifyCenter", d: "M3 6h18M6 12h12M4 18h16" },
              { title: "Alinhar à direita",  cmd: "justifyRight",  d: "M3 6h18M9 12h12M6 18h15" },
              { title: "Justificar",         cmd: "justifyFull",   d: "M3 6h18M3 12h18M3 18h18" },
            ].map(b => (
              <button key={b.cmd} type="button" onMouseDown={e => { e.preventDefault(); exec(b.cmd); }} title={b.title} className="px-2 py-1 rounded hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 transition-colors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{b.d.split("M").filter(Boolean).map((seg, i) => <path key={i} d={`M${seg}`}/>)}</svg>
              </button>
            ))}
            <div className="w-px h-5 bg-zinc-300 dark:bg-white/10 mx-1" />
            <button type="button" onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }} title="Lista com marcadores" className="px-2 py-1 rounded hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/></svg>
            </button>
            <button type="button" onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }} title="Lista numerada" className="px-2 py-1 rounded hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>
            </button>
          </div>

          {/* Editor area */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-10 bg-[#f4f8fc] dark:bg-[#06131f]">
            <div id="print-area">
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                className="rc-nota max-w-3xl mx-auto min-h-[400px] rounded-[22px] ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 bg-white dark:bg-[#0b2238] p-5 sm:p-10 shadow-[0_24px_50px_-38px_rgba(15,45,74,.6)] text-zinc-800 dark:text-zinc-100 text-base leading-relaxed outline-none"
                style={{ fontFamily: "inherit" }}
                onClick={e => {
                  const cx = (e.target as HTMLElement).closest?.(".nota-cx");
                  if (cx) {
                    const ok = cx.hasAttribute("data-ok");
                    if (ok) cx.removeAttribute("data-ok"); else cx.setAttribute("data-ok", "");
                    cx.textContent = ok ? "☐" : "☑";
                    return;
                  }
                  alternarCaixa(e.clientX, e.clientY);
                }}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey && editorRef.current && tratarEnter(editorRef.current)) {
                    e.preventDefault();
                    return;
                  }
                  if ((e.ctrlKey || e.metaKey) && e.key === "s") {
                    e.preventDefault();
                    save();
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Escolha do modelo da nova anotação */}
      {escolhendo && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#06121f]/85 backdrop-blur-sm"
          onClick={e => { if (e.target === e.currentTarget) setEscolhendo(false); }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-escolha-nota"
        >
          <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 sm:py-14" onClick={e => { if (e.target === e.currentTarget) setEscolhendo(false); }}>
            <div className="rc-pop flex items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#3db8d4]">Nova anotação</p>
                <h2 id="titulo-escolha-nota" className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Como você quer começar?
                </h2>
                <p className="mt-1 text-sm text-[#9ec4de]">Escolha um modelo. Dá para editar tudo depois.</p>
              </div>
              <button
                type="button"
                onClick={() => setEscolhendo(false)}
                aria-label="Fechar"
                className="shrink-0 p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <CartoesEscolha opcoes={MODELOS_NOTA} onEscolher={escolherModelo} />
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#06121f]/70 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-[#0b2238] ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 rounded-[22px] p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-[#0f2d4a] dark:text-[#e8edf5] text-base mb-2">Excluir anotação?</h3>
            <p className="text-zinc-500 dark:text-[#bccbd8] text-sm mb-5">Esta ação não pode ser desfeita.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 border border-[#d9e3ec] dark:border-white/15 text-zinc-600 dark:text-[#bccbd8] font-semibold py-2.5 rounded-full text-sm hover:bg-[#f5f8fb] dark:hover:bg-white/5 transition-colors">Cancelar</button>
              <button onClick={() => deleteNote(deleteConfirm)} disabled={busy} className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-bold py-2.5 rounded-full text-sm transition-colors">Excluir</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
