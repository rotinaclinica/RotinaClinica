"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { calculadorasLista } from "@/lib/calculadoras-lista";
import { salvarRecente } from "@/lib/recentes";

/**
 * Componente cliente que dispara /api/track a cada mudança de rota.
 * Deve ser incluído uma vez no layout do dashboard.
 * Falha silenciosa — nunca interrompe a navegação do usuário.
 */
export default function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    // Calculadora aberta entra em "Continuar de onde parou"
    const slug = pathname.match(/^\/dashboard\/calculadoras\/([^/]+)$/)?.[1];
    const calc = slug ? calculadorasLista.find((c) => c.slug === slug) : undefined;
    if (calc) salvarRecente({ tipo: "calculadora", id: calc.slug, titulo: calc.nome, href: pathname });
    // fire-and-forget
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
