"use client";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/app/components/Navbar";

const ESTADOS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS",
  "MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC",
  "SP","SE","TO",
];

const BUNDLE_PRODUCT_IDS = [
  "ebook-free-racional",
  "ebook-free-manual",
  "ebook-free-has-dm2",
];

const EBOOK_INFO: Record<string, { title: string; image: string; subtitle: string }> = {
  "racional-prescricao": {
    title: "O Racional da Prescrição Médica",
    subtitle: "Entenda a lógica por trás de cada prescrição.",
    image: "/images/ebook-gratis-racional.png",
  },
  "manual-prescricoes-gratis": {
    title: "Manual de Prescrições (Amostra)",
    subtitle: "Modelos de prescrições prontos para otimizar seus atendimentos!",
    image: "/images/ebook-gratis-manual.jpg",
  },
  "has-dm2-ubs": {
    title: "Abordagem da HAS e DM2 na Atenção Primária",
    subtitle: "Abordagem sistematizada e completa da HAS e DM2!",
    image: "/images/ebook-gratis-has-dm2.png",
  },
};

const RADIO = "flex items-center gap-3 cursor-pointer rounded-xl border border-[#0f2d4a]/10 bg-[#f7fafc] px-4 py-3 transition hover:border-[#3db8d4] has-[:checked]:border-[#3db8d4] has-[:checked]:bg-[#e3f4f9]";

const CAPAS = [
  { src: "/images/ebook-gratis-racional.png", rot: "-8deg", cls: "left-0 top-6" },
  { src: "/images/ebook-gratis-has-dm2.png", rot: "7deg", cls: "right-0 top-6" },
  { src: "/images/ebook-gratis-manual.jpg", rot: "-1deg", cls: "left-1/2 -translate-x-1/2 top-0 z-10" },
];

type Download = { title: string; slug: string; url: string | null };

