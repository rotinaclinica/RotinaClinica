"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/app/components/Navbar";
import ThemeToggle from "@/app/components/ThemeToggle";

type Item = { href: string; label: string; icon: string; exact?: boolean };

const I = {
  inicio: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  condutas: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  evolucoes: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  calculadoras: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z",
  cid: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
  passagem: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4",
  anotacoes: "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
  cursos: "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  casos: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  livro: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
  desafio: "M13 10V3L4 14h7v7l9-11h-7z",
  pedidos: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
  perfil: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  site: "M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14",
  sair: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
  admin: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
  cadeado: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
};

// Grupos na ordem do uso: primeiro o que se usa à beira do leito, depois o estudo, depois a conta.
const GRUPOS: { titulo: string; itens: Item[] }[] = [
  {
    titulo: "No plantão",
    itens: [
      { href: "/dashboard", label: "Início", exact: true, icon: I.inicio },
      { href: "/dashboard/prescricoes", label: "Condutas clínicas", icon: I.condutas },
      { href: "/dashboard/evolucoes", label: "Modelos de evolução", icon: I.evolucoes },
      { href: "/dashboard/calculadoras", label: "Calculadoras e escores", icon: I.calculadoras },
      { href: "/dashboard/cid", label: "CID-10", icon: I.cid },
      { href: "/dashboard/passagem-plantao", label: "Passagem de plantão", icon: I.passagem },
      { href: "/dashboard/anotacoes", label: "Anotações", icon: I.anotacoes },
    ],
  },
  {
    titulo: "Para estudar",
    itens: [
      { href: "/dashboard/cursos", label: "Cursos e videoaulas", icon: I.cursos },
      { href: "/dashboard/casos", label: "Casos clínicos", icon: I.casos },
      { href: "/dashboard/materiais", label: "Materiais e ebooks", icon: I.livro },
      { href: "/dashboard/quiz", label: "Desafio clínico", icon: I.desafio },
    ],
  },
  {
    titulo: "Suas compras",
    itens: [
      { href: "/dashboard/meus-ebooks", label: "Meus ebooks", icon: I.livro },
      { href: "/dashboard/pedidos", label: "Meus pedidos", icon: I.pedidos },
    ],
  },
];

interface Props {
  userName: string;
  userEmail: string;
  initials: string;
  isAdmin?: boolean;
  hasAccess?: boolean;
  isTrial?: boolean;
}

// Liberadas no teste grátis; as demais aparecem com cadeado
const TRIAL_HREFS = ["/dashboard", "/dashboard/evolucoes", "/dashboard/prescricoes", "/dashboard/calculadoras"];

