"use client";

import { useState, useTransition } from "react";
import { cancelarTesteAction } from "@/app/dashboard/perfil/actions";

// Teste grátis com cartão: mostra quando e quanto será cobrado e permite cancelar
// em 1 clique (com uma confirmação), sem cobrança.
export default function CancelarTeste({ data, valor, compacto = false }: { data: string; valor: string; compacto?: boolean }) {
  const [confirmando, setConfirmando] = useState(false);
  const [feito, setFeito] = useState(false);
  const [erro, setErro] = useState("");
  const [pendente, start] = useTransition();

  if (feito) {
    return (
      <div className="rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-700/40 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300">
        <strong>Teste cancelado.</strong> Nenhuma cobrança será feita. Você continua com acesso até o fim dos 7 dias.
      </div>
    );
  }

  return (
    <div className={`rounded-xl border border-[#d9e3ec] dark:border-white/12 bg-[#f5f8fb] dark:bg-white/5 px-4 py-3 text-sm ${compacto ? "" : "space-y-2"}`}>
      <p className="text-[#0f2d4a] dark:text-[#bccbd8]">
        💳 Seu teste vira o plano mensal de <strong>{valor}</strong> em <strong>{data}</strong>. Até lá, nada é cobrado.
      </p>
      {!confirmando ? (
        <button
          type="button"
          onClick={() => { setErro(""); setConfirmando(true); }}
          className="text-xs font-semibold text-zinc-600 dark:text-[#9fb5c7] underline underline-offset-2 hover:text-[#0f2d4a] dark:hover:text-white"
        >
          Cancelar teste sem cobrança
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-[#0f2d4a] dark:text-[#bccbd8]">Cancelar a cobrança de {data}?</span>
          <button
            type="button"
            disabled={pendente}
            onClick={() =>
              start(async () => {
                const r = await cancelarTesteAction();
                if (r.ok) setFeito(true);
                else setErro(r.error ?? "Erro ao cancelar.");
              })
            }
            className="text-xs font-bold bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-3 py-1.5 rounded-lg"
          >
            {pendente ? "Cancelando…" : "Sim, cancelar"}
          </button>
          <button
            type="button"
            disabled={pendente}
            onClick={() => setConfirmando(false)}
            className="text-xs font-semibold text-[#1a6aad] dark:text-[#3db8d4] px-2 py-1.5"
          >
            Manter meu teste
          </button>
        </div>
      )}
      {erro && <p className="text-xs text-red-600 mt-1">{erro}</p>}
    </div>
  );
}