export default function EbooksGratuitosPage() {
  const [form, setForm] = useState({
    name: "", email: "", phone: "", age: "", profile: "",
    doePlantoes: "", state: "", university: "", contentWish: "",
    contentFormat: "", contentFormatOther: "", previousPurchase: "",
    whatsappOptIn: false,
  });
  const [loading, setLoading] = useState(false);
  const [downloads, setDownloads] = useState<Download[] | null>(null);
  const [error, setError] = useState("");

  function set(field: string, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const required = ["name","email","phone","age","profile","doePlantoes","state","university","contentWish","contentFormat","previousPurchase"];
    const missing = required.filter((k) => !(form as Record<string,unknown>)[k]);
    if (missing.length) { setError("Por favor, preencha todos os campos obrigatórios."); return; }

    if (form.contentFormat === "outro" && !form.contentFormatOther) {
      setError("Especifique o formato de conteúdo preferido."); return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, productIds: BUNDLE_PRODUCT_IDS }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao enviar");

      setDownloads(data.downloads ?? []);

      if (typeof window !== "undefined" && typeof window.fbq === "function") {
        window.fbq("track", "Lead", {
          content_name: "Ebooks Gratuitos Bundle",
          content_category: "ebook_free",
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao enviar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  if (downloads !== null) {
    return (
      <div data-theme="light" className="min-h-screen bg-[#eef6fb] overflow-x-hidden">
        <section className="rc-dark-glow text-white">
          <header className="max-w-5xl mx-auto px-4 sm:px-6 py-5">
            <Link href="/"><Logo variant="light" /></Link>
          </header>
          <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-24 text-center rc-pop">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#9fdcec]">
              ✉️ Links enviados para o seu email
            </span>
            <h2 className="mt-6 font-extrabold uppercase tracking-[-0.03em] leading-[0.92] text-[2.5rem] sm:text-6xl">
              Seus ebooks <span className="text-[#3db8d4]">estão prontos!</span>
            </h2>
            <p className="mt-5 text-[#b8d8ee] text-sm sm:text-base max-w-xl mx-auto">
              Clique no botão abaixo de cada ebook para baixar o PDF. Você também recebeu os links de download no email cadastrado. Guarde-o para acessar os arquivos quando quiser, mesmo após fechar esta página.
            </p>
          </div>
        </section>
        <main className="max-w-4xl mx-auto px-4 sm:px-6 -mt-14 pb-12">

          {/* Download cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
            {downloads.map((d) => {
              const info = EBOOK_INFO[d.slug];
              return (
                <div
                  key={d.slug}
                  className="bg-white rounded-[1.75rem] shadow-[0_30px_60px_-30px_rgba(15,45,74,0.45)] overflow-hidden flex flex-col"
                >
                  <div className="h-56 bg-[#e3f4f9] flex items-center justify-center overflow-hidden">
                    {info?.image && (
                      <img src={info.image} alt={d.title} className="h-full w-full object-contain p-4 drop-shadow-[0_15px_20px_rgba(15,45,74,0.35)]" />
                    )}
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <p className="font-bold text-[#0f2d4a] text-sm mb-1 leading-snug">
                      {info?.title ?? d.title}
                    </p>
                    <p className="text-xs text-zinc-600 mb-4 flex-1">{info?.subtitle}</p>
                    {d.url ? (
                      <a href={d.url} download
                        className="block text-center bg-[#3db8d4] hover:bg-[#5cc8e8] text-[#0f2d4a] font-extrabold py-3 rounded-full text-sm transition-colors">
                        Baixar PDF →
                      </a>
                    ) : (
                      <span className="block text-center bg-zinc-100 text-zinc-400 font-semibold py-3 rounded-full text-sm cursor-not-allowed">
                        Em breve
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Subscription promo banner */}
          <div className="rc-dark-glow rounded-[2rem] overflow-hidden mb-8">
            <div className="p-6 sm:p-10">
              <p className="text-xs font-bold text-[#3db8d4] uppercase tracking-widest mb-2">Plataforma completa</p>
              <h3 className="font-extrabold uppercase tracking-[-0.03em] leading-[0.95] text-2xl sm:text-4xl text-white mb-3">
                Tudo que você precisa no plantão em um só lugar
              </h3>
              <p className="text-[#9ec4de] text-sm mb-5">
                Uma plataforma completa e projetada para te acompanhar em todos os cenários.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {[
                  { icon: "📋", title: "Condutas Clínicas", desc: "Prescrições prontas para PS, UPA, UBS, emergência e internação" },
                  { icon: "🧮", title: "Calculadoras Clínicas", desc: "Escores e calculadoras validados para sua prática" },
                  { icon: "📝", title: "Modelos de Evolução", desc: "Registros prontos para agilizar seus atendimentos" },
                  { icon: "🎓", title: "Cursos e Aulas Online", desc: "Destravando o Plantão e muito mais" },
                  { icon: "📚", title: "Ebooks e Materiais", desc: "Conteúdo em PDF para baixar e consultar offline" },
                  { icon: "🔍", title: "CID-10 Completo", desc: "Busca rápida para atestados, laudos e AIH" },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-2.5">
                    <span className="text-base mt-0.5">{item.icon}</span>
                    <div>
                      <p className="text-white text-sm font-semibold leading-tight">{item.title}</p>
                      <p className="text-[#9ec4de] text-xs mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/teste?utm_source=site&utm_medium=ebook-gratuito&utm_campaign=teste-gratis"
                  className="inline-block text-center bg-[#3db8d4] hover:bg-[#5cc8e8] text-[#0f2d4a] font-extrabold px-7 py-3.5 rounded-full text-sm transition-colors"
                >
                  Testar grátis por 7 dias →
                </Link>
                <Link
                  href="/assinatura#planos"
                  className="inline-block text-center border-2 border-white/30 hover:border-white text-white font-bold px-7 py-3.5 rounded-full text-sm transition-colors"
                >
                  Ver planos de assinatura
                </Link>
              </div>
            </div>
          </div>

          {/* Back button */}
          <div className="text-center">
            <Link href="/" className="text-sm text-[#1a6aad] hover:underline">
              ← Voltar ao site
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div data-theme="light" className="min-h-screen bg-[#eef6fb] overflow-x-hidden">
      <section className="relative rc-dark-glow text-white">
        <header className="relative max-w-6xl mx-auto px-4 sm:px-6 py-5">
          <Link href="/"><Logo variant="light" /></Link>
        </header>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-10 lg:pb-24 grid lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-14 items-start">
          {/* Texto + capas */}
          <div className="lg:sticky lg:top-10 rc-pop">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#9fdcec]">
              <span className="w-2 h-2 rounded-full bg-[#3db8d4] animate-pulse" />
              3 materiais gratuitos
            </span>
            <h1 className="mt-6 font-extrabold uppercase tracking-[-0.03em] leading-[0.92] text-[2.6rem] sm:text-6xl lg:text-[4.25rem]">
              Download gratuito <span className="text-[#3db8d4]">de ebooks</span>
            </h1>
            <p className="mt-5 text-[#b8d8ee] text-base sm:text-lg max-w-lg">
              Preencha o formulário para liberar o download dos 3 ebooks de uma vez.
            </p>

            <div className="relative mt-8 h-56 sm:h-72 max-w-md mx-auto lg:mx-0" aria-hidden="true">
              {CAPAS.map((c, i) => (
                <img
                  key={c.src}
                  src={c.src}
                  alt=""
                  className={`absolute ${c.cls} h-48 sm:h-64 w-auto rounded-xl shadow-[0_30px_50px_-15px_rgba(0,0,0,0.6)] rc-float`}
                  style={{ ["--rc-rot" as string]: c.rot, animationDelay: `${i * 0.9}s` }}
                />
              ))}
            </div>

            <ul className="mt-6 space-y-3 max-w-lg">
              {Object.values(EBOOK_INFO).map((e, i) => (
                <li key={e.title} className="flex items-start gap-3">
                  <span className="shrink-0 w-7 h-7 rounded-full bg-[#3db8d4] text-[#0f2d4a] text-sm font-extrabold flex items-center justify-center">{i + 1}</span>
                  <div className="pt-0.5">
                    <p className="font-bold text-white text-sm sm:text-base">{e.title}</p>
                    <p className="text-[#9ec4de] text-xs sm:text-sm">{e.subtitle}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Formulário */}
          <div className="relative rc-pop" style={{ animationDelay: "150ms" }}>
            <div aria-hidden="true" className="absolute inset-6 rounded-[2.5rem] bg-[#3db8d4]/25 blur-3xl" />
        <form onSubmit={handleSubmit} className="relative bg-white text-[#0f2d4a] rounded-[2rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.55)] p-5 sm:p-8 space-y-6">
            <p className="text-xs font-bold tracking-widest uppercase text-[#1a6aad]">Libere seus 3 ebooks</p>

          <div>
            <label className="block text-sm font-bold text-[#0f2d4a] mb-1.5">Nome completo *</label>
            <input type="text" required value={form.name} onChange={(e) => set("name", e.target.value)}
              className="w-full border border-[#0f2d4a]/15 bg-[#f7fafc] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3db8d4] focus:border-transparent focus:bg-white transition"
              placeholder="Seu nome" />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0f2d4a] mb-1.5">E-mail *</label>
            <input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)}
              className="w-full border border-[#0f2d4a]/15 bg-[#f7fafc] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3db8d4] focus:border-transparent focus:bg-white transition"
              placeholder="seu@email.com" />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0f2d4a] mb-1.5">Celular com DDD *</label>
            <input type="tel" required value={form.phone} onChange={(e) => set("phone", e.target.value)}
              className="w-full border border-[#0f2d4a]/15 bg-[#f7fafc] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3db8d4] focus:border-transparent focus:bg-white transition"
              placeholder="(11) 99999-9999" />
          </div>

          <fieldset>
            <legend className="text-sm font-bold text-[#0f2d4a] mb-2.5">Qual sua idade? *</legend>
            <div className="space-y-2">
              {["18 a 25 anos","26 a 35 anos","36 a 45 anos","46 ou mais"].map((opt) => (
                <label key={opt} className={RADIO}>
                  <input type="radio" name="age" value={opt} required checked={form.age === opt} onChange={() => set("age", opt)}
                    className="accent-[#3db8d4] w-4 h-4" />
                  <span className="text-sm text-[#334e68]">{opt}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold text-[#0f2d4a] mb-2.5">Você é: *</legend>
            <div className="space-y-2">
              {[
                "Médico ou médica recém formado",
                "Estudante de medicina no internato",
                "Estudante de medicina no ciclo básico ou ciclo clínico",
                "Médico(a) formado há mais de 2 anos",
              ].map((opt) => (
                <label key={opt} className={RADIO}>
                  <input type="radio" name="profile" value={opt} required checked={form.profile === opt} onChange={() => set("profile", opt)}
                    className="accent-[#3db8d4] w-4 h-4" />
                  <span className="text-sm text-[#334e68]">{opt}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold text-[#0f2d4a] mb-2.5">Você já faz plantões? *</legend>
            <div className="space-y-2">
              {[
                "Ainda não",
                "Sim, ocasionalmente (menos de 2 plantões por semana)",
                "Sim, frequentemente (mais de 2 plantões por semana)",
              ].map((opt) => (
                <label key={opt} className={RADIO}>
                  <input type="radio" name="doePlantoes" value={opt} required checked={form.doePlantoes === opt} onChange={() => set("doePlantoes", opt)}
                    className="accent-[#3db8d4] w-4 h-4" />
                  <span className="text-sm text-[#334e68]">{opt}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label className="block text-sm font-bold text-[#0f2d4a] mb-1.5">Em qual universidade você estuda ou se formou? *</label>
            <input type="text" required value={form.university} onChange={(e) => set("university", e.target.value)}
              className="w-full border border-[#0f2d4a]/15 bg-[#f7fafc] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3db8d4] focus:border-transparent focus:bg-white transition"
              placeholder="Nome da universidade" />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0f2d4a] mb-1.5">Em qual estado você mora? *</label>
            <select required value={form.state} onChange={(e) => set("state", e.target.value)}
              className="w-full border border-[#0f2d4a]/15 bg-[#f7fafc] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3db8d4] focus:border-transparent focus:bg-white transition bg-white">
              <option value="">Selecione o estado</option>
              {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0f2d4a] mb-1.5">
              Qual assunto da clínica médica você gostaria que o Rotina Clínica ensinasse mais? *
            </label>
            <textarea required rows={3} value={form.contentWish} onChange={(e) => set("contentWish", e.target.value)}
              className="w-full border border-[#0f2d4a]/15 bg-[#f7fafc] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3db8d4] focus:border-transparent focus:bg-white transition resize-none"
              placeholder="Ex: emergências clínicas, prescrição, condutas em UPA..." />
          </div>

          <fieldset>
            <legend className="text-sm font-bold text-[#0f2d4a] mb-2.5">Qual formato de conteúdo você prefere? *</legend>
            <div className="space-y-2">
              {["Carrossel","Caso clínico","Vídeo curto","Aula completa com vídeo longo","Outro"].map((opt) => (
                <label key={opt} className={RADIO}>
                  <input type="radio" name="contentFormat" value={opt.toLowerCase().replace(/ /g,"-")} required
                    checked={form.contentFormat === opt.toLowerCase().replace(/ /g,"-")}
                    onChange={() => set("contentFormat", opt.toLowerCase().replace(/ /g,"-"))}
                    className="accent-[#3db8d4] w-4 h-4" />
                  <span className="text-sm text-[#334e68]">{opt}</span>
                </label>
              ))}
            </div>
            {form.contentFormat === "outro" && (
              <input type="text" value={form.contentFormatOther} onChange={(e) => set("contentFormatOther", e.target.value)}
                className="mt-2 w-full border border-[#0f2d4a]/15 bg-[#f7fafc] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#3db8d4]"
                placeholder="Qual formato?" />
            )}
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold text-[#0f2d4a] mb-2.5">Você já adquiriu algum ebook ou curso do Rotina Clínica? *</legend>
            <div className="space-y-2">
              {[
                ["ebook", "Sim, ebook"],
                ["curso-presencial", "Sim, curso presencial"],
                ["curso-online", "Sim, curso online"],
                ["ebook-e-curso", "Sim, ebook e curso online ou presencial"],
                ["nenhum", "Ainda não adquiri"],
              ].map(([val, label]) => (
                <label key={val} className={RADIO}>
                  <input type="radio" name="previousPurchase" value={val} required
                    checked={form.previousPurchase === val} onChange={() => set("previousPurchase", val)}
                    className="accent-[#3db8d4] w-4 h-4" />
                  <span className="text-sm text-[#334e68]">{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold text-[#0f2d4a] mb-2.5">
              Você gostaria de receber materiais gratuitos e ofertas exclusivas pelo WhatsApp? *
            </legend>
            <div className="space-y-2">
              {[["true","Sim"],["false","Não"]].map(([val, label]) => (
                <label key={val} className={RADIO}>
                  <input type="radio" name="whatsappOptIn" value={val} required
                    checked={form.whatsappOptIn === (val === "true")}
                    onChange={() => set("whatsappOptIn", val === "true")}
                    className="accent-[#3db8d4] w-4 h-4" />
                  <span className="text-sm text-[#334e68]">{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {error && (
            <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>
          )}

          <button
            type="submit" disabled={loading}
            className="w-full bg-[#3db8d4] hover:bg-[#5cc8e8] disabled:opacity-60 text-[#0f2d4a] font-extrabold py-4 rounded-full transition-all shadow-[0_12px_30px_-10px_rgba(61,184,212,0.8)] text-base sm:text-lg"
          >
            {loading ? "Enviando..." : "Quero meus ebooks gratuitos →"}
          </button>
        </form>
          </div>
        </div>
      </section>
      <p className="text-center text-xs text-[#4d6175] py-8 px-4">
        © {new Date().getFullYear()} Rotina Clínica · <Link href="/privacidade" className="underline">Privacidade</Link>
      </p>
    </div>
  );
}
