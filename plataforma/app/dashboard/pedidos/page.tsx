export const dynamic = "force-dynamic";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { CursosHero } from "@/app/components/plataforma/ui";
import { RefundButton } from "./RefundButton";

export const metadata = { title: "Meus Pedidos · Rotina Clínica" };

const REFUND_WINDOW_DAYS = 7;

function formatCents(cents: number, currency: string) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currency || "BRL",
  }).format(cents / 100);
}

const statusLabel: Record<string, { label: string; cls: string }> = {
  PAID:     { label: "Pago",       cls: "bg-green-100 text-green-700" },
  PENDING:  { label: "Pendente",   cls: "bg-amber-100 text-amber-700" },
  FAILED:   { label: "Recusado",   cls: "bg-red-100 text-red-600" },
  EXPIRED:  { label: "Expirado",   cls: "bg-zinc-100 text-zinc-500" },
  REFUNDED: { label: "Reembolsado",cls: "bg-blue-100 text-blue-600" },
};

export default async function PedidosPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await db.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  if (user?.role === "ADMIN" || user?.role === "TESTER") redirect("/dashboard");

  const orders = await db.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: { select: { title: true, slug: true, type: true } } } } },
  });

  // Renovação = assinatura paga depois de outra assinatura já paga (mesma regra de /api/refund)
  const isSubscription = (o: (typeof orders)[number]) => o.items.some((i) => i.product.type === "SUBSCRIPTION");
  const isRenewal = (o: (typeof orders)[number]) =>
    isSubscription(o) &&
    !!o.paidAt &&
    orders.some(
      (p) =>
        p.id !== o.id &&
        (p.status === "PAID" || p.status === "REFUNDED") &&
        !!p.paidAt &&
        p.paidAt < o.paidAt! &&
        isSubscription(p)
    );

  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard", rotulo: "Início" }}
        eyebrow="Sua conta"
        titulo="Meus"
        destaque="pedidos."
        texto="Compras realizadas na plataforma. Reembolso disponível em até 7 dias após a compra (renovações da assinatura não incluídas)."
      />

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        {orders.length === 0 ? (
          <div className="text-center py-20 text-[#0f2d4a] dark:text-[#9fb5c7]">
            <p className="text-lg font-medium mb-2">Nenhum pedido ainda</p>
            <p className="text-sm">Suas compras aparecerão aqui.</p>
          </div>
        ) : (
          <div className="max-w-6xl grid gap-4 xl:grid-cols-2 xl:items-start">
            {orders.map((order) => {
              const st = statusLabel[order.status] ?? { label: order.status, cls: "bg-zinc-100 text-zinc-500" };
              const daysLeft = order.paidAt
                ? Math.max(0, REFUND_WINDOW_DAYS - Math.floor((Date.now() - order.paidAt.getTime()) / (1000 * 60 * 60 * 24)))
                : 0;
              const renewal = isRenewal(order);
              const canRefund = order.status === "PAID" && daysLeft > 0 && !renewal;

              return (
                <div
                  key={order.id}
                  className="bg-white dark:bg-[#0b2238] rounded-[22px] ring-1 ring-[#0f2d4a]/10 dark:ring-white/10 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                      {order.items.map((item) => (
                        <p key={item.id} className="font-semibold text-[#0f2d4a] dark:text-[#e8edf5] text-sm leading-snug">
                          {item.product.title}
                        </p>
                      ))}
                      <p className="text-xs text-[#0f2d4a] dark:text-[#9fb5c7]">
                        {new Date(order.createdAt).toLocaleDateString("pt-BR", {
                          day: "2-digit", month: "long", year: "numeric",
                        })}
                        {" · "}
                        {order.provider === "STRIPE" ? "Stripe" : order.provider === "ASAAS" ? "Asaas" : "Mercado Pago"}
                        {renewal && " · Renovação"}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="font-bold text-[#0f2d4a] dark:text-[#e8edf5] text-sm">
                        {formatCents(order.totalCents, order.currency)}
                      </p>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${st.cls}`}>
                        {st.label}
                      </span>
                    </div>
                  </div>

                  {canRefund && (
                    <div className="border-t border-[#e6edf3] dark:border-white/10 pt-3">
                      <RefundButton orderId={order.id} daysLeft={daysLeft} />
                    </div>
                  )}

                  {order.status === "PAID" && renewal && daysLeft > 0 && (
                    <div className="border-t border-[#e6edf3] dark:border-white/10 pt-3">
                      <p className="text-xs text-zinc-400 dark:text-[#9fb5c7]">
                        Renovação automática. Para dúvidas sobre esta cobrança, fale com o suporte:{" "}
                        <a href="mailto:contato@rotinaclinica.com" className="font-semibold text-[#1a6aad] dark:text-[#3db8d4] hover:underline">
                          contato@rotinaclinica.com
                        </a>
                      </p>
                    </div>
                  )}

                  {order.status === "PAID" && !canRefund && !(renewal && daysLeft > 0) && (
                    <div className="border-t border-[#e6edf3] dark:border-white/10 pt-3">
                      <p className="text-xs text-zinc-400 dark:text-[#9fb5c7]">Prazo de reembolso encerrado.</p>
                    </div>
                  )}

                  {order.status === "REFUNDED" && (
                    <div className="border-t border-[#e6edf3] dark:border-white/10 pt-3">
                      <p className="text-xs text-blue-500">Reembolso processado. O acesso foi removido.</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
