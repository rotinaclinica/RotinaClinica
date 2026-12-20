import type { Metadata } from "next";
import { canonical } from "@/lib/seo";

// Página é client component: metadados ficam aqui. A canônica sem query string evita
// que variações como ?callbackUrl=... sejam vistas pelo Google como páginas duplicadas.
export const metadata: Metadata = {
  title: "Criar conta",
  alternates: { canonical: canonical("/registro") },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
