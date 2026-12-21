export const dynamic = "force-dynamic";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { hasAccess } from "@/lib/entitlements";
import { formatPrice } from "@/lib/format";
import { Logo } from "@/app/components/Navbar";
import EbookCheckoutClient from "@/app/checkout/ebook/[slug]/EbookCheckoutClient";
import QuickSignup from "@/app/checkout/QuickSignup";
import PixelViewContent from "@/app/components/PixelViewContent";
import OfferVisitTracker from "@/app/_components/OfferVisitTracker";
import { hotmartLink } from "@/lib/hotmart";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await db.product.findUnique({ where: { slug, type: "COURSE", active: true }, select: { title: true } });
  return { title: product ? `${product.title} · Comprar` : "Curso não encontrado" };
}

export default async function CursoCheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const product = await db.product.findUnique({
    where: { slug, type: "COURSE", active: true },
    select: { id: true, title: true, description: true, priceCents: true, currency: true, coverImage: true },
  });

  if (!product) notFound();

  // Visitante sem conta não vai mais para o login (na Hotmart ele comprava sem isso):
  // cria a conta aqui mesmo e a página recarrega com o pagamento.
  const session = await auth();
  const userId = session?.user?.id ?? null;

  const [userProfile, alreadyOwns] = await Promise.all([
    userId ? db.user.findUnique({ where: { id: userId }, select: { cpf: true, phone: true } }) : null,
    userId ? hasAccess(userId, product.id) : false,
  ]);

  if (alreadyOwns) redirect("/dashboard/cursos/destravando");

  const maxInstallments = product.priceCents >= 20000 ? 12 : product.priceCents >= 9000 ? 6 : product.priceCents >= 4000 ? 3 : 1;

  const hotmart = hotmartLink(slug);

  return (
    <div className="min-h-screen bg-[#f0f4f8] dark:bg-[#0c1117]">
      <PixelViewContent name={product.title} productId={product.id} valueCents={product.priceCents} />
      <OfferVisitTracker slug={slug} step="checkout" />
      {/* Header */}
      <header className="bg-[#0f2d4a] py-4 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/"><Logo variant="light" /></Link>
          <Link href="/produtos" className="text-sm text-[#9ec4de] hover:text-white transition-colors">
            ← Voltar aos produtos
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-start">

          {/* Coluna esquerda — produto */}
          <div className="space-y-6">
            {product.coverImage && (
              <div className="bg-white dark:bg-[#131c2e] rounded-2xl border border-zinc-200 dark:border-white/8 p-6 flex items-center justify-center">
                <img src={product.coverImage} alt={product.title} className="max-h-40 md:max-h-72 w-auto object-contain" />
              </div>
            )}

            <div>
              <span className="inline-block bg-[#0f2d4a] text-white text-xs font-bold px-3 py-1 rounded-full mb-3">Curso Online</span>
              <h1 className="text-2xl md:text-3xl font-extrabold text-[#0f2d4a] dark:text-white">{product.title}</h1>
              <p className="text-[#334e68] dark:text-[#8fa8bd] mt-2 leading-relaxed">{product.description}</p>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#0f2d4a] dark:text-white">{formatPrice(product.priceCents, product.currency)}</span>
              {maxInstallments > 1 && (
                <span className="text-sm text-[#6a8fa5]">
                  ou {maxInstallments}x de {formatPrice(Math.ceil(product.priceCents / maxInstallments), product.currency)}
                </span>
              )}
            </div>

          </div>

          {/* No celular, o pagamento vem antes dos detalhes */}
          <div className="space-y-6 order-last md:order-none md:col-start-1">
            {/* Cross-sell assinatura */}
            <div className="bg-gradient-to-br from-[#0f2d4a] to-[#1a4a6e] rounded-2xl p-5 text-white">
              <div className="flex items-center gap-2 mb-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#32bcad" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
                <span className="text-sm font-bold text-[#32bcad] uppercase tracking-wider">Dica</span>
              </div>
              <p className="text-sm font-bold mb-1">Assine e tenha acesso a tudo!</p>
              <p className="text-xs text-white/80 leading-relaxed mb-3">
                Com a assinatura do Rotina Clínica, você tem acesso a este curso e todos os outros conteúdos,
                incluindo ebooks, prescrições, calculadoras, casos clínicos e muito mais
                — por apenas <strong className="text-[#32bcad]">R$ 33,33/mês</strong> no plano anual.
              </p>
              <Link
                href="/assinatura"
                className="inline-flex items-center gap-2 bg-[#32bcad] hover:bg-[#28a89a] text-[#0f2d4a] font-bold text-sm px-5 py-2.5 rounded-xl transition-colors"
              >
                Ver planos de assinatura →
              </Link>
            </div>

            {/* O que inclui */}
            <div className="bg-white dark:bg-[#131c2e] rounded-2xl border border-zinc-200 dark:border-white/8 p-5">
              <h3 className="text-sm font-bold text-[#0f2d4a] dark:text-white mb-3">O que você recebe:</h3>
              <ul className="space-y-2">
                {[
                  "Acesso vitalício a todas as videoaulas",
                  "Material complementar para download",
                  "Abordagem prática das 10 queixas mais prevalentes",
                  "Nota fiscal automática",
                  "Garantia de 7 dias",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-[#334e68] dark:text-[#8fa8bd]">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#32bcad" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Coluna direita — pagamento */}
          <div className="md:sticky md:top-8 md:col-start-2 md:row-start-1 md:row-span-2">
            {/* O cadastro rápido só tem versão clara */}
            <div data-theme={userId ? undefined : "light"} className="bg-white dark:bg-[#131c2e] rounded-2xl border border-zinc-200 dark:border-white/8 shadow-sm overflow-hidden">
              <div className="bg-[#0f2d4a] px-6 py-4">
                <p className="text-white text-sm font-bold">Finalizar compra</p>
                <p className="text-[#9ec4de] text-xs mt-0.5">
                  {userId ? `Logado como ${session?.user?.email}` : "Acesso liberado assim que o pagamento é confirmado"}
                </p>
              </div>
              <div className="px-6 py-6">
                {userId ? (
                  <EbookCheckoutClient
                    productId={product.id}
                    priceCents={product.priceCents}
                    currency={product.currency}
                    maxInstallments={maxInstallments}
                    userCpf={userProfile?.cpf}
                    userPhone={userProfile?.phone}
                  />
                ) : (
                  <QuickSignup destino={`/checkout/curso/${slug}`} />
                )}
              </div>
            </div>

            {/* Selos de confiança */}
            <div className="flex items-center justify-center gap-4 mt-4 px-2">
              <span className="flex items-center gap-1.5 text-[11px] text-[#6a8fa5] font-medium">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0f2d4a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
                Pagamento seguro
              </span>
              <span className="text-zinc-300 dark:text-zinc-600">|</span>
              <span className="flex items-center gap-1.5 text-[11px] text-[#6a8fa5] font-medium">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#32bcad" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><circle cx="12" cy="12" r="10"/></svg>
                Acesso imediato
              </span>
              <span className="text-zinc-300 dark:text-zinc-600">|</span>
              <span className="flex items-center gap-1.5 text-[11px] text-[#6a8fa5] font-medium">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#32bcad" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
                7 dias de garantia
              </span>
            </div>

            {hotmart && (
              <p className="text-center text-xs text-[#6a8fa5] mt-5">
                Prefere pagar por outra plataforma?{" "}
                <a href={hotmart} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Comprar pela Hotmart</a>
              </p>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#0f2d4a] text-white mt-12">
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo variant="light" />
          <p className="text-xs text-[#5a8caa]">
            © {new Date().getFullYear()} Rotina Clínica — Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