function Ico({ d, s = 18 }: { d: string; s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="flex-shrink-0">
      <path d={d} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function DashboardSidebar({ userName, userEmail, initials, isAdmin, hasAccess = true, isTrial = false }: Props) {
  const pathname = usePathname();

  const isActive = (item: Item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href));

  // Mesmas regras de antes para quem vê cada item
  const visivel = (item: Item) => {
    if (isAdmin && item.href === "/dashboard/pedidos") return false;
    if (isTrial) return item.href !== "/dashboard/meus-ebooks" && item.href !== "/dashboard/pedidos";
    if (!hasAccess) return item.href === "/dashboard/meus-ebooks" || item.href === "/dashboard/pedidos" || item.href === "/dashboard/cursos";
    // Assinante ativo já tem os ebooks liberados via /dashboard/materiais
    // (rota /api/ebook/[id], sem custo extra). "Meus ebooks" só serve
    // para quem comprou ebook avulso sem ser assinante.
    if (item.href === "/dashboard/meus-ebooks") return false;
    return true;
  };

  const grupos = GRUPOS.map((g) => ({ ...g, itens: g.itens.filter(visivel) })).filter((g) => g.itens.length > 0);

  return (
    <aside className="hidden lg:flex flex-col w-[17rem] h-screen sticky top-0 flex-shrink-0 z-10 bg-[#06131f] text-white border-r border-white/[0.07] font-[family-name:var(--font-dm)]">
      {/* brilho de fundo */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(420px_300px_at_0%_0%,rgba(61,184,212,0.14),transparent_70%),radial-gradient(380px_320px_at_100%_100%,rgba(26,106,173,0.22),transparent_70%)]" />

      {/* Logo + tema */}
      <div className="relative px-5 pt-5 pb-4 flex items-center justify-between gap-2">
        <Link href="/" className="min-w-0 overflow-hidden" aria-label="Rotina Clínica, voltar ao site"><Logo variant="light" /></Link>
        <ThemeToggle className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full text-[#9ec0d8] border border-white/10 hover:text-white hover:border-white/30 transition-colors" />
      </div>

      {/* Navegação */}
      <nav aria-label="Seções da plataforma" className="relative flex-1 min-h-0 overflow-y-auto px-3 pb-3 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,.15)_transparent]">
        {grupos.map((g) => (
          <div key={g.titulo} className="mt-4 first:mt-1">
            <p className="px-3 pb-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#5f86a3]">{g.titulo}</p>
            <ul className="space-y-0.5">
              {g.itens.map((item) => {
                const locked = isTrial && !TRIAL_HREFS.includes(item.href);
                const active = !locked && isActive(item);
                return (
                  <li key={item.href}>
                    <Link
                      href={locked ? "/assinatura?motivo=teste" : item.href}
                      title={locked ? "Disponível para assinantes" : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex items-center gap-3 pl-3 pr-2.5 py-[6px] rounded-2xl text-[13.5px] transition-all font-[family-name:var(--font-jakarta)] ${
                        active
                          ? "bg-[#3db8d4]/[0.13] text-white font-bold"
                          : locked
                          ? "text-[#8fb0c8]/45 font-semibold hover:text-[#8fb0c8] hover:bg-white/[0.04]"
                          : "text-[#c9dbe8] font-semibold hover:text-white hover:bg-white/[0.06]"
                      }`}
                    >
                      {active && <span aria-hidden className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[#3db8d4] shadow-[0_0_12px_rgba(61,184,212,0.9)]" />}
                      <span
                        className={`w-7 h-7 rounded-[10px] grid place-items-center transition-colors ${
                          active ? "bg-[#3db8d4] text-[#06131f]" : "bg-white/[0.05] text-[#8fdcec] group-hover:bg-white/10"
                        } ${locked ? "!bg-white/[0.03] !text-[#8fb0c8]/45" : ""}`}
                      >
                        <Ico d={item.icon} s={15} />
                      </span>
                      <span className="flex-1 min-w-0 truncate">{item.label}</span>
                      {locked && (
                        <span aria-label="Para assinantes"><Ico d={I.cadeado} s={14} /></span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

      </nav>

      {/* Convite do teste: fora da rolagem, sempre visível */}
      {isTrial && (
          <Link
            href="/assinatura?motivo=teste"
            className="relative mx-3 mb-2 block rounded-2xl p-3.5 bg-[linear-gradient(150deg,#163f68,#0b2238)] border border-[#3db8d4]/35 hover:border-[#3db8d4]/70 transition-colors"
          >
            <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#8fdcec]">Teste grátis</span>
            <span className="block mt-1 font-[family-name:var(--font-jakarta)] font-extrabold text-[15px] leading-snug">Libere o curso, os casos e os ebooks</span>
            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#3db8d4] text-[#06131f] px-3.5 py-1.5 text-[13px] font-extrabold font-[family-name:var(--font-jakarta)]">
              Ver os planos
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </span>
          </Link>
        )}

      {/* Conta */}
      <div className="relative m-3 mt-0 rounded-2xl bg-white/[0.04] border border-white/[0.08] p-2">
        <Link
          href="/dashboard/perfil"
          aria-current={pathname.startsWith("/dashboard/perfil") ? "page" : undefined}
          className={`flex items-center gap-3 rounded-xl p-2 transition-colors ${pathname.startsWith("/dashboard/perfil") ? "bg-white/[0.08]" : "hover:bg-white/[0.06]"}`}
        >
          <span className="w-10 h-10 rounded-full grid place-items-center flex-shrink-0 bg-[linear-gradient(135deg,#3db8d4,#1a6aad)] text-[#06131f] font-extrabold text-sm font-[family-name:var(--font-jakarta)] ring-2 ring-[#06131f] shadow-[0_0_0_3px_rgba(61,184,212,0.25)]">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-white text-[13.5px] font-bold truncate font-[family-name:var(--font-jakarta)]">{userName || "Meu perfil"}</span>
            <span className="block text-[#7f9fb6] text-[11.5px] truncate">{userEmail}</span>
          </span>
          <span className="text-[#7f9fb6]" title="Meu perfil"><Ico d="M9 18l6-6-6-6" s={16} /></span>
        </Link>
        <div className={`mt-1 grid ${isAdmin ? "grid-cols-3" : "grid-cols-2"} gap-1`}>
          {isAdmin && (
            <Link href="/admin" className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12.5px] font-bold text-[#3db8d4] hover:bg-white/[0.06] transition-colors">
              <Ico d={I.admin} s={14} />Admin
            </Link>
          )}
          <Link href="/" className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12.5px] font-bold text-[#9ec0d8] hover:text-white hover:bg-white/[0.06] transition-colors">
            <Ico d={I.site} s={14} />Site
          </Link>
          <Link href="/api/auth/signout" className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12.5px] font-bold text-[#9ec0d8] hover:text-[#ff8f9b] hover:bg-[#e0485a]/10 transition-colors">
            <Ico d={I.sair} s={14} />Sair
          </Link>
        </div>
      </div>
    </aside>
  );
}
