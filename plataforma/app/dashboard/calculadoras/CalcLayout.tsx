"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/*
 * Calculadora em duas colunas no computador: à esquerda os campos, à direita
 * o resultado (fixo na rolagem) + referência e aviso. No celular fica tudo em
 * uma coluna, com o resultado logo abaixo dos campos, como sempre foi.
 *
 * Cada calculadora só embrulha o bloco do resultado em <NoPainel>; o resto da
 * lógica dela não muda.
 */

const Painel = createContext<HTMLElement | null>(null);

function useTelaGrande() {
  const [grande, setGrande] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const atualizar = () => setGrande(mq.matches);
    atualizar();
    mq.addEventListener("change", atualizar);
    return () => mq.removeEventListener("change", atualizar);
  }, []);
  return grande;
}

export function NoPainel({ children }: { children: ReactNode }) {
  const alvo = useContext(Painel);
  const grande = useTelaGrande();
  if (alvo && grande) return createPortal(children, alvo);
  return <>{children}</>;
}

export default function CalcLayout({
  calc,
  temResultado = true,
  children,
}: {
  calc: ReactNode;
  temResultado?: boolean;
  children?: ReactNode;
}) {
  const [alvo, setAlvo] = useState<HTMLElement | null>(null);

  // Sem resultado nem coluna lateral (ex.: ISR, doses na própria tabela): uma coluna mais larga.
  if (!temResultado && !children) return <div className="max-w-3xl">{calc}</div>;

  return (
    <Painel.Provider value={alvo}>
      <div className="max-w-6xl xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] xl:items-start xl:gap-8">
        <div className="min-w-0">{calc}</div>
        <aside className="mt-4 space-y-4 xl:sticky xl:top-6 xl:mt-0">
          {temResultado && (
            <>
              <div ref={setAlvo} className="peer hidden xl:block xl:empty:hidden [&>*]:!mt-0" />
              <div className="hidden rounded-[22px] border-2 border-dashed border-[#0f2d4a]/15 px-5 py-8 text-center xl:peer-empty:block dark:border-white/15">
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#3db8d4]/15 text-[#1a6aad] dark:text-[#8fdcec]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="8" y1="6" x2="16" y2="6" /><line x1="8" y1="11" x2="8" y2="11.01" /><line x1="12" y1="11" x2="12" y2="11.01" /><line x1="16" y1="11" x2="16" y2="11.01" /><line x1="8" y1="15" x2="8" y2="15.01" /><line x1="12" y1="15" x2="12" y2="15.01" /><line x1="16" y1="15" x2="16" y2="15.01" /></svg>
                </span>
                <p className="mt-3 font-[family-name:var(--font-jakarta)] text-sm font-extrabold text-[#0f2d4a] dark:text-white">O resultado aparece aqui</p>
                <p className="mt-1 text-[12.5px] leading-snug text-[#0f2d4a]/70 dark:text-[#9ec0d8]">Preencha os campos ao lado e calcule.</p>
              </div>
            </>
          )}
          {children}
        </aside>
      </div>
    </Painel.Provider>
  );
}
