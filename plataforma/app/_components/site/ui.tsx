/**
 * Peças visuais compartilhadas das páginas públicas (padrão da home de nov/2026):
 * hero escuro com brilhos e grade, títulos display em caixa alta, faixa contínua,
 * grade colorida de recursos e rodapé com letreiro gigante.
 */
import Link from "next/link";
import { Logo } from "@/app/components/Navbar";
import Reveal from "@/app/_components/home/Reveal";

export const DISPLAY = "font-extrabold uppercase tracking-[-0.03em] leading-[0.95]";
export const JAKARTA = "font-[family-name:var(--font-jakarta)]";

export const Seta = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
);

export const Estrelas = ({ size = 13 }: { size?: number }) => (
  <span className="flex gap-0.5">
    {[...Array(5)].map((_, i) => (
      <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill="#f59e0b"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
    ))}
  </span>
);

export const Cruz = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg>
);

/** Fundo escuro da marca: brilhos ciano/azul + grade sutil. Use dentro de um elemento `relative overflow-hidden`. */
export function DarkBackdrop() {
  return (
    <>
      <div aria-hidden="true" className="absolute -top-40 -right-40 w-[620px] h-[620px] rounded-full bg-[#3db8d4]/25 blur-[120px] pointer-events-none" />
      <div aria-hidden="true" className="absolute -bottom-52 -left-40 w-[520px] h-[520px] rounded-full bg-[#1a6aad]/40 blur-[120px] pointer-events-none" />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "56px 56px" }}
      />
    </>
  );
}

/** Selo pequeno com ponto pulsante, usado acima dos títulos no hero. */
export function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#9fdcec] backdrop-blur">
      <span className="w-2 h-2 rounded-full bg-[#3db8d4] animate-pulse" />
      {children}
    </span>
  );
}

/** Hero escuro padrão das páginas internas públicas. */
export function PageHero({
  pill,
  title,
  highlight,
  subtitle,
  children,
  align = "center",
  compact = false,
}: {
  pill?: React.ReactNode;
  title: React.ReactNode;
  highlight?: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  align?: "center" | "left";
  compact?: boolean;
}) {
  const center = align === "center";
  return (
    <section className="relative overflow-hidden bg-[#0b2238] text-white">
      <DarkBackdrop />
      <div className={`relative max-w-5xl mx-auto px-4 sm:px-6 ${compact ? "pt-10 pb-12 sm:pt-14 sm:pb-16" : "pt-12 pb-16 sm:pt-20 sm:pb-24"} ${center ? "text-center" : ""}`}>
        <div className="rc-pop">
          {pill && <Pill>{pill}</Pill>}
          <h1 className={`${pill ? "mt-6" : ""} ${DISPLAY} ${compact ? "text-[2.2rem] sm:text-5xl lg:text-6xl" : "text-[2.5rem] sm:text-6xl lg:text-7xl"} ${center ? "mx-auto" : ""} max-w-4xl`}>
            {title}
            {highlight && (
              <>
                {" "}
                <span className="text-[#3db8d4]">{highlight}</span>
              </>
            )}
          </h1>
          {subtitle && (
            <p className={`mt-6 text-[#b8d8ee] text-base sm:text-lg leading-relaxed max-w-2xl ${center ? "mx-auto" : ""}`}>{subtitle}</p>
          )}
          {children && <div className={`mt-8 ${center ? "flex flex-col sm:flex-row gap-3 justify-center" : ""}`}>{children}</div>}
        </div>
      </div>
    </section>
  );
}

/** Eyebrow + título display de seção. */
export function SectionHeading({
  eyebrow,
  title,
  highlight,
  subtitle,
  dark = false,
  center = false,
  className = "",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  highlight?: React.ReactNode;
  subtitle?: React.ReactNode;
  dark?: boolean;
  center?: boolean;
  className?: string;
}) {
  return (
    <Reveal className={`${center ? "text-center mx-auto" : ""} max-w-3xl mb-10 sm:mb-12 ${className}`}>
      {eyebrow && <span className={`${dark ? "text-[#3db8d4]" : "text-[#1a6aad]"} text-sm font-bold tracking-widest uppercase`}>{eyebrow}</span>}
      <h2 className={`${eyebrow ? "mt-3" : ""} ${DISPLAY} text-4xl sm:text-5xl lg:text-6xl ${dark ? "text-white" : "text-[#0f2d4a]"}`}>
        {title}
        {highlight && (
          <>
            <br />
            <span className={dark ? "text-[#3db8d4]" : "text-[#3db8d4]"}>{highlight}</span>
          </>
        )}
      </h2>
      {subtitle && <p className={`mt-4 text-base sm:text-lg ${dark ? "text-[#9ec4de]" : "text-[#334e68]"}`}>{subtitle}</p>}
    </Reveal>
  );
}

