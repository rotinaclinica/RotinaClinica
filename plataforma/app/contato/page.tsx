"use client";
import { useState } from "react";
import { SiteFooter } from "@/app/_components/site/ui";
import "@/app/_components/site27/rc27.css";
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

  const inputCls = "w-full rounded-2xl border-[1.5px] border-[#cfdbe5] bg-white px-4 py-3.5 text-[15px] text-zinc-900 placeholder-zinc-500 focus:outline-none focus:border-[#3db8d4] focus:ring-4 focus:ring-[#3db8d4]/20 transition";

  return (
    <>
      <Navbar />
      <div data-theme="light" className="rc27 min-h-screen">
        <section className="ph" style={{ paddingBottom: 120 }}>
          <div className="wrap">
            <p className="eyebrow">Fale conosco</p>
            <h1 className="mega">como podemos<br /><em>te ajudar?</em></h1>
            <p className="lead">Dúvidas, sugestões ou reclamações: nossa equipe responde pelo e-mail <strong style={{ color: "#fff" }}>contato@rotinaclinica.com</strong> em até 48 horas.</p>
          </div>
        </section>

        {/* Formulário */}
        <div className="relative max-w-2xl mx-auto px-4 sm:px-6 -mt-16 pb-16 sm:pb-24">
          {status === "ok" ? (
            <div className="bg-white rounded-[30px] border border-[#e1eaf1] shadow-[0_40px_80px_-50px_rgba(6,19,31,0.5)] p-8 text-center">
              <div className="w-14 h-14 rounded-full bg-[#e8f4fd] flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-[#3db8d4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <h2 className="text-2xl font-extrabold text-[#06131f] mb-2 font-[family-name:var(--font-jakarta)] tracking-tight">Mensagem enviada!</h2>
              <p className="text-zinc-500 text-sm mb-6">Responderemos em breve no e-mail <strong>{form.email}</strong>.</p>
              <button onClick={() => { setStatus("idle"); setForm({ nome: "", email: "", assunto: "Dúvida", mensagem: "", website: "" }); }}
                className="text-sm font-semibold text-[#1a6aad] hover:text-[#0f2d4a] transition-colors">
                Enviar outra mensagem
              </button>
            </div>
          ) : (
            <form onSubmit={enviar} className="bg-white rounded-[30px] border border-[#e1eaf1] shadow-[0_40px_80px_-50px_rgba(6,19,31,0.5)] p-6 sm:p-8 space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[12.5px] font-extrabold text-[#0f2d4a] mb-1.5 font-[family-name:var(--font-jakarta)]">Nome</label>
                  <input required value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                    placeholder="Seu nome" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[12.5px] font-extrabold text-[#0f2d4a] mb-1.5 font-[family-name:var(--font-jakarta)]">E-mail</label>
                  <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="seu@email.com" className={inputCls} />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-extrabold text-[#0f2d4a] mb-1.5 font-[family-name:var(--font-jakarta)]">Assunto</label>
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
                <label className="block text-[12.5px] font-extrabold text-[#0f2d4a] mb-1.5 font-[family-name:var(--font-jakarta)]">Mensagem</label>
                <textarea required rows={6} value={form.mensagem} onChange={e => setForm(f => ({ ...f, mensagem: e.target.value }))}
                  placeholder="Escreva sua mensagem aqui..." className={`${inputCls} resize-none`} />
              </div>

              {erro && <p className="text-red-500 text-sm">{erro}</p>}

              <button type="submit" disabled={status === "loading"}
                className="w-full bg-[#3db8d4] hover:bg-[#5fcbe3] disabled:opacity-60 text-[#06131f] font-extrabold py-[18px] rounded-full transition-all text-[17px] shadow-[0_18px_40px_-14px_rgba(61,184,212,0.8)] font-[family-name:var(--font-jakarta)]">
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
