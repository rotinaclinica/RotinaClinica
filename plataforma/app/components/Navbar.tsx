"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

export function Logo({ variant = "dark" }: { variant?: "dark" | "light" }) {
  return (
    <img
      src={variant === "light" ? "/images/logo-branco-web.png" : "/images/logo-azul-web.png"}
      alt="Rotina Clínica"
      width={960}
      height={144}
      // object-contain: em espaços estreitos (ex.: sidebar) a logo encolhe sem achatar
      className="h-7 sm:h-8 w-auto max-w-full object-contain object-left"
    />
  );
}

function PersonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { data: session, status } = useSession();
  const [hasActive, setHasActive] = useState<boolean | null>(null);
  const [inTrial, setInTrial] = useState(false);
  const [canTrial, setCanTrial] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) {
      setHasActive(null);
      return;
    }
    fetch("/api/user/subscription-status")
      .then((r) => r.json())
      .then((d) => { setHasActive(d.hasActive); setInTrial(!!d.inTrial); setCanTrial(!!d.canTrial); })
      .catch(() => setHasActive(false));
  }, [session?.user?.id]);

  // Enquanto carrega a sessão não renderiza ações para evitar flash
  const authLoading = status === "loading" || (!!session && hasActive === null);

  // Visual 2027: barra escura com vidro, botões em pílula e menu de celular em tela cheia
  const LINKS = [
    { href: "/", label: "Início" },
    { href: "/assinatura", label: "Planos" },
    { href: "/calculadoras", label: "Calculadoras" },
    { href: "/produtos", label: "Ebooks e Cursos" },
    { href: "/conheca", label: "Sobre nós" },
    { href: "/contato", label: "Contato" },
  ];

  function NavActions({ mobile = false }: { mobile?: boolean }) {
    const btnBase = mobile
      ? "inline-flex items-center justify-center px-5 py-4 text-base font-extrabold rounded-full transition-all whitespace-nowrap font-[family-name:var(--font-jakarta)]"
      : "inline-flex items-center gap-1.5 px-4 py-2.5 text-[14px] font-extrabold rounded-full transition-all whitespace-nowrap font-[family-name:var(--font-jakarta)]";
    const btnOutline = `${btnBase} text-white border border-white/25 hover:border-white hover:bg-white/10`;
    const btnPrimary = `${btnBase} text-[#06131f] bg-[#3db8d4] hover:bg-[#5fcbe3] shadow-[0_12px_28px_-12px_rgba(61,184,212,0.9)]`;
    const iconBtn = "inline-flex items-center justify-center w-10 h-10 rounded-full text-white border border-white/25 hover:border-white hover:bg-white/10 transition-all";

    if (authLoading) return null;

    // Não cadastrado / não logado
    if (!session) {
      return (
        <>
          <Link href="/teste?utm_source=site&utm_medium=navbar&utm_campaign=teste-gratis" onClick={() => setOpen(false)} className={btnPrimary}>
            Teste grátis
          </Link>
          <Link href="/login" onClick={() => setOpen(false)} className={btnOutline}>
            Entrar
          </Link>
        </>
      );
    }

    // Assinante ativo
    if (hasActive || inTrial) {
      return (
        <>
          <Link href="/dashboard" onClick={() => setOpen(false)} className={btnPrimary}>
            Minha Área
          </Link>
          {!mobile && (
            <Link href="/dashboard/perfil" onClick={() => setOpen(false)} title="Meu perfil" className={iconBtn}>
              <PersonIcon />
            </Link>
          )}
          {mobile && (
            <Link href="/dashboard/perfil" onClick={() => setOpen(false)} className={btnOutline}>
              Meu perfil
            </Link>
          )}
        </>
      );
    }

    // Logado sem assinatura ativa
    return (
      <>
        {canTrial ? (
          <Link href="/teste?utm_source=site&utm_medium=navbar&utm_campaign=teste-gratis" onClick={() => setOpen(false)} className={btnPrimary}>
            Teste grátis
          </Link>
        ) : (
          <Link href="/assinatura#planos" onClick={() => setOpen(false)} className={btnPrimary}>
            Ver planos
          </Link>
        )}
        {!mobile && (
          <Link href="/dashboard/perfil" onClick={() => setOpen(false)} title="Meu perfil" className={iconBtn}>
            <PersonIcon />
          </Link>
        )}
        {mobile && (
          <Link href="/dashboard/perfil" onClick={() => setOpen(false)} className={btnOutline}>
            Meu perfil
          </Link>
        )}
      </>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08]">
      {/* O desfoque fica numa camada própria: no header ele prenderia o menu de tela cheia (position: fixed) */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#06131f]/85 backdrop-blur-xl backdrop-saturate-150" />
      <nav className="max-w-7xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex-shrink-0" onClick={() => setOpen(false)}>
          <Logo variant="light" />
        </Link>

        {/* Links desktop */}
        <div className="hidden lg:flex items-center gap-0.5 text-[14.5px] font-semibold">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`${l.href === "/" ? "hidden xl:inline-block" : ""} text-[#c9dbe8] hover:text-white hover:bg-white/[0.06] transition-colors px-2.5 xl:px-3 py-2 rounded-full whitespace-nowrap`}>
              {l.label}
            </Link>
          ))}
        </div>

        {/* Ações desktop */}
        <div className="hidden lg:flex items-center gap-2">
          <NavActions />
        </div>

        {/* Botão do menu (celular) */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 -mr-1.5 text-white rounded-full border border-white/15 hover:bg-white/10 transition-colors"
        >
          {open ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="8" x2="20" y2="8"/><line x1="4" y1="16" x2="20" y2="16"/></svg>
          )}
        </button>
      </nav>

      {/* Menu do celular: tela cheia, links grandes no estilo dos títulos do site */}
      {open && (
        <div className="lg:hidden fixed inset-x-0 top-16 bottom-0 overflow-y-auto bg-[#06131f] px-6 pt-4 pb-10 flex flex-col">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_400px_at_100%_0%,rgba(61,184,212,0.18),transparent_65%)]" />
          <nav className="relative flex flex-col" aria-label="Menu">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="group flex items-center justify-between py-3.5 border-b border-white/[0.08] text-white font-[family-name:var(--font-jakarta)] font-extrabold lowercase tracking-[-0.04em] text-[2rem] leading-none"
              >
                {l.label}
                <svg className="text-[#3db8d4] transition-transform group-hover:translate-x-1" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
              </Link>
            ))}
          </nav>
          <div className="relative pt-7 flex flex-col gap-3">
            <NavActions mobile />
          </div>
        </div>
      )}
    </header>
  );
}
