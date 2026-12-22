import type { Metadata } from "next";

// Checkout (assinatura, curso e ebook) não deve aparecer na busca:
// o Google via variações de ?plano= como páginas duplicadas.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
