"use client";
import { useState } from "react";
import { PageHero, SiteFooter } from "@/app/_components/site/ui";
import Navbar from "@/app/components/Navbar";

const ASSUNTOS = ["Dúvida", "Sugestão", "Reclamação", "Outro"];

export default function ContatoPage() {
  const [form, setForm] = useState({ nome: "", email: "", assunto: "Dúvida", mensagem: "", website: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [erro, setErro] = useState("");
  const [loadedAt] = useState(() => Date.now());

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErro("");
    try {
      const res = await fetch("/api/contato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, _hp: form.website, _t: Date.now() - loadedAt }),
      });
      const data = await res.json();
      if (!res.ok) { setErro(data.error ?? "Erro ao enviar."); setStatus("error"); return; }
      setStatus("ok");
    } catch {
      setErro("Erro ao enviar. Tente novamente."); setStatus("error");
    }
  }

  const inputCls = "w-full rounded-xl border border-zinc-400 bg-white px-4 py-3 text-sm text-zinc-900 placeholder-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#3db8d4] focus:border-transparent transition";

  return (
    <>
      <Navbar />
      <div data-theme="light" className="min-h-screen bg-[#eef6fb] overflow-x-hidden">
        <PageHero
          compact
          pill="Fale conosco"
          title="Como podemos"
          highlight="te ajudar?"
          subtitle={<>Dúvidas, sugestões ou reclamações — nossa equipe responde pelo e-mail <strong className="text-white">contato@rotinaclinica.com</strong> em até 48 horas.</>}
        />

        {/* Formulário */}
        <div className="relative max-w-2xl mx-auto px-4 sm:px-6 -mt-8 pb-16 sm:pb-24">
          {status === "ok" ? (
            <div className="bg-white rounded-[2rem] shadow-[0_30px_60px_-30px_rgba(15,45,74,0.45)] p-8 text-center">
              <div className="w-14 h-14 rounded-full bg-[#e8f4fd] flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-[#3db8d4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <h2 className="text-xl font-bold text-[#0f2d4a] mb-2">Mensagem enviada!</h2>
              <p className="text-zinc-500 text-sm mb-6">Responderemos em breve no e-mail <strong>{form.email}</strong>.</p>
              <button onClick={() => { setStatus("idle"); setForm({ nome: "", email: "", assunto: "Dúvida", mensagem: "", website: "" }); }}
                className="text-sm font-semibold text-[#1a6aad] hover:text-[#0f2d4a] transition-colors">
                Enviar outra mensagem
              </button>
            </div>
          ) : (
            <form onSubmit={enviar} className="bg-white rounded-[2rem] shadow-[0_30px_60px_-30px_rgba(15,45,74,0.45)] p-6 sm:p-8 space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1.5">Nome</label>
                  <input required value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                    placeholder="Seu nome" className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1.5">E-mail</label>
                  <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="seu@email.com" className={inputCls} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1.5">Assunto</label>
                <select value={form.assunto} onChange={e => setForm(f => ({ ...f, assunto: e.target.value }))} className={inputCls}>
                  {ASSUNTOS.map(a => <option key={a}>{a}</option>)}
                </select>
              </div>

              {/* Honeypot anti-bot — invisível para humanos */}
              <div className="absolute -left-[9999px]" aria-hidden="true" tabIndex={-1}>
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" autoComplete="off" tabIndex={-1}
                  value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1.5">Mensagem</label>
                <textarea required rows={6} value={form.mensagem} onChange={e => setForm(f => ({ ...f, mensagem: e.target.value }))}
                  placeholder="Escreva sua mensagem aqui..." className={`${inputCls} resize-none`} />
              </div>

              {erro && <p className="text-red-500 text-sm">{erro}</p>}

              <button type="submit" disabled={status === "loading"}
                className="w-full bg-[#3db8d4] hover:bg-[#2fa8c4] disabled:opacity-60 text-[#0f2d4a] font-extrabold py-4 rounded-full transition-all text-base shadow-[0_12px_30px_-10px_rgba(61,184,212,0.8)]">
                {status === "loading" ? "Enviando..." : "Enviar mensagem"}
              </button>
            </form>
          )}
        </div>

        <SiteFooter />
      </div>
    </>
  );
}
