export const dynamic = "force-dynamic";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { hasAccess } from "@/lib/entitlements";
import { formatPrice } from "@/lib/format";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import CheckoutButtons from "./checkout-buttons";
import Navbar from "@/app/components/Navbar";
import { PageHero, SiteFooter, DISPLAY, JAKARTA } from "@/app/_components/site/ui";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await db.product.findUnique({ where: { slug, active: true } });
  return { title: product?.title ?? "Produto" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();

  const product = await db.product.findUnique({
    where: { slug, active: true },
    include: { modules: { include: { lessons: true }, orderBy: { position: "asc" } } },
  });

  if (!product) notFound();

  const [alreadyOwned, userProfile] = await Promise.all([
    session?.user?.id ? hasAccess(session.user.id, product.id) : Promise.resolve(false),
    session?.user?.id
      ? db.user.findUnique({ where: { id: session.user.id }, select: { cpf: true, phone: true } })
      : Promise.resolve(null),
  ]);

  return (
    <main data-theme="light" className="min-h-screen bg-[#eef6fb] overflow-x-hidden">
      <Navbar />

      <PageHero
        compact
        align="left"
        pill={product.type === "COURSE" ? "Curso Online" : "Produto Digital"}
        title={product.title}
      />

      <div className="max-w-6xl mx-auto py-12 sm:py-16 px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          <div className="md:col-span-2">
            <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-[0_20px_50px_-30px_rgba(15,45,74,0.45)]">
              <p className="text-[#334e68] leading-relaxed whitespace-pre-wrap">{product.description}</p>
            </div>

            {product.type === "COURSE" && product.modules.length > 0 && (
              <div className="mt-10">
                <h2 className={`${DISPLAY} text-3xl sm:text-4xl text-[#0f2d4a] mb-6`}>Conteúdo <span className="text-[#3db8d4]">do curso</span></h2>
                <div className="space-y-3">
                  {product.modules.map((mod) => (
                    <div key={mod.id} className="bg-white rounded-[1.5rem] p-5">
                      <h3 className="font-extrabold text-[#0f2d4a] mb-3">{mod.title}</h3>
                      <ul className="space-y-1.5">
                        {mod.lessons.map((lesson) => (
                          <li key={lesson.id} className="flex items-center gap-2 text-sm text-[#334e68]">
                            <span>{lesson.freePreview ? "▶️" : "🔒"}</span>
                            {lesson.title}
                            {lesson.freePreview && <span className="text-xs text-[#1a6aad] font-bold">(prévia)</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="md:col-span-1">
            <div className="bg-white rounded-[2rem] p-6 sticky top-20 shadow-[0_30px_60px_-30px_rgba(15,45,74,0.5)] ring-2 ring-[#3db8d4]/50">
              {product.coverImage && (
                <img src={product.coverImage} alt={product.title} className="w-full h-40 object-cover rounded-[1.25rem] mb-5" />
              )}
              <p className={`${JAKARTA} text-4xl font-extrabold text-[#0f2d4a] mb-6`}>{formatPrice(product.priceCents, product.currency)}</p>

              {alreadyOwned ? (
                <Link
                  href={product.type === "COURSE" ? `/curso/${product.slug}` : `/api/downloads/${product.id}`}
                  className="block text-center w-full bg-[#3db8d4] text-[#0f2d4a] py-3.5 rounded-full font-extrabold hover:bg-[#5cc8e8] transition-colors"
                >
                  {product.type === "COURSE" ? "Acessar curso" : "Baixar arquivo"}
                </Link>
              ) : (
                <CheckoutButtons
                  productId={product.id}
                  isLoggedIn={!!session}
                  userCpf={userProfile?.cpf}
                  userPhone={userProfile?.phone}
                />
              )}

              <p className="text-xs text-zinc-500 text-center mt-3">Compra segura</p>
            </div>
          </div>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}
