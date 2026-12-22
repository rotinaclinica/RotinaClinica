"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Item = { href: string; label: string; icon: string; exact?: boolean };

// As 4 seções mais usadas no plantão ficam fixas na barra; o resto vai em "Mais"
const mobileItems: Item[] = [
  { href: "/dashboard", label: "Início", exact: true, icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
  { href: "/dashboard/prescricoes", label: "Condutas", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
  { href: "/dashboard/evolucoes", label: "Evoluções", icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" },
  { href: "/dashboard/calculadoras", label: "Calculadoras", icon: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" },
];

const maisGrupos: { titulo: string; itens: Item[] }[] = [
  {
    titulo: "No plantão",
    itens: [
      { href: "/dashboard/passagem-plantao", label: "Passagem de plantão", icon: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" },
      { href: "/dashboard/anotacoes", label: "Anotações", icon: "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" },
      { href: "/dashboard/cid", label: "CID-10", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" },
    ],
  },
  {
    titulo: "Para estudar",
    itens: [
      { href: "/dashboard/cursos", label: "Cursos", icon: "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
      { href: "/dashboard/casos", label: "Casos clínicos", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
      { href: "/dashboard/materiais", label: "Materiais", icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" },
      { href: "/dashboard/quiz", label: "Desafio", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
    ],
  },
];

// Liberadas no teste grátis (as demais levam à assinatura)
const TRIAL_HREFS = ["/dashboard", "/dashboard/evolucoes", "/dashboard/prescricoes", "/dashboard/calculadoras"];

const ICO = {
  mais: "M4 6h16M4 12h16M4 18h16",
  perfil: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  livro: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
  pedidos: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
  cursos: "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  site: "M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14",
  sair: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
  admin: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
  seta: "M9 18l6-6-6-6",
};

const JK = "font-[family-name:var(--font-jakarta)]";

export default function DashboardMobileNav({
  hasAccess = true,
  isAdmin = false,
  isTrial = false,
  userName = "",
  initials = "",
}: {
  hasAccess?: boolean;
  isAdmin?: boolean;
  isTrial?: boolean;
  userName?: string;
  initials?: string;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Fecha o menu ao trocar de rota
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Esc fecha o menu
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  function isActive(item: { href: string; exact?: boolean }) {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  }

  // "Mais" acende quando a rota atual não é uma das 4 da barra
  const profileActive = menuOpen || (hasAccess && !mobileItems.some((i) => isActive(i)) && pathname !== "/dashboard");

  const items = hasAccess ? mobileItems : [];

  const linha = "flex items-center gap-3 px-3 py-3 rounded-2xl text-[14.5px] font-semibold text-[#d8e7f2] hover:bg-white/[0.06] active:bg-white/10 transition-colors";

  return (
    <>
      {/* Folha "Mais": seções que não cabem na barra + conta */}
      <div
        className={`lg:hidden fixed inset-0 z-50 transition-[visibility] ${menuOpen ? "visible" : "invisible delay-300"}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mais seções e conta"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div
          className={`absolute inset-0 bg-[#020a12]/70 backdrop-blur-[2px] transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"}`}
          onClick={() => setMenuOpen(false)}
        />
        <div
          className={`absolute bottom-[calc(64px+env(safe-area-inset-bottom))] left-0 right-0 max-h-[78dvh] overflow-y-auto rounded-t-[1.75rem] bg-[#0b2238] text-white border-t border-white/10 shadow-[0_-30px_60px_-20px_rgba(0,0,0,0.7)] transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${menuOpen ? "translate-y-0" : "translate-y-[110%]"}`}
        >
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(360px_160px_at_80%_0%,rgba(61,184,212,0.18),transparent_70%)]" />
          <div className="relative p-3 pb-4">
            <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mt-1 mb-3" />

            {/* Quem está logado */}
            <Link href="/dashboard/perfil" className="flex items-center gap-3 rounded-2xl bg-white/[0.05] border border-white/[0.08] p-3 mb-3">
              <span className={`w-11 h-11 rounded-full grid place-items-center flex-shrink-0 bg-[linear-gradient(135deg,#3db8d4,#1a6aad)] text-[#06131f] font-extrabold text-sm ${JK}`}>
                {initials || <MenuIcon d={ICO.perfil} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block font-extrabold text-[15px] truncate ${JK}`}>{userName || "Meu perfil"}</span>
                <span className="block text-[12.5px] text-[#8fb0c8]">Meu perfil e assinatura</span>
              </span>
              <span className="text-[#8fb0c8]"><MenuIcon d={ICO.seta} /></span>
            </Link>

            {hasAccess && maisGrupos.map((g) => (
              <div key={g.titulo} className="mb-3">
                <p className="px-2 pb-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#5f86a3]">{g.titulo}</p>
                <div className="grid grid-cols-4 gap-2">
                  {g.itens.map((item) => {
                    const locked = isTrial && !TRIAL_HREFS.includes(item.href);
                    const active = !locked && isActive(item);
                    return (
                      <Link
                        key={item.href}
                        href={locked ? "/assinatura?motivo=teste" : item.href}
                        aria-current={active ? "page" : undefined}
                        className={`relative flex flex-col items-center gap-1.5 rounded-2xl px-1 pt-3 pb-2.5 text-center border transition-colors ${
                          active ? "bg-[#3db8d4]/15 border-[#3db8d4]/50" : "bg-white/[0.04] border-white/[0.07] active:bg-white/10"
                        } ${locked ? "opacity-45" : ""}`}
                      >
                        <span className={`w-10 h-10 rounded-xl grid place-items-center ${active ? "bg-[#3db8d4] text-[#06131f]" : "bg-[#06131f] text-[#8fdcec]"}`}>
                          <MenuIcon d={item.icon} />
                        </span>
                        <span className={`text-[11px] font-bold leading-tight text-[#d8e7f2] ${JK}`}>{item.label}</span>
                        {locked && <span className="absolute top-1.5 right-2 text-[10px]" aria-label="Para assinantes">🔒</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            {isTrial && (
              <Link href="/assinatura?motivo=teste" className="flex items-center justify-between gap-3 rounded-2xl p-3.5 mb-3 bg-[linear-gradient(120deg,#163f68,#0f2d4a)] border border-[#3db8d4]/35">
                <span>
                  <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#8fdcec]">Teste grátis</span>
                  <span className={`block font-extrabold text-[14.5px] leading-snug ${JK}`}>Libere o curso, os casos e os ebooks</span>
                </span>
                <span className={`flex-shrink-0 rounded-full bg-[#3db8d4] text-[#06131f] px-3.5 py-2 text-[13px] font-extrabold ${JK}`}>Planos</span>
              </Link>
            )}

            <div className="border-t border-white/[0.08] pt-2">
              {!hasAccess && (
                <>
                  <Link href="/dashboard/meus-ebooks" className={linha}><MenuIcon d={ICO.livro} />Meus ebooks</Link>
                  <Link href="/dashboard/pedidos" className={linha}><MenuIcon d={ICO.pedidos} />Meus pedidos</Link>
                  <Link href="/dashboard/cursos" className={linha}><MenuIcon d={ICO.cursos} />Cursos</Link>
                </>
              )}
              {isAdmin && (
                <Link href="/admin" className={`${linha} !text-[#3db8d4]`}><MenuIcon d={ICO.admin} />Painel admin</Link>
              )}
              <div className="grid grid-cols-2 gap-2 mt-1">
                <Link href="/" className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-[14px] font-bold bg-white/[0.05] text-[#d8e7f2] active:bg-white/10 ${JK}`}><MenuIcon d={ICO.site} />Voltar ao site</Link>
                <Link href="/api/auth/signout" className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-[14px] font-bold bg-[#e0485a]/10 text-[#ff8f9b] active:bg-[#e0485a]/20 ${JK}`}><MenuIcon d={ICO.sair} />Sair</Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <nav aria-label="Seções principais" className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/[0.08]">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[#06131f]/92 backdrop-blur-xl" />
        <div className="grid grid-flow-col auto-cols-fr items-center px-1.5 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))]">
          {items.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="flex flex-col items-center gap-1 px-1 py-1 min-w-0"
              >
                <span className={`h-8 w-14 rounded-full grid place-items-center transition-colors ${active ? "bg-[#3db8d4] text-[#06131f]" : "text-[#8fb0c8]"}`}>
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d={item.icon} stroke="currentColor" strokeWidth={active ? "2.4" : "2"} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className={`text-[10.5px] leading-none truncate ${JK} ${active ? "text-white font-extrabold" : "text-[#8fb0c8] font-semibold"}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}

          {/* Botão "Mais" abre a folha (outras seções, perfil, site, sair) */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Mais seções e perfil"
            aria-expanded={menuOpen}
            className="flex flex-col items-center gap-1 px-1 py-1 min-w-0"
          >
            <span className={`h-8 w-14 rounded-full grid place-items-center transition-colors ${profileActive ? "bg-[#3db8d4] text-[#06131f]" : "text-[#8fb0c8]"}`}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d={menuOpen ? "M6 18L18 6M6 6l12 12" : hasAccess ? ICO.mais : ICO.perfil} stroke="currentColor" strokeWidth={profileActive ? "2.4" : "2"} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className={`text-[10.5px] leading-none truncate ${JK} ${profileActive ? "text-white font-extrabold" : "text-[#8fb0c8] font-semibold"}`}>
              {hasAccess ? "Mais" : "Perfil"}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}

function MenuIcon({ d }: { d: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="flex-shrink-0">
      <path d={d} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
