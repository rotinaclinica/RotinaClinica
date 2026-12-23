"use client";


import { NoPainel } from "./CalcLayout";import { useState } from "react";
import { calcularQtc, type Sexo } from "@/lib/calculadoras/qtc";

const COR_MAP = {
  verde:    { badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300", bar: "bg-emerald-500" },
  amarelo:  { badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",         bar: "bg-amber-500"  },
  laranja:  { badge: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",     bar: "bg-orange-500" },
  vermelho: { badge: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",                 bar: "bg-red-500"    },
};

const CAIXAS_REF = [
  { caixas: 6,  ms: 240 },
  { caixas: 7,  ms: 280 },
  { caixas: 8,  ms: 320 },
  { caixas: 9,  ms: 360 },
  { caixas: 10, ms: 400 },
  { caixas: 11, ms: 440 },
  { caixas: 12, ms: 480 },
  { caixas: 13, ms: 520 },
];

export default function QtcCalc() {
  const [qt, setQt] = useState("");
  const [fc, setFc] = useState("");
  const [sexo, setSexo] = useState<Sexo>("masculino");
  const [resultado, setResultado] = useState<ReturnType<typeof calcularQtc> | null>(null);
  const [erro, setErro] = useState("");

  function calcular() {
    const qtN = Number(qt.replace(",", "."));
    const fcN = Number(fc.replace(",", "."));
    if (!qtN || qtN < 200 || qtN > 800) { setErro("QT deve estar entre 200 e 800 ms."); setResultado(null); return; }
    if (!fcN || fcN < 30 || fcN > 250)  { setErro("FC deve estar entre 30 e 250 bpm."); setResultado(null); return; }
    setErro("");
    setResultado(calcularQtc(qtN, fcN, sexo));
  }

  const qtNum = Number(qt.replace(",", ".")) || 0;
  const cor = resultado ? COR_MAP[resultado.cor] : null;
  const barWidth = resultado ? Math.min(100, Math.round((resultado.qtc / 600) * 100)) : 0;

  return (
    <div className="bg-white dark:bg-[#172741] rounded-2xl border border-[#d9e3ec] dark:border-white/12 overflow-hidden">
      <div className="px-5 py-4 border-b border-[#e6edf3] dark:border-white/12 flex items-center gap-3">
        <div className="w-16 h-16 rounded-xl bg-[#0a1628] overflow-hidden shrink-0 flex items-center justify-center">
          <img src="/images/calculadoras/coracao.png" alt="coração" className="w-full h-full object-contain scale-[2.0]" />
        </div>
        <div>
          <p className="font-bold text-sm text-[#0f2d4a] dark:text-[#e8edf5]">QTc — Fórmula de Bazett</p>
          <p className="text-xs text-[#0f2d4a] dark:text-[#a3b8c9] mt-0.5">Intervalo QT corrigido pela frequência cardíaca</p>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Sexo */}
        <div>
          <label className="block text-xs font-semibold text-[#0f2d4a] dark:text-[#8aacbc] mb-1.5">Sexo</label>
          <div className="flex gap-2">
            {(["masculino", "feminino"] as Sexo[]).map((s) => (
              <button key={s} type="button"
                onClick={() => { setSexo(s); setResultado(null); }}
                className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                  sexo === s
                    ? "bg-[#3db8d4] border-[#3db8d4] text-white"
                    : "border-[#d9e3ec] dark:border-white/12 text-[#0f2d4a] dark:text-[#8aacbc] hover:border-[#3db8d4]/50"
                }`}>
                {s === "masculino" ? "Masculino" : "Feminino"}
              </button>
            ))}
          </div>
        </div>

        {/* QT */}
        <div>
          <label className="block text-xs font-semibold text-[#0f2d4a] dark:text-[#8aacbc] mb-1.5">
            Intervalo QT (ms)
          </label>
          <input type="text" inputMode="decimal" value={qt}
            onChange={(e) => { if (/[^0-9.,]/.test(e.target.value)) return; setQt(e.target.value); setResultado(null); }}
            placeholder="Ex: 420"
            className="w-full px-3 py-2.5 rounded-xl border border-[#d9e3ec] dark:border-white/12 bg-[#f5f8fb] dark:bg-[#1e3654] text-sm text-[#0f2d4a] dark:text-[#e8edf5] placeholder-zinc-400 dark:placeholder-[#3a5a70] focus:outline-none focus:border-[#3db8d4]"
          />
          {/* Referência de caixas → ms */}
          <div className="mt-2 rounded-xl border border-[#e6edf3] dark:border-white/12 overflow-hidden">
            <p className="text-[10px] font-semibold text-[#0f2d4a] dark:text-[#a3b8c9] px-3 py-1.5 bg-[#f5f8fb] dark:bg-[#132842] border-b border-[#e6edf3] dark:border-white/12 uppercase tracking-wider">
              Quadradinhos → ms &nbsp;<span className="font-normal normal-case">Padronização: 25 mm/s</span>
            </p>
            <div className="grid grid-cols-4 divide-x divide-y divide-zinc-100 dark:divide-white/12">
              {CAIXAS_REF.map((r) => {
                const ativo = qtNum === r.ms;
                return (
                  <button key={r.caixas} type="button"
                    onClick={() => { setQt(String(r.ms)); setResultado(null); }}
                    className={`flex flex-col items-center py-2 transition-colors ${
                      ativo ? "bg-[#3db8d4]/10 dark:bg-[#3db8d4]/15" : "hover:bg-[#f5f8fb] dark:hover:bg-white/4"
                    }`}>
                    <span className={`text-xs font-bold ${ativo ? "text-[#3db8d4]" : "text-[#0f2d4a] dark:text-[#e8edf5]"}`}>
                      {r.ms} ms
                    </span>
                    <span className={`text-[10px] ${ativo ? "text-[#3db8d4]" : "text-[#0f2d4a] dark:text-[#a3b8c9]"}`}>
                      {r.caixas}□
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* FC */}
        <div>
          <label className="block text-xs font-semibold text-[#0f2d4a] dark:text-[#8aacbc] mb-1.5">
            Frequência Cardíaca (bpm)
          </label>
          <input type="text" inputMode="decimal" value={fc}
            onChange={(e) => { if (/[^0-9.,]/.test(e.target.value)) return; setFc(e.target.value); setResultado(null); }}
            placeholder="Ex: 75"
            className="w-full px-3 py-2.5 rounded-xl border border-[#d9e3ec] dark:border-white/12 bg-[#f5f8fb] dark:bg-[#1e3654] text-sm text-[#0f2d4a] dark:text-[#e8edf5] placeholder-zinc-400 dark:placeholder-[#3a5a70] focus:outline-none focus:border-[#3db8d4]"
          />
        </div>

        {erro && <p className="text-xs text-red-500">{erro}</p>}

        <button onClick={calcular}
          className="w-full py-3 rounded-xl bg-[#3db8d4] hover:bg-[#2da8c4] text-white font-bold text-sm transition-colors">
          Calcular QTc
        </button>

        <NoPainel>
        {resultado && cor && (
          <div className="rounded-xl border border-[#e6edf3] dark:border-white/12 bg-[#f5f8fb] dark:bg-[#132842] p-4 space-y-3">
            <div className="flex items-end gap-2">
              <p className="text-4xl font-extrabold text-[#0f2d4a] dark:text-[#e8edf5] leading-none">
                {Math.round(resultado.qtc)}
              </p>
              <p className="text-sm text-[#0f2d4a] dark:text-[#a3b8c9] mb-0.5">ms</p>
            </div>
            <div className="h-2 w-full bg-zinc-200 dark:bg-[#1e3654] rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-500 ${cor.bar}`} style={{ width: `${barWidth}%` }} />
            </div>
            <div>
              <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${cor.badge}`}>
                {resultado.label}
              </span>
              <p className="text-[11px] text-[#0f2d4a] dark:text-[#bccbd8] mt-2 leading-relaxed">{resultado.descricao}</p>
            </div>
            <p className="text-[10px] text-[#0f2d4a] dark:text-[#3a5a70]">
              RR = {resultado.rr.toFixed(3)} s &nbsp;·&nbsp; QTc = {Math.round(resultado.qtc)} ms
            </p>
          </div>
        )}
        </NoPainel>

        {/* Tabela de referência */}
        <div className="rounded-xl border border-[#e6edf3] dark:border-white/12 overflow-hidden">
          <p className="text-[11px] font-bold text-[#0f2d4a] dark:text-[#a3b8c9] uppercase tracking-widest px-4 py-2.5 border-b border-[#e6edf3] dark:border-white/12 bg-[#f5f8fb] dark:bg-[#132842]">
            Valores de referência
          </p>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#f5f8fb] dark:bg-[#132842] border-b border-[#e6edf3] dark:border-white/12">
                <th className="text-left px-4 py-2 font-semibold text-[#0f2d4a] dark:text-[#8aacbc]">Categoria</th>
                <th className="text-left px-4 py-2 font-semibold text-[#0f2d4a] dark:text-[#8aacbc]">Homem</th>
                <th className="text-left px-4 py-2 font-semibold text-[#0f2d4a] dark:text-[#8aacbc]">Mulher</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: "Normal",     homem: "< 460",    mulher: "< 470",    cor: "verde",    cat: "normal"    },
                { label: "Limítrofe",  homem: "460–469",  mulher: "470–479",  cor: "amarelo",  cat: "limítrofe" },
                { label: "Prolongado", homem: "≥ 470",    mulher: "≥ 480",    cor: "laranja",  cat: "prolongado"},
                { label: "Alto risco", homem: "> 500",    mulher: "> 500",    cor: "vermelho", cat: "critico"   },
              ].map((linha, i) => {
                const ativo = resultado?.categoria === linha.cat;
                return (
                  <tr key={i} className={`border-b border-[#e6edf3] dark:border-white/12 last:border-0 transition-colors ${
                    ativo ? COR_MAP[linha.cor as keyof typeof COR_MAP].badge : "hover:bg-[#f5f8fb] dark:hover:bg-white/4"
                  }`}>
                    <td className={`px-4 py-2 ${ativo ? "font-bold" : "font-medium text-[#0f2d4a] dark:text-[#c4d4df]"}`}>
                      {linha.label}{ativo && <span className="ml-1.5 text-[10px]">◀</span>}
                    </td>
                    <td className="px-4 py-2 font-mono text-[#0f2d4a] dark:text-[#9ec4de]">{linha.homem}</td>
                    <td className="px-4 py-2 font-mono text-[#0f2d4a] dark:text-[#9ec4de]">{linha.mulher}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
