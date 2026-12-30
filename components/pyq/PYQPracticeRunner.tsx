"use client";

import { useEffect } from "react";
import { PYQQuestion } from "@/lib/core/types";
import { safeArray } from "@/lib/core/utils";
import PYQStudyReferenceCard from "@/components/pyq/PYQStudyReferenceCard";

interface DailyRunnerProps {
  questions: PYQQuestion[];
  currentIndex: number;
  answers: Record<string, string>;
  streak: number;
  onExit: () => void;
  onSelectIndex: (idx: number) => void;
  onSelectOption: (q: PYQQuestion, optId: string) => void;
  onComplete: () => void;
}

export function PYQDailyChallengeRunner({
  questions,
  currentIndex,
  answers,
  streak,
  onExit,
  onSelectIndex,
  onSelectOption,
  onComplete,
}: DailyRunnerProps) {
  const currentQ = questions[currentIndex];
  const strId = String(currentQ.id);
  const chosenOption = answers[strId];
  const isAnswered = Boolean(chosenOption);
  const isCorrect = chosenOption === currentQ.correctAnswer;
  const completedCount = Object.keys(answers).length;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const key = e.key.toLowerCase();
      if (["a", "b", "c", "d"].includes(key) && !isAnswered) {
        const match = safeArray(currentQ.options).find(
          (o) => String(o.id).toLowerCase() === key
        );
        if (match) onSelectOption(currentQ, match.id);
      } else if (key === "n" && currentIndex < questions.length - 1 && isAnswered) {
        onSelectIndex(currentIndex + 1);
      } else if (key === "p" && currentIndex > 0) {
        onSelectIndex(currentIndex - 1);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [currentQ, currentIndex, isAnswered, questions.length, onSelectIndex, onSelectOption]);

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-xs text-[#D4D4D8] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              ← Exit Daily
            </button>
            <h1 className="font-mono text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
              Prelims 5-MCQ Sprint
            </h1>
          </div>
          <span className="font-mono text-xs text-[#F4C95D]">🔥 {streak} Day Streak</span>
        </div>

        <div className="my-6 flex items-center justify-between gap-2">
          {questions.map((q, idx) => {
            const isCur = idx === currentIndex;
            const isDone = Boolean(answers[String(q.id)]);
            return (
              <div
                key={String(q.id)}
                className={`h-2 flex-1 rounded-full transition-all ${
                  isCur
                    ? "bg-[#D8A63A] ring-2 ring-[#D8A63A]/40"
                    : isDone
                    ? "bg-emerald-500"
                    : "bg-white/10"
                }`}
              />
            );
          })}
        </div>

        <article className="rounded-3xl border border-white/10 bg-[#0d0d0d] p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <span className="rounded-full bg-[#D8A63A]/20 px-3 py-1 font-mono text-[10px] font-bold text-[#F4C95D]">
              {currentQ.subject} · {currentQ.year}
            </span>
            <span className="text-xs font-semibold text-[#A1A1AA]">{currentQ.topic}</span>
          </div>

          <p className="mt-6 whitespace-pre-line text-base font-semibold leading-relaxed text-white/95 sm:text-lg">
            {currentQ.question}
          </p>

          <div className="mt-6 space-y-3">
            {safeArray(currentQ.options).map((opt) => {
              const isSelected = chosenOption === opt.id;
              const isRight = currentQ.correctAnswer === opt.id;
              let optClass =
                "border-white/10 bg-white/5 hover:border-[#D8A63A]/50 hover:bg-white/10 text-white/90";
              if (isAnswered) {
                if (isRight) {
                  optClass =
                    "border-emerald-500 bg-emerald-500/20 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.25)]";
                } else if (isSelected && !isRight) {
                  optClass = "border-red-500 bg-red-500/20 text-red-200";
                } else {
                  optClass = "border-white/5 bg-white/[0.02] text-[#A1A1AA] opacity-70";
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => onSelectOption(currentQ, opt.id)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${optClass}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/20 font-mono text-xs font-bold uppercase">
                    {opt.id}
                  </span>
                  <span className="text-xs sm:text-sm font-medium leading-relaxed">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5">
              <span className="text-emerald-400 font-bold text-sm">
                {isCorrect ? "✓ Correct Deduction" : "✕ Trap Triggered"}
              </span>
              {currentQ.explanation?.trim() ? (
                <p className="mt-2 text-xs leading-relaxed text-emerald-200/90 font-sans">
                  {currentQ.explanation}
                </p>
              ) : (
                <PYQStudyReferenceCard
                  subject={currentQ.subject}
                  topic={currentQ.topic}
                  correctAnswer={currentQ.correctAnswer}
                />
              )}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => onSelectIndex(currentIndex - 1)}
              className="rounded-xl border border-white/10 px-4 py-2 text-xs font-bold text-[#D4D4D8] hover:bg-white/5 disabled:opacity-30 cursor-pointer"
            >
              ← Prev (P)
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                disabled={!isAnswered}
                onClick={() => onSelectIndex(currentIndex + 1)}
                className="rounded-xl bg-[#D8A63A] px-6 py-2 text-xs font-black text-black hover:bg-[#F4C95D] disabled:opacity-30 cursor-pointer"
              >
                Next (N) →
              </button>
            ) : (
              <button
                type="button"
                disabled={completedCount < questions.length}
                onClick={onComplete}
                className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg disabled:opacity-40 cursor-pointer"
              >
                Complete Sprint (+5 XP) ✓
              </button>
            )}
          </div>
        </article>
      </div>
    </main>
  );
}

interface ExamSimRunnerProps {
  questions: PYQQuestion[];
  currentIndex: number;
  answers: Record<string, string>;
  timeRemaining: number;
  submitted: boolean;
  onExit: () => void;
  onSelectIndex: (idx: number) => void;
  onSelectAnswer: (qId: string, optId: string) => void;
  onSubmit: () => void;
}

export function PYQExamSimRunner({
  questions,
  currentIndex,
  answers,
  timeRemaining,
  submitted,
  onExit,
  onSelectIndex,
  onSelectAnswer,
  onSubmit,
}: ExamSimRunnerProps) {
  const currentQ = questions[currentIndex];
  const strId = String(currentQ.id);
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const totalAttempted = Object.keys(answers).length;

  let score = 0;
  let correctCount = 0;
  let wrongCount = 0;
  if (submitted) {
    for (const q of questions) {
      const chosen = answers[String(q.id)];
      if (chosen) {
        if (chosen === q.correctAnswer) {
          score += 2.0;
          correctCount++;
        } else {
          score -= 0.66;
          wrongCount++;
        }
      }
    }
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-[#F4C95D] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              ← Exit Exam
            </button>
            <span className="font-bold text-sm">🎯 UPSC Prelims Timed Simulation</span>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`flex items-center gap-2 rounded-xl px-4 py-1.5 font-mono text-sm font-black ${
                timeRemaining < 120
                  ? "bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse"
                  : "bg-[#D8A63A]/20 text-[#F4C95D] border border-[#D8A63A]/30"
              }`}
            >
              <span>⏱️</span>
              <span>
                {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </span>
            </div>

            {!submitted ? (
              <button
                type="button"
                onClick={onSubmit}
                className="rounded-xl bg-red-600 px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-red-500 cursor-pointer"
              >
                Submit Test
              </button>
            ) : (
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="text-emerald-400 font-bold">
                  Score: {score.toFixed(2)} / {(questions.length * 2).toFixed(2)}
                </span>
                <span className="text-[#D4D4D8]">
                  ({correctCount} Correct, {wrongCount} Wrong)
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
          <article className="rounded-3xl border border-white/10 bg-[#0d0d0d] p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="font-mono text-xs font-bold text-[#D8A63A]">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="text-xs text-[#A1A1AA]">
                {currentQ.subject} · {currentQ.year}
              </span>
            </div>

            <p className="mt-6 whitespace-pre-line text-base font-semibold leading-relaxed sm:text-lg">
              {currentQ.question}
            </p>

            <div className="mt-6 space-y-3">
              {safeArray(currentQ.options).map((opt) => {
                const isSelected = answers[strId] === opt.id;
                const isRight = currentQ.correctAnswer === opt.id;
                let optClass = "border-white/10 bg-white/5 hover:border-[#D8A63A]/50";
                if (submitted) {
                  if (isRight) optClass = "border-emerald-500 bg-emerald-500/20 text-emerald-200";
                  else if (isSelected && !isRight)
                    optClass = "border-red-500 bg-red-500/20 text-red-200";
                  else optClass = "border-white/5 bg-white/[0.02] text-[#A1A1AA]";
                } else if (isSelected) {
                  optClass =
                    "border-[#D8A63A] bg-[#D8A63A]/20 text-white shadow-lg shadow-[#D8A63A]/20";
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={submitted}
                    onClick={() => onSelectAnswer(strId, opt.id)}
                    className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer ${optClass}`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xs font-bold uppercase">
                      {opt.id}
                    </span>
                    <span className="pt-0.5 text-sm sm:text-base">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className="mt-6 rounded-2xl border border-[#D8A63A]/30 bg-[#D8A63A]/10 p-5 text-xs sm:text-sm leading-relaxed">
                <p className="font-bold text-[#F4C95D]">
                  Official UPSC Key: {currentQ.correctAnswer}
                </p>
                {currentQ.explanation?.trim() ? (
                  <p className="mt-2 text-white/90">{currentQ.explanation}</p>
                ) : (
                  <PYQStudyReferenceCard
                    subject={currentQ.subject}
                    topic={currentQ.topic}
                    correctAnswer={currentQ.correctAnswer}
                  />
                )}
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => onSelectIndex(currentIndex - 1)}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-bold disabled:opacity-30 cursor-pointer"
              >
                ← Prev
              </button>
              <button
                type="button"
                disabled={currentIndex === questions.length - 1}
                onClick={() => onSelectIndex(currentIndex + 1)}
                className="rounded-xl bg-[#D8A63A] px-6 py-2 text-xs font-bold text-black hover:bg-[#F4C95D] disabled:opacity-30 cursor-pointer"
              >
                Next →
              </button>
            </div>
          </article>

          <aside className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 h-fit">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4D4D8]">
              Question Palette
            </h3>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {questions.map((q, idx) => {
                const isAns = Boolean(answers[String(q.id)]);
                const isCur = currentIndex === idx;
                let palStyle = "border-white/10 bg-white/5 text-[#D4D4D8]";
                if (isCur)
                  palStyle =
                    "border-[#D8A63A] bg-[#D8A63A] text-black font-bold ring-2 ring-[#D8A63A]/50";
                else if (isAns)
                  palStyle = "border-emerald-500/40 bg-emerald-500/20 text-emerald-300 font-bold";

                return (
                  <button
                    key={String(q.id)}
                    type="button"
                    onClick={() => onSelectIndex(idx)}
                    className={`h-9 rounded-xl border text-xs transition hover:scale-105 cursor-pointer ${palStyle}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 border-t border-white/10 pt-4 text-[11px] text-[#A1A1AA] space-y-1">
              <p>
                • Attempted: <strong className="text-emerald-400">{totalAttempted}</strong>
              </p>
              <p>
                • Unanswered:{" "}
                <strong className="text-white/90">{questions.length - totalAttempted}</strong>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