/** Botões padrão (pílula). */
export const BTN_PRIMARY =
  "group inline-flex items-center justify-center gap-2 bg-[#3db8d4] hover:bg-[#5cc8e8] text-[#0f2d4a] font-extrabold px-8 py-4 rounded-full transition-all shadow-[0_12px_30px_-8px_rgba(61,184,212,0.7)] text-base sm:text-lg";
export const BTN_GHOST_DARK =
  "inline-flex items-center justify-center gap-2 border-2 border-white/30 hover:border-white hover:bg-white/10 text-white font-bold px-8 py-4 rounded-full transition-all text-base sm:text-lg";
export const BTN_NAVY =
  "group inline-flex items-center justify-center gap-2 bg-[#0f2d4a] hover:bg-[#0b2238] text-white font-extrabold px-8 py-4 rounded-full transition-all text-base sm:text-lg shadow-lg";
export const CARD = "rounded-[1.75rem] bg-white border border-[#0f2d4a]/10 shadow-[0_10px_30px_-18px_rgba(15,45,74,0.35)]";

const FAIXA_PADRAO = ["Condutas", "Modelos de evolução", "Calculadoras", "Casos clínicos", "CID-10", "Cursos", "UBS", "UPA", "PS", "Emergência"];

/** Faixa ciano rolando sem parar. */
export function Marquee({ items = FAIXA_PADRAO }: { items?: string[] }) {
  return (
    <div className="bg-[#3db8d4] text-[#0f2d4a] py-4 overflow-hidden border-y border-[#0f2d4a]/10" aria-hidden="true">
      <div className="rc-marquee flex">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {items.map((t) => (
              <span key={t + k} className={`flex items-center gap-6 pr-6 ${JAKARTA} font-extrabold uppercase text-lg sm:text-2xl tracking-tight whitespace-nowrap`}>
                {t}
                <span className="opacity-60"><Cruz /></span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const ic = { width: 26, height: 26, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const RECURSOS = [
  { titulo: "Calculadoras clínicas", desc: "Calculadoras e escores validados para sua prática clínica.", cor: "bg-[#3db8d4] text-[#0f2d4a]", desc2: "text-[#0f2d4a]/75", icon: <svg {...ic}><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="8" y1="6" x2="16" y2="6" /><line x1="8" y1="11" x2="8" y2="11.01" /><line x1="12" y1="11" x2="12" y2="11.01" /><line x1="16" y1="11" x2="16" y2="11.01" /><line x1="8" y1="15" x2="8" y2="15.01" /><line x1="12" y1="15" x2="12" y2="15.01" /><line x1="16" y1="15" x2="16" y2="18" /></svg> },
  { titulo: "Modelos de evolução", desc: "Modelos prontos para agilizar seus registros no atendimento.", cor: "bg-[#1a6aad] text-white", desc2: "text-[#cfe8f7]", icon: <svg {...ic}><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg> },
  { titulo: "Casos clínicos", desc: "Casos em vídeo e séries visuais com raciocínio e condutas detalhadas.", cor: "bg-white text-[#0f2d4a] border border-[#0f2d4a]/10", desc2: "text-[#334e68]", icon: <svg {...ic}><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" /></svg> },
  { titulo: "Cursos e aulas", desc: "Destravando o Plantão, conteúdos das parceiras Docstage e Airtraq e muito mais.", cor: "bg-[#0b2238] text-white", desc2: "text-[#9ec4de]", icon: <svg {...ic}><path d="M22 10v6M2 10l10-5 10 5-10 5-10-5Z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg> },
  { titulo: "Ebooks e materiais", desc: "Conteúdo prático em PDF, para baixar e ler a qualquer hora.", cor: "bg-[#e3f4f9] text-[#0f2d4a]", desc2: "text-[#334e68]", icon: <svg {...ic}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg> },
  { titulo: "CID-10", desc: "Busca rápida por diagnóstico ou código — tabela completa DATASUS.", cor: "bg-[#3db8d4] text-[#0f2d4a]", desc2: "text-[#0f2d4a]/75", icon: <svg {...ic}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg> },
  { titulo: "Anotações", desc: "Bloco de notas clínico salvo na sua conta, exportável em PDF.", cor: "bg-[#1a6aad] text-white", desc2: "text-[#cfe8f7]", icon: <svg {...ic}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg> },
];

/** Grade colorida "tudo em um só lugar" com o número de condutas em destaque. */
export function RecursosBento({ totalCondutas }: { totalCondutas: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <Reveal className="col-span-2 lg:row-span-2">
        <div className="relative h-full min-h-[260px] overflow-hidden rounded-[2rem] bg-[#0f2d4a] text-white p-6 sm:p-8 flex flex-col justify-between group">
          <div aria-hidden="true" className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#3db8d4]/25 blur-3xl transition-transform duration-700 group-hover:scale-125" />
          <span className="relative inline-flex w-12 h-12 rounded-2xl bg-white/10 items-center justify-center text-[#3db8d4]">
            <svg {...ic}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
          </span>
          <div className="relative mt-10">
            <p className={`${JAKARTA} font-extrabold leading-none text-7xl sm:text-8xl lg:text-9xl text-[#3db8d4]`}>{totalCondutas}</p>
            <h3 className="mt-3 text-2xl sm:text-3xl font-extrabold uppercase tracking-tight">Condutas clínicas</h3>
            <p className="mt-2 text-[#b8d8ee] max-w-md">Prescrições e condutas prontas para PS, UPA, UBS, ambulatório, emergência e internação.</p>
          </div>
        </div>
      </Reveal>

      {RECURSOS.map((r, i) => (
        <Reveal key={r.titulo} delay={(i % 4) * 80} className={i === RECURSOS.length - 1 ? "col-span-2 lg:col-span-2" : ""}>
          <div className={`h-full min-h-[170px] sm:min-h-[200px] rounded-[1.75rem] p-5 sm:p-6 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1.5 ${r.cor}`}>
            <span className="opacity-90">{r.icon}</span>
            <div className="mt-6">
              <h3 className="text-base sm:text-xl font-extrabold leading-tight">{r.titulo}</h3>
              <p className={`mt-1.5 text-xs sm:text-sm leading-snug ${r.desc2}`}>{r.desc}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/** Rodapé escuro com o letreiro "Rotina Clínica" gigante. */
export function SiteFooter() {
  return (
    <footer className="bg-[#0b2238] text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <Logo variant="light" />
          <div className="flex flex-col md:flex-row items-center gap-4 text-sm text-[#9ec4de]">
            <a href="mailto:contato@rotinaclinica.com" className="hover:text-white transition-colors">contato@rotinaclinica.com</a>
            <span className="hidden md:inline text-white/20">|</span>
            <Link href="/calculadoras" className="hover:text-white transition-colors">Calculadoras médicas</Link>
            <Link href="/termos" className="hover:text-white transition-colors">Termos de Uso</Link>
            <Link href="/privacidade" className="hover:text-white transition-colors">Privacidade</Link>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs text-[#5a8caa]">
          © {new Date().getFullYear()} Rotina Clínica — Todos os direitos reservados.
          <br />
          Rotina Clinica Educação Médica Ltda. · CNPJ 65.937.147/0001-58
        </div>
      </div>
      <p
        aria-hidden="true"
        className={`mt-6 -mb-[0.18em] text-center ${JAKARTA} font-extrabold uppercase whitespace-nowrap leading-none tracking-[-0.05em] text-[11.5vw] text-transparent bg-clip-text bg-gradient-to-b from-[#3db8d4]/45 to-[#3db8d4]/0 select-none`}
      >
        Rotina Clínica
      </p>
    </footer>
  );
}

/** Bloco ciano de chamada final. */
export function CtaBand({ title, subtitle, children, flushTop = false }: { title: React.ReactNode; subtitle?: React.ReactNode; children?: React.ReactNode; flushTop?: boolean }) {
  return (
    <section className={`px-4 sm:px-6 ${flushTop ? "pb-16 sm:pb-24" : "py-16 sm:py-24"} bg-white`}>
      <Reveal className="relative max-w-6xl mx-auto overflow-hidden rounded-[2.5rem] bg-[#3db8d4] text-[#0f2d4a] px-6 py-12 sm:px-12 sm:py-16">
        <div aria-hidden="true" className="absolute -right-10 -bottom-24 text-[#0f2d4a]/10 rotate-12">
          <Cruz size={360} />
        </div>
        <div className="relative max-w-2xl">
          <h2 className={`${DISPLAY} leading-[0.92] text-4xl sm:text-6xl`}>{title}</h2>
          {subtitle && <p className="mt-4 text-[#0f2d4a]/80 text-base sm:text-lg">{subtitle}</p>}
          {children && <div className="mt-8 flex flex-col sm:flex-row gap-3">{children}</div>}
        </div>
      </Reveal>
    </section>
  );
}
