export const dynamic = "force-dynamic";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { canAccessPaidContent } from "@/lib/subscription";
import { getDailyQuestions, getTodayDateStr, getQuizDateUTC } from "@/lib/quiz-questions";
import { QuizClient } from "./QuizClient";
import RankingQuiz from "./RankingQuiz";
import { calcStreakAndFreezes, getQuizRankings, MAX_FREEZES, FREEZE_EARN_INTERVAL } from "@/lib/quiz-ranking";
import { CursosHero, Numero } from "@/app/components/plataforma/ui";

export const metadata = { title: "Quiz Diário · Rotina Clínica" };

export default async function QuizPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, rankingOptOut: true },
  });
  const isAdmin = user?.role === "ADMIN";
  const isTester = user?.role === "TESTER";
  if (!isAdmin && !isTester && !(await canAccessPaidContent(session.user.id))) {
    redirect("/assinatura?motivo=acesso");
  }

  const todayStr = getTodayDateStr();
  const quizDate = getQuizDateUTC(todayStr);

  const [todayAttempt, allAttempts, totalAttempts, rankings] = await Promise.all([
    db.quizAttempt.findUnique({
      where: { userId_quizDate: { userId: session.user.id, quizDate } },
    }),
    db.quizAttempt.findMany({
      where: { userId: session.user.id },
      select: { quizDate: true, score: true },
      orderBy: { quizDate: "desc" },
      take: 90,
    }),
    db.quizAttempt.count({ where: { userId: session.user.id } }),
    getQuizRankings(session.user.id),
  ]);

  const { streak, freezes } = calcStreakAndFreezes(allAttempts);
  const totalCorrect = allAttempts.reduce((s, a) => s + a.score, 0);
  const avgScore = totalAttempts > 0 ? Math.round((totalCorrect / (totalAttempts * 5)) * 100) : 0;

  const questions = getDailyQuestions(todayStr);
  const nomeMes = new Date(`${todayStr}T12:00:00`).toLocaleDateString("pt-BR", { month: "long" });
  const nomeMesCap = nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1);

  const todayResult = todayAttempt
    ? {
        score: todayAttempt.score,
        answers: JSON.parse(todayAttempt.answers) as { questionId: number; chosen: number; correct: boolean }[],
      }
    : null;

  return (
    <div className="flex-1 flex flex-col">
      <CursosHero
        voltar={{ href: "/dashboard", rotulo: "Início" }}
        eyebrow="Todo dia"
        titulo="Desafio Clínico"
        destaque="Diário."
        texto="3 perguntas novas todo dia. Teste seu conhecimento!"
      >
        <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-4">
          <Numero valor={`🔥 ${streak}`} rotulo={`dia${streak !== 1 ? "s" : ""} seguido${streak !== 1 ? "s" : ""}`} />
          <Numero valor={`${avgScore}%`} rotulo="de acerto" />
          <Numero valor={totalAttempts} rotulo={`quiz${totalAttempts !== 1 ? "zes" : ""}`} />
          <div title={`Bloqueio de ofensiva: protege sua sequência se pular 1 dia. Ganhe 1 a cada ${FREEZE_EARN_INTERVAL} dias consecutivos (máx ${MAX_FREEZES}).`}>
            <Numero valor={`🛡️ ${freezes}`} rotulo={`escudo${freezes !== 1 ? "s" : ""}`} />
          </div>
          <a href="#ranking" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.04] px-4 py-2 text-sm font-bold text-[#8fdcec] transition-colors hover:border-[#3db8d4]/60 hover:text-white xl:hidden">
            🏆 Ranking
          </a>
        </div>
        <p className="mt-4 max-w-2xl text-xs text-[#8fb0c8]">
          🛡️ <strong className="text-[#cfe3f1]">Escudos</strong> protegem sua sequência se pular 1 dia. Ganhe 1 a cada {FREEZE_EARN_INTERVAL} dias consecutivos (máx {MAX_FREEZES}).
        </p>
      </CursosHero>

      <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        <div className="max-w-6xl xl:grid xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start xl:gap-8">
        <div className="min-w-0">
        <QuizClient
          questions={questions}
          dateStr={todayStr}
          existingResult={todayResult}
        />
        </div>
        <div className="xl:sticky xl:top-6">
        <RankingQuiz
          mensal={rankings.mensal}
          geral={rankings.geral}
          participa={user?.role === "CUSTOMER" && !user.rankingOptOut}
          equipe={isAdmin || isTester}
          nomeMes={nomeMesCap}
        />
        </div>
        </div>
      </main>
    </div>
  );
}
