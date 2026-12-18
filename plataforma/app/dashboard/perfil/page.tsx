export const dynamic = "force-dynamic";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import ChangePasswordForm from "./ChangePasswordForm";
import DeleteAccountSection from "./DeleteAccountSection";
import RankingToggle from "./RankingToggle";
import CancelarTeste from "../_components/CancelarTeste";
import { cobrancaDoTeste, formatarDataCobranca } from "@/lib/teste-cartao";
import { pausaAtiva, formatarData } from "@/lib/retencao";
import ThemeToggle from "@/app/components/ThemeToggle";

export const metadata = { title: "Meu Perfil · Rotina Clínica" };

const roleLabel: Record<string, string> = {
  ADMIN: "Administrador",
  TESTER: "Conta de testes",
};

const planLabel: Record<string, string> = {
  MONTHLY: "Plano Mensal",
  ANNUAL: "Plano Anual",
};

const statusLabel: Record<string, { text: string; color: string }> = {
  ACTIVE: { text: "Ativa", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  CANCELLED: { text: "Cancelada", color: "bg-zinc-100 text-zinc-500 border-[#d9e3ec]" },
  EXPIRED: { text: "Expirada", color: "bg-red-50 text-red-600 border-red-200" },
  PAST_DUE: { text: "Pagamento pendente", color: "bg-amber-50 text-amber-700 border-amber-200" },
};

export default async function PerfilPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: { subscription: true },
  });

  if (!user) redirect("/login");

  const initials = (user.name ?? user.email)
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  const isAdmin = user.role === "ADMIN";
  const isTester = user.role === "TESTER";
  const sub = user.subscription;
  const cobrancaTeste = !sub ? await cobrancaDoTeste(user.id) : null;
  const pausadaAte = sub?.asaasSubscriptionId ? await pausaAtiva(user.id) : null;

  return (
    <div className="flex-1 flex flex-col">
      <header className="relative rc-dark-glow text-white px-6 sm:px-8 py-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3db8d4] hover:text-white mb-4 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
              Início
            </Link>
            <h1 className="text-xl sm:text-2xl sm:text-3xl font-extrabold text-white">Meu <span className="text-[#3db8d4]">perfil</span></h1>
            <p className="text-[#b8d8ee] text-sm mt-0.5">Suas informações e configurações de conta.</p>
          </div>
          <ThemeToggle variant="switch" className="mt-1 flex-shrink-0" />
        </div>
      </header>

      <main className="flex-1 p-6 sm:p-8 space-y-6 max-w-2xl">

        {/* Dados do usuário */}
        <section className="bg-white dark:bg-[#172741] border border-[#d9e3ec] dark:border-white/12 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-[#0f2d4a] dark:text-[#9fb5c7] uppercase tracking-wider mb-5">Dados da conta</h2>

          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-[#3db8d4] flex items-center justify-center text-[#0f2d4a] font-extrabold text-lg flex-shrink-0">
              {initials}
            </div>
            <div>
              <p className="font-extrabold text-[#0f2d4a] dark:text-[#e8edf5] text-base">{user.name ?? "—"}</p>
              <p className="text-[#0f2d4a] dark:text-[#bccbd8] text-sm">{user.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#f5f8fb] dark:bg-white/5 rounded-xl px-4 py-3">
              <p className="text-xs text-[#0f2d4a] dark:text-[#9fb5c7] font-medium mb-0.5">Nome</p>
              <p className="text-sm font-semibold text-zinc-800 dark:text-[#e8edf5]">{user.name ?? "—"}</p>
            </div>
            <div className="bg-[#f5f8fb] dark:bg-white/5 rounded-xl px-4 py-3">
              <p className="text-xs text-[#0f2d4a] dark:text-[#9fb5c7] font-medium mb-0.5">E-mail</p>
              <p className="text-sm font-semibold text-zinc-800 dark:text-[#e8edf5] truncate">{user.email}</p>
            </div>
            <div className="bg-[#f5f8fb] dark:bg-white/5 rounded-xl px-4 py-3">
              <p className="text-xs text-[#0f2d4a] dark:text-[#9fb5c7] font-medium mb-0.5">Tipo de conta</p>
              <p className="text-sm font-semibold text-zinc-800 dark:text-[#e8edf5]">
                {roleLabel[user.role] ?? (sub?.status === "ACTIVE" ? "Assinante" : "Não assinante")}
              </p>
            </div>
            <div className="bg-[#f5f8fb] dark:bg-white/5 rounded-xl px-4 py-3">
              <p className="text-xs text-[#0f2d4a] dark:text-[#9fb5c7] font-medium mb-0.5">Membro desde</p>
              <p className="text-sm font-semibold text-zinc-800 dark:text-[#e8edf5]">
                {user.createdAt.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
              </p>
            </div>
          </div>
        </section>

        {/* Plano / assinatura */}
        <section className="bg-white dark:bg-[#172741] border border-[#d9e3ec] dark:border-white/12 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-[#0f2d4a] dark:text-[#9fb5c7] uppercase tracking-wider mb-5">Assinatura</h2>

          {isAdmin && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-[#0f2d4a]">
              <span className="w-2 h-2 rounded-full bg-[#3db8d4]" />
              <p className="text-[#3db8d4] font-bold text-sm">Acesso de administrador — todos os conteúdos liberados.</p>
            </div>
          )}

          {isTester && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <p className="text-amber-700 dark:text-amber-400 font-bold text-sm">Conta de testes — acesso completo sem cobrança.</p>
            </div>
          )}

          {!isAdmin && !isTester && !sub && (
            <div className="flex flex-col gap-4 p-4 rounded-xl bg-[#f5f8fb] dark:bg-white/5 border border-[#d9e3ec] dark:border-white/12">
              {cobrancaTeste ? (
                <CancelarTeste data={formatarDataCobranca(cobrancaTeste.data)} valor={(cobrancaTeste.valorCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} />
              ) : (
                <p className="text-[#0f2d4a] dark:text-[#bccbd8] text-sm">Você não possui uma assinatura ativa.</p>
              )}
              <a
                href="/assinatura"
                className="self-start bg-[#1a6aad] hover:bg-[#0f2d4a] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
              >
                Ver planos
              </a>
            </div>
          )}

          {!isAdmin && !isTester && sub && (() => {
            const s = statusLabel[sub.status] ?? { text: sub.status, color: "bg-zinc-100 text-zinc-500 border-[#d9e3ec]" };
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-[#f5f8fb] dark:bg-white/5 rounded-xl px-4 py-3">
                    <p className="text-xs text-[#0f2d4a] dark:text-[#9fb5c7] font-medium mb-0.5">Plano</p>
                    <p className="text-sm font-bold text-zinc-800 dark:text-[#e8edf5]">{planLabel[sub.plan] ?? sub.plan}</p>
                  </div>
                  <div className="bg-[#f5f8fb] dark:bg-white/5 rounded-xl px-4 py-3">
                    <p className="text-xs text-[#0f2d4a] dark:text-[#9fb5c7] font-medium mb-0.5">Status</p>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${s.color}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {s.text}
                    </span>
                  </div>
                  <div className="bg-[#f5f8fb] dark:bg-white/5 rounded-xl px-4 py-3">
                    <p className="text-xs text-[#0f2d4a] dark:text-[#9fb5c7] font-medium mb-0.5">Início do período</p>
                    <p className="text-sm font-semibold text-zinc-800 dark:text-[#e8edf5]">
                      {sub.currentPeriodStart.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
                    </p>
                  </div>
                  <div className="bg-[#f5f8fb] dark:bg-white/5 rounded-xl px-4 py-3">
                    <p className="text-xs text-[#0f2d4a] dark:text-[#9fb5c7] font-medium mb-0.5">Acesso até</p>
                    <p className="text-sm font-semibold text-zinc-800 dark:text-[#e8edf5]">
                      {sub.currentPeriodEnd.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
                    </p>
                    <p className="text-xs text-zinc-400 dark:text-[#a3b8c9] mt-0.5">
                      {(() => {
                        const dias = Math.ceil((sub.currentPeriodEnd.getTime() - Date.now()) / 86400000);
                        if (dias <= 0) return "acesso encerrado";
                        return `faltam ${dias} dia${dias !== 1 ? "s" : ""}`;
                      })()}
                    </p>
                  </div>
                </div>

                {pausadaAte && sub.status !== "ACTIVE" && (
                  <p className="text-sm text-amber-700 dark:text-amber-400">⏸ Assinatura pausada. Ela volta em {formatarData(pausadaAte)}, com a cobrança da mensalidade, e seu acesso é liberado de novo na hora. <Link href="/dashboard/perfil/cancelar" className="underline">Cancelar</Link></p>
                )}
                {sub.status === "ACTIVE" && sub.currentPeriodEnd.getTime() > Date.now() && !user.isCourtesy && (
                  sub.asaasSubscriptionId ? (
                    <div className="space-y-2">
                      {pausadaAte ? (
                        <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                          ⏸ Assinatura pausada: nada é cobrado no próximo mês e ela volta em {formatarData(pausadaAte)}.
                        </p>
                      ) : (
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          ✓ Renovação automática no cartão ativa
                        </p>
                      )}
                      {sub.plan === "MONTHLY" && (
                        <p className="text-xs text-[#334e68] dark:text-[#bccbd8]">
                          💡 No anual você paga R$ 33,33/mês e ganha R$ 541 em bônus. Ele começa quando o mês atual terminar.{" "}
                          <Link href="/checkout?plano=anual&utm_source=plataforma&utm_medium=perfil&utm_campaign=retencao" className="font-bold text-[#1a6aad] dark:text-[#3db8d4] underline underline-offset-2">Trocar para o anual</Link>
                        </p>
                      )}
                      {sub.plan === "MONTHLY" && (
                        <Link href="/dashboard/perfil/cancelar" className="inline-block text-xs font-semibold text-zinc-500 dark:text-[#9fb5c7] underline underline-offset-2 hover:text-[#0f2d4a] dark:hover:text-white">
                          Cancelar assinatura
                        </Link>
                      )}
                    </div>
                  ) : sub.cancelledAt ? (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-[#f5f8fb] dark:bg-white/5 border border-[#d9e3ec] dark:border-white/12">
                      <p className="flex-1 text-sm text-[#0f2d4a] dark:text-[#e8edf5] leading-snug">
                        <strong>Renovação cancelada.</strong> Nada mais será cobrado e seu acesso continua até {formatarData(sub.currentPeriodEnd)}.
                      </p>
                      <Link href={`/checkout?plano=${sub.plan === "ANNUAL" ? "anual" : "mensal"}`} className="shrink-0 self-start sm:self-auto bg-[#1a6aad] hover:bg-[#0f2d4a] text-white px-4 py-2 rounded-xl text-sm font-bold transition-all">
                        Voltar a assinar
                      </Link>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-[#e8f4fc] dark:bg-[#1e3654] border border-[#3db8d4]/30">
                      <p className="flex-1 text-sm text-[#0f2d4a] dark:text-[#e8edf5] leading-snug">
                        <strong>Renovação manual (Pix/transferência).</strong> Ative a renovação automática no cartão quando quiser: o novo período começa ao fim do atual, sem perder nenhum dia.
                      </p>
                      <Link
                        href={`/checkout?plano=${sub.plan === "ANNUAL" ? "anual" : "mensal"}`}
                        className="shrink-0 self-start sm:self-auto bg-[#1a6aad] hover:bg-[#0f2d4a] text-white px-4 py-2 rounded-xl text-sm font-bold transition-all"
                      >
                        Ativar no cartão
                      </Link>
                    </div>
                  )
                )}
              </div>
            );
          })()}
        </section>

        {/* Ranking do Desafio Diário — só assinantes (contas da equipe não entram) */}
        {!isAdmin && !isTester && (
          <section id="ranking" className="scroll-mt-6 bg-white dark:bg-[#172741] border border-[#d9e3ec] dark:border-white/12 rounded-2xl p-6">
            <h2 className="text-sm font-bold text-[#0f2d4a] dark:text-[#9fb5c7] uppercase tracking-wider mb-5">Ranking</h2>
            <RankingToggle participa={!user.rankingOptOut} />
          </section>
        )}

        {/* Alterar senha */}
        <section className="bg-white dark:bg-[#172741] border border-[#d9e3ec] dark:border-white/12 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-[#0f2d4a] dark:text-[#9fb5c7] uppercase tracking-wider mb-5">Alterar senha</h2>
          <ChangePasswordForm />
        </section>

        {/* Apagar conta (LGPD) — visível para qualquer usuário exceto admins */}
        {!isAdmin && <DeleteAccountSection email={user.email} />}

        {/* Sair — visível apenas no mobile onde a sidebar fica oculta */}
        <section className="lg:hidden bg-white dark:bg-[#172741] border border-[#d9e3ec] dark:border-white/12 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-[#0f2d4a] dark:text-[#9fb5c7] uppercase tracking-wider mb-4">Sessão</h2>
          <Link
            href="/api/auth/signout"
            className="flex items-center gap-3 text-red-600 font-semibold text-sm hover:text-red-700 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sair da conta
          </Link>
        </section>

      </main>
    </div>
  );
}
