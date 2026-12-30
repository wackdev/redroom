"use client";

import { useAppLocale } from "@/components/LocaleToggle";
import { getUiDictionary } from "@/lib/i18n/locale";

interface PYQFilterBarProps {
  subjectList: readonly string[];
  subjectCounts: Record<string, number>;
  selectedSubject: string;
  onSelectSubject: (subject: string) => void;
  availableTopics: string[];
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  search: string;
  onSearchChange: (val: string) => void;
  availableYears: number[];
  yearCounts: Record<number, number>;
  selectedYear: string;
  onSelectYear: (yr: string) => void;
  importantOnly: boolean;
  onToggleImportant: () => void;
  pendingOnly: boolean;
  onTogglePending: () => void;
  unsolvedCount: number;
  bookmarksOnly: boolean;
  onToggleBookmarks: () => void;
  bookmarkedCount: number;
  reviseOnly: boolean;
  onToggleReviseOnly: () => void;
  reviseCount: number;
  eliminationMode: boolean;
  onToggleElimination: () => void;
  offlineStatus: string;
  onCacheSubjectOffline: () => void;
  onExportNotebook: () => void;
}

export default function PYQFilterBar({
  subjectList,
  subjectCounts,
  selectedSubject,
  onSelectSubject,
  availableTopics,
  selectedTopic,
  onSelectTopic,
  search,
  onSearchChange,
  availableYears,
  yearCounts,
  selectedYear,
  onSelectYear,
  importantOnly,
  onToggleImportant,
  pendingOnly,
  onTogglePending,
  unsolvedCount,
  bookmarksOnly,
  onToggleBookmarks,
  bookmarkedCount,
  reviseOnly,
  onToggleReviseOnly,
  reviseCount,
  eliminationMode,
  onToggleElimination,
  offlineStatus,
  onCacheSubjectOffline,
  onExportNotebook,
}: PYQFilterBarProps) {
  const locale = useAppLocale();
  const t = getUiDictionary(locale).pyq;

  return (
    <div className="space-y-4">
      {/* SUBJECT FILTER PILLS */}
      <section className="flex flex-wrap gap-2" aria-label="Filter by subject">
        {subjectList.map((sub) => {
          const count = subjectCounts[sub] || 0;
          const isSelected = selectedSubject === sub;
          return (
            <button
              key={sub}
              type="button"
              onClick={() => onSelectSubject(sub)}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs font-bold transition-all cursor-pointer ${
                isSelected
                  ? "border border-[#D8A63A] bg-[#D8A63A] text-black shadow-[0_0_15px_rgba(216,166,58,0.3)] font-black scale-[1.02]"
                  : "border border-white/10 bg-[#0d0d0d] text-[#D4D4D8] hover:border-white/30 hover:text-white"
              }`}
            >
              <span>{sub === "All Subjects" ? t.allSubjects : sub}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                  isSelected ? "bg-black/30 text-white" : "bg-white/10 text-[#E4E4E7]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </section>

      {/* TOPIC CHIPS IF FILTERED */}
      {availableTopics.length > 2 && (
        <section className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono">
          <span className="shrink-0 text-[11px] font-bold uppercase text-[#A1A1AA]">Topic:</span>
          {availableTopics.map((top) => (
            <button
              key={top}
              type="button"
              onClick={() => onSelectTopic(top)}
              className={`shrink-0 rounded-lg px-2.5 py-1 transition cursor-pointer ${
                selectedTopic === top
                  ? "bg-[#D8A63A] text-black font-bold"
                  : "bg-white/5 text-[#D4D4D8] hover:bg-white/10 hover:text-white"
              }`}
            >
              {top}
            </button>
          ))}
        </section>
      )}

      {/* SEARCH & SECONDARY CONTROLS */}
      <section className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.02] p-3">
        <input
          type="text"
          aria-label="Search Prelims PYQs"
          placeholder={t.searchPlaceholder}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="flex-1 min-w-[200px] rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-xs text-white outline-none placeholder:text-[#A1A1AA] focus:border-[#D8A63A]"
        />

        <select
          aria-label="Filter by year"
          value={selectedYear}
          onChange={(e) => onSelectYear(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-[#D8A63A]"
        >
          <option value="All Years">
            {t.allYears} ({availableYears.length})
          </option>
          {availableYears.map((yr) => (
            <option key={yr} value={String(yr)}>
              {yr} ({yearCounts[yr] || 0})
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onToggleImportant}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold transition font-mono cursor-pointer ${
            importantOnly
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              : "bg-white/5 text-[#D4D4D8] hover:bg-white/10"
          }`}
        >
          ⭐ High-Yield
        </button>

        <button
          type="button"
          onClick={onTogglePending}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold transition font-mono cursor-pointer ${
            pendingOnly
              ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
              : "bg-white/5 text-[#D4D4D8] hover:bg-white/10"
          }`}
        >
          ⏳ Unsolved ({unsolvedCount})
        </button>

        <button
          type="button"
          onClick={onToggleBookmarks}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold transition font-mono cursor-pointer ${
            bookmarksOnly
              ? "bg-[#D8A63A]/20 text-[#F4C95D] border border-[#D8A63A]/40"
              : "bg-white/5 text-[#D4D4D8] hover:bg-white/10"
          }`}
        >
          🔖 {t.bookmarksOnly} ({bookmarkedCount})
        </button>

        <button
          type="button"
          onClick={onToggleReviseOnly}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold transition font-mono cursor-pointer ${
            reviseOnly
              ? "bg-[#D8A63A]/25 text-[#F4C95D] border border-[#D8A63A]/50"
              : "bg-white/5 text-[#D4D4D8] hover:bg-white/10"
          }`}
        >
          📌 {t.reviseBeforePrelims} ({reviseCount})
        </button>

        <button
          type="button"
          onClick={onToggleElimination}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold transition font-mono cursor-pointer ${
            eliminationMode
              ? "bg-pink-500/30 text-pink-300 border border-pink-500/50 shadow-lg shadow-pink-900/40"
              : "bg-white/5 text-[#D4D4D8] hover:bg-white/10"
          }`}
          title="Toggle Option Elimination & Trap Analysis HUD"
        >
          ✂ Strike {eliminationMode ? "ON" : "OFF"}
        </button>

        {selectedSubject !== "All Subjects" && (
          <button
            type="button"
            onClick={onCacheSubjectOffline}
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold font-mono text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer"
            title="Cache this subject's PYQs in service worker for offline study"
          >
            {offlineStatus || `📥 ${t.saveOffline}`}
          </button>
        )}

        <button
          type="button"
          onClick={onExportNotebook}
          className="rounded-xl border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-3 py-1.5 text-xs font-bold font-mono text-[#F4C95D] hover:bg-[#D8A63A]/20 transition cursor-pointer"
        >
          🖨 {t.exportNotebook}
        </button>
      </section>
    </div>
  );
}
