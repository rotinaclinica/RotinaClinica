"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { aceitarOfertaAction, cancelarAssinaturaAction } from "../actions";

type Motivo = { id: string; label: string; oferta: "desconto" | "pausa" | "anual" | null };

// Cancelamento em 3 passos: motivo → oferta que combina com o motivo (se houver) → confirmação.
// O cancelamento nunca fica escondido: o botão "Cancelar mesmo assim" está sempre visível.
export default function CancelarFluxo({
  motivos,
  ofertas,
  acessoAte,
  precoMensal,
  precoDesconto,
}: {
  motivos: Motivo[];
  ofertas: { desconto: boolean; pausa: boolean; anual: boolean };
  acessoAte: string;
  precoMensal: string;
  precoDesconto: string;
}) {
  const [motivo, setMotivo] = useState<string>("");
  const [comentario, setComentario] = useState("");
  const [passo, setPasso] = useState<"motivo" | "oferta" | "fim">("motivo");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [pendente, start] = useTransition();

  const escolhido = motivos.find((m) => m.id === motivo);
  const oferta = escolhido?.oferta && ofertas[escolhido.oferta] ? escolhido.oferta : null;

  function continuar() {
    setErro("");
    if (!motivo) return setErro("Escolha um motivo.");
    if (oferta) setPasso("oferta");
    else cancelar();
  }

  function cancelar() {
    setErro("");
    start(async () => {
      const r = await cancelarAssinaturaAction(motivo, comentario);
      if (r.ok) { setMensagem(r.mensagem); setPasso("fim"); }
      else setErro(r.error);
    });
  }

  function aceitar(o: "desconto" | "pausa") {
    setErro("");
    start(async () => {
      const r = await aceitarOfertaAction(motivo, o, comentario);
      if (r.ok) { setMensagem(r.mensagem); setPasso("fim"); }
      else setErro(r.error);
    });
  }

  const card = "bg-white dark:bg-[#172741] border border-[#d9e3ec] dark:border-white/12 rounded-2xl p-6";
  const btnSec = "text-sm font-semibold text-zinc-600 dark:text-[#9fb5c7] underline underline-offset-2 hover:text-[#0f2d4a] dark:hover:text-white disabled:opacity-50";

  if (passo === "fim") {
    return (
      <section className={card}>
        <p className="text-[#0f2d4a] dark:text-[#e8edf5] font-semibold">{mensagem}</p>
        <Link href="/dashboard" className="inline-block mt-4 bg-[#1a6aad] hover:bg-[#0f2d4a] text-white px-5 py-2.5 rounded-xl text-sm font-bold">
          Voltar ao início
        </Link>
      </section>
    );
  }

  if (passo === "oferta" && oferta) {
    return (
      <section className={`${card} space-y-4`}>
        {oferta === "desconto" && (
          <>
            <h2 className="text-lg font-extrabold text-[#0f2d4a] dark:text-white">Que tal pagar a metade no próximo mês?</h2>
            <p className="text-sm text-[#334e68] dark:text-[#bccbd8]">
              Sua próxima mensalidade sai por <strong>{precoDesconto}</strong> em vez de {precoMensal}. Depois volta ao valor normal, e você continua podendo cancelar quando quiser.
            </p>
            <button type="button" disabled={pendente} onClick={() => aceitar("desconto")} className="w-full sm:w-auto bg-[#3db8d4] hover:bg-[#2fa6c2] disabled:opacity-60 text-[#0a1626] font-extrabold px-6 py-3 rounded-xl">
              {pendente ? "Aplicando…" : `Quero pagar ${precoDesconto} no próximo mês`}
            </button>
          </>
        )}
        {oferta === "pausa" && (
          <>
            <h2 className="text-lg font-extrabold text-[#0f2d4a] dark:text-white">Prefere pausar por 1 mês?</h2>
            <p className="text-sm text-[#334e68] dark:text-[#bccbd8]">
              Você usa até <strong>{acessoAte}</strong>, nada é cobrado no mês seguinte e a assinatura volta sozinha depois, com tudo como estava. Suas anotações e seu progresso ficam guardados.
            </p>
            <button type="button" disabled={pendente} onClick={() => aceitar("pausa")} className="w-full sm:w-auto bg-[#3db8d4] hover:bg-[#2fa6c2] disabled:opacity-60 text-[#0a1626] font-extrabold px-6 py-3 rounded-xl">
              {pendente ? "Pausando…" : "Pausar por 1 mês"}
            </button>
          </>
        )}
        {oferta === "anual" && (
          <>
            <h2 className="text-lg font-extrabold text-[#0f2d4a] dark:text-white">No anual você paga menos e ganha bônus</h2>
            <p className="text-sm text-[#334e68] dark:text-[#bccbd8]">
              R$ 400 por ano (12x de R$ 33,33), economia de R$ 79, e ainda R$ 541 em bônus que ficam com você para sempre. O anual começa quando o mês já pago terminar, e a cobrança mensal é encerrada sozinha.
            </p>
            <Link href="/checkout?plano=anual&utm_source=plataforma&utm_medium=cancelamento&utm_campaign=retencao" className="inline-block w-full sm:w-auto text-center bg-[#3db8d4] hover:bg-[#2fa6c2] text-[#0a1626] font-extrabold px-6 py-3 rounded-xl">
              Trocar para o anual
            </Link>
          </>
        )}
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <div className="pt-2 border-t border-[#e3ebf2] dark:border-white/10">
          <button type="button" disabled={pendente} onClick={cancelar} className={btnSec}>
            {pendente ? "Aguarde…" : "Não, quero cancelar mesmo assim"}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className={`${card} space-y-4`}>
      <h2 className="text-lg font-extrabold text-[#0f2d4a] dark:text-white">Por que você quer cancelar?</h2>
      <div className="space-y-2">
        {motivos.map((m) => (
          <label key={m.id} className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer text-sm ${motivo === m.id ? "border-[#1a6aad] bg-[#eef6fb] dark:bg-white/10" : "border-[#d9e3ec] dark:border-white/12"}`}>
            <input type="radio" name="motivo" value={m.id} checked={motivo === m.id} onChange={() => setMotivo(m.id)} className="accent-[#1a6aad]" />
            <span className="text-[#0f2d4a] dark:text-[#e8edf5]">{m.label}</span>
          </label>
        ))}
      </div>
      <textarea
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
        maxLength={1000}
        rows={3}
        placeholder="Quer contar mais? (opcional) Isso nos ajuda a melhorar."
        className="w-full rounded-xl border border-[#d9e3ec] dark:border-white/12 bg-white dark:bg-white/5 px-4 py-3 text-sm text-zinc-900 dark:text-[#e8edf5] placeholder:text-zinc-500"
      />
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
        <Link href="/dashboard/perfil" className="text-sm font-semibold text-[#1a6aad] dark:text-[#3db8d4]">Manter minha assinatura</Link>
        <button type="button" disabled={pendente} onClick={continuar} className="bg-[#0f2d4a] hover:bg-[#1a4a6e] disabled:opacity-60 text-white font-bold px-5 py-2.5 rounded-xl text-sm">
          {pendente ? "Cancelando…" : "Continuar"}
        </button>
      </div>
      <p className="text-xs text-zinc-500 dark:text-[#9fb5c7]">Se cancelar, seu acesso continua até {acessoAte} e nada mais é cobrado.</p>
    </section>
  );
}
