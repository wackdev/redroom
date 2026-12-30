"use client";

import { useAppLocale } from "@/components/LocaleToggle";
import { getUiDictionary } from "@/lib/i18n/locale";

interface PYQStatsDrawerProps {
  totalQuestions: number;
  completedCount: number;
  progressPercent: number;
  accuracyRate: number;
  dailyStreak: number;
  bookmarkedCount: number;
  reviseCount: number;
  onStartDailyChallenge: () => void;
  onStartExamSim: () => void;
  onExportNotebook: () => void;
}

export default function PYQStatsDrawer({
  totalQuestions,
  completedCount,
  progressPercent,
  accuracyRate,
  dailyStreak,
  bookmarkedCount,
  reviseCount,
  onStartDailyChallenge,
  onStartExamSim,
  onExportNotebook,
}: PYQStatsDrawerProps) {
  const locale = useAppLocale();
  const t = getUiDictionary(locale).pyq;

  return (
    <aside className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-4 flex flex-col justify-between gap-3 shadow-xl">
      <div>
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="font-bold uppercase tracking-wider text-[#D4D4D8]">
            Preparation Momentum
          </span>
          <span className="font-black text-[#F4C95D]">{progressPercent}% Solved</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D8A63A] to-[#F4C95D] transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-[11px] font-mono text-[#A1A1AA]">
          <span>
            Solved: <strong className="text-white">{completedCount}</strong>/{totalQuestions}
          </span>
          <span className="text-center">
            Accuracy: <strong className="text-emerald-400">{accuracyRate}%</strong>
          </span>
          <span className="text-right">
            Streak: <strong className="text-amber-300">🔥 {dailyStreak}d</strong>
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-[#A1A1AA]">
          <span>★ {bookmarkedCount} Bookmarked</span>
          <span>📌 {reviseCount} Tagged</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onStartDailyChallenge}
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 font-mono text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
        >
          ⚡ 5-MCQ Sprint
        </button>
        <button
          type="button"
          onClick={onStartExamSim}
          className="rounded-xl border border-[#D8A63A]/40 bg-[#D8A63A]/15 px-3 py-1.5 font-mono text-[11px] font-bold text-[#F4C95D] hover:bg-[#D8A63A]/25 transition cursor-pointer"
        >
          ⏱ 20-Q Timed Sim
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
        <span className="text-[10px] font-mono text-[#A1A1AA] truncate">
          {t.shortcutsHint}
        </span>
        <button
          type="button"
          onClick={onExportNotebook}
          className="shrink-0 text-[10px] font-mono font-bold text-[#F4C95D] hover:underline cursor-pointer"
        >
          Export PDF ↗
        </button>
      </div>
    </aside>
  );
}
