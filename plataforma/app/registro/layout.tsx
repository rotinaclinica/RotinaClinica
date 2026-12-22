import type { Metadata } from "next";
import { canonical } from "@/lib/seo";

// Página é client component: metadados ficam aqui. A canônica sem query string evita
// que variações como ?callbackUrl=... sejam vistas pelo Google como páginas duplicadas.
export const metadata: Metadata = {
  robots: { index: false, follow: true }, // tela de acesso: não deve aparecer na busca
  title: "Criar conta",
  alternates: { canonical: canonical("/registro") },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
