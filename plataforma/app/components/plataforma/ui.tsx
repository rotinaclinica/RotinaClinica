import Link from "next/link";
import type { ReactNode } from "react";

/* Peças visuais da área de cursos (visual 2027). Só apresentação. */

export function CursosHero({
  voltar,
  eyebrow,
  titulo,
  destaque,
  junto,
  texto,
  children,
}: {
  voltar: { href: string; rotulo: string };
  eyebrow: string;
  titulo: string;
  destaque?: string;
  /** Cola o destaque no título, sem espaço (ex.: CID-10). */
  junto?: boolean;
  texto: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden bg-[#06131f] text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_100%_0%,rgba(61,184,212,.22),transparent_60%),radial-gradient(50%_70%_at_0%_100%,rgba(26,106,173,.35),transparent_60%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:44px_44px] [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
      <div className="relative px-5 sm:px-8 lg:px-10 pt-6 pb-8 sm:pb-10">
        <Link
          href={voltar.href}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[.04] px-3 py-1.5 text-xs font-semibold text-[#8fdcec] hover:border-[#3db8d4]/60 hover:text-white transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
          {voltar.rotulo}
        </Link>
        <p className="mt-6 text-[11px] font-bold uppercase tracking-[.2em] text-[#3db8d4]">{eyebrow}</p>
        <h1 className="mt-2 font-[family-name:var(--font-jakarta)] text-[2.1rem] sm:text-5xl lg:text-[3.6rem] font-extrabold leading-[.98] tracking-[-.045em]">
          {titulo}
          {destaque && <>{junto ? "" : " "}<span className="text-[#3db8d4]">{destaque}</span></>}
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] sm:text-base leading-relaxed text-[#9ec0d8]">{texto}</p>
        {children}
      </div>
    </header>
  );
}

export function Numero({ valor, rotulo }: { valor: string | number; rotulo: string }) {
  return (
    <div className="min-w-0">
      <p className="font-[family-name:var(--font-jakarta)] text-2xl sm:text-3xl font-extrabold tracking-[-.04em] text-white">{valor}</p>
      <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[.12em] text-[#8fb0c8]">{rotulo}</p>
    </div>
  );
}

export function Seta({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" /><path d="m13 6 6 6-6 6" />
    </svg>
  );
}
