"use client";

import { useState } from "react";

export default function DownloadButton({ ebookId, filename, url, compacto }: { ebookId: string; filename: string; url?: string; compacto?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDownload() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(url ?? `/api/ebook/${ebookId}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Erro ao gerar o arquivo.");
        return;
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={compacto ? "flex flex-col items-end gap-1" : "mt-auto flex flex-col gap-2"}>
      <button
        onClick={handleDownload}
        disabled={loading}
        className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#3db8d4] text-[#06131f] font-extrabold shadow-[0_14px_30px_-14px_rgba(61,184,212,.8)] hover:bg-[#5fcbe3] disabled:opacity-60 disabled:cursor-not-allowed transition-colors ${compacto ? "h-10 px-4 text-[13px]" : "px-5 py-2.5 text-sm"}`}
      >
        {loading ? (
          <>
            <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
            </svg>
            {compacto ? <span className="hidden sm:inline">Gerando…</span> : "Gerando PDF..."}
          </>
        ) : (
          <>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            {compacto ? <span className="hidden sm:inline">Baixar</span> : "Baixar PDF"}
          </>
        )}
      </button>
      {error && <p className={`text-xs text-red-500 dark:text-red-400 ${compacto ? "text-right" : "text-center"}`}>{error}</p>}
    </div>
  );
}
