"use client";

import { useEffect, useMemo, useState } from "react";
import { MockTest } from "@/lib/core/types";
import type {
  DynamicMockCatalog,
  DynamicMockMode,
} from "@/lib/mock-tests/dynamic-generator";

interface DynamicMockBuilderProps {
  mistakeCount: number;
  mistakeIds: string[];
  onStartGeneratedTest: (test: MockTest) => void;
}

export default function DynamicMockBuilder({
  mistakeCount,
  mistakeIds,
  onStartGeneratedTest,
}: DynamicMockBuilderProps) {
  const [catalog, setCatalog] = useState<DynamicMockCatalog | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);
  const [genError, setGenError] = useState<string | null>(null);

  // Builder form state
  const [builderMode, setBuilderMode] = useState<"subject" | "year">("subject");
  const [selectedSubject, setSelectedSubject] = useState<string>("All Subjects");
  const [selectedChapter, setSelectedChapter] = useState<string>("All Chapters");
  const [selectedDifficulty, setSelectedDifficulty] = useState<"All" | "Easy" | "Medium" | "Hard">("All");
  const [selectedCount, setSelectedCount] = useState<number>(25);
  const [selectedYear, setSelectedYear] = useState<number | "">("");

  useEffect(() => {
    let active = true;
    fetch("/api/tests/generate")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json?.success && json.data) {
          const data = json.data as DynamicMockCatalog;
          setCatalog(data);
          if (data.years.length > 0) {
            const preferred = data.years.find((y) => y.count >= 50) || data.years[0];
            setSelectedYear(preferred.year);
          }
        } else {
          setCatalogError(json?.error?.message || "Unable to load mock catalog.");
        }
      })
      .catch(() => {
        if (active) setCatalogError("Unable to reach mock test generator.");
      });
    return () => {
      active = false;
    };
  }, []);

  const chaptersForSubject = useMemo(() => {
    if (!catalog || selectedSubject === "All Subjects") return [];
    const found = catalog.subjects.find((s) => s.subject === selectedSubject);
    return found ? found.chapters : [];
  }, [catalog, selectedSubject]);

  const topYears = useMemo(() => {
    if (!catalog) return [];
    return catalog.years.filter((y) => y.count >= 25).slice(0, 12);
  }, [catalog]);

  const launchMock = async (
    labelKey: string,
    payload: {
      mode: DynamicMockMode;
      subject?: string;
      chapter?: string;
      year?: number;
      difficulty?: "All" | "Easy" | "Medium" | "Hard";
      count?: number;
      questionIds?: string[];
      title?: string;
      shuffle?: boolean;
    }
  ) => {
    setGenError(null);
    setGenerating(labelKey);
    try {
      const res = await fetch("/api/tests/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success || !json?.data) {
        setGenError(json?.error?.message || "Could not generate mock test.");
        return;
      }
      onStartGeneratedTest(json.data as MockTest);
    } catch {
      setGenError("Network error while generating test. Please retry.");
    } finally {
      setGenerating(null);
    }
  };

  return (
    <section className="space-y-6">
      {/* Quick Launch Row */}
      <div className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          disabled={Boolean(generating) || !catalog || catalog.totalQuestions === 0}
          onClick={() =>
            void launchMock("full_mock", {
              mode: "full_mock",
              count: 100,
            })
          }
          className="text-left rounded-3xl border border-[#D8A63A]/40 bg-gradient-to-br from-[#D8A63A]/15 via-[#141008] to-[#0b0905] p-5 hover:border-[#D8A63A] transition disabled:opacity-50 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-xl bg-[#D8A63A]/20 px-2.5 py-1 font-mono text-[10px] font-black uppercase text-[#F4C95D]">
              GS Paper-I Sim
            </span>
            <span className="font-mono text-[11px] text-white/50">120 Mins · 200M</span>
          </div>
          <h3 className="mt-3 text-base font-black text-white group-hover:text-[#F4C95D] transition">
            Full 100-Q Prelims Mock
          </h3>
          <p className="mt-1 text-xs text-white/60 leading-relaxed">
            Balanced across {catalog ? catalog.subjects.length : "all"} subjects with real +2.0 / −0.66 negative marking.
          </p>
          <p className="mt-4 font-mono text-xs font-black text-[#F4C95D]">
            {generating === "full_mock" ? "Generating 100 Qs..." : "Start Full Mock →"}
          </p>
        </button>

        <button
          type="button"
          disabled={Boolean(generating) || mistakeCount === 0}
          onClick={() =>
            void launchMock("retry", {
              mode: "retry",
              questionIds: mistakeIds,
              count: Math.min(50, mistakeIds.length),
            })
          }
          className="text-left rounded-3xl border border-red-500/35 bg-gradient-to-br from-red-500/15 via-[#14090b] to-[#0b0506] p-5 hover:border-red-400 transition disabled:opacity-50 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-xl bg-red-500/20 px-2.5 py-1 font-mono text-[10px] font-black uppercase text-red-300">
              Mistake Recovery
            </span>
            <span className="font-mono text-[11px] text-red-200/80 font-bold">
              {mistakeCount} Queued
            </span>
          </div>
          <h3 className="mt-3 text-base font-black text-white group-hover:text-red-300 transition">
            Retry Missed & Skipped
          </h3>
          <p className="mt-1 text-xs text-white/60 leading-relaxed">
            {mistakeCount > 0
              ? "Auto-built from questions you got wrong or skipped. Correct answers clear them out."
              : "Take any mock or PYQ drill — missed questions automatically appear here."}
          </p>
          <p className="mt-4 font-mono text-xs font-black text-red-300">
            {generating === "retry"
              ? "Building Retry Drill..."
              : mistakeCount > 0
              ? `Retry ${Math.min(50, mistakeCount)} Mistakes →`
              : "No Mistakes Yet"}
          </p>
        </button>

        <button
          type="button"
          disabled={Boolean(generating) || !catalog || catalog.totalQuestions === 0}
          onClick={() =>
            void launchMock("quick", {
              mode: "quick",
              count: 25,
            })
          }
          className="text-left rounded-3xl border border-emerald-500/35 bg-gradient-to-br from-emerald-500/15 via-[#07120e] to-[#040a08] p-5 hover:border-emerald-400 transition disabled:opacity-50 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-xl bg-emerald-500/20 px-2.5 py-1 font-mono text-[10px] font-black uppercase text-emerald-300">
              Daily Speed Drill
            </span>
            <span className="font-mono text-[11px] text-white/50">30 Mins · 50M</span>
          </div>
          <h3 className="mt-3 text-base font-black text-white group-hover:text-emerald-300 transition">
            Quick 25-Q Diagnostic
          </h3>
          <p className="mt-1 text-xs text-white/60 leading-relaxed">
            Fast multi-subject practice round from {catalog ? catalog.totalQuestions.toLocaleString() : "2,200+"} verified Prelims PYQs.
          </p>
          <p className="mt-4 font-mono text-xs font-black text-emerald-300">
            {generating === "quick" ? "Generating 25 Qs..." : "Start 25-Q Drill →"}
          </p>
        </button>
      </div>

      {/* Custom Builder Bar */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-white">
              Custom PYQ Mock Builder
            </h2>
            <p className="text-xs text-white/50 mt-0.5">
              Build timed sectional or year-wise tests on demand — auto-feeds missed questions into SM-2 Revision.
            </p>
          </div>
          <div className="flex rounded-xl border border-white/10 bg-black/40 p-1 font-mono text-xs">
            <button
              type="button"
              onClick={() => setBuilderMode("subject")}
              className={`rounded-lg px-3 py-1.5 font-bold transition cursor-pointer ${
                builderMode === "subject"
                  ? "bg-purple-600 text-white"
                  : "text-white/50 hover:text-white"
              }`}
            >
              By Subject
            </button>
            <button
              type="button"
              onClick={() => setBuilderMode("year")}
              className={`rounded-lg px-3 py-1.5 font-bold transition cursor-pointer ${
                builderMode === "year"
                  ? "bg-purple-600 text-white"
                  : "text-white/50 hover:text-white"
              }`}
            >
              By Year
            </button>
          </div>
        </div>

        {(catalogError || genError) && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            ⚠️ {genError || catalogError}
          </div>
        )}

        {builderMode === "subject" ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setSelectedChapter("All Chapters");
              }}
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-purple-500"
            >
              <option value="All Subjects">
                All Subjects ({catalog?.totalQuestions || 0})
              </option>
              {(catalog?.subjects || []).map((s) => (
                <option key={s.subject} value={s.subject}>
                  {s.subject} ({s.count})
                </option>
              ))}
            </select>

            <select
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              disabled={selectedSubject === "All Subjects"}
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-purple-500 disabled:opacity-40"
            >
              <option value="All Chapters">All Chapters</option>
              {chaptersForSubject.map((ch) => (
                <option key={ch.name} value={ch.name}>
                  {ch.name} ({ch.count})
                </option>
              ))}
            </select>

            <select
              value={selectedDifficulty}
              onChange={(e) =>
                setSelectedDifficulty(e.target.value as "All" | "Easy" | "Medium" | "Hard")
              }
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-purple-500"
            >
              <option value="All">All Difficulties</option>
              <option value="Hard">Hard</option>
              <option value="Medium">Medium</option>
              <option value="Easy">Easy</option>
            </select>

            <select
              value={selectedCount}
              onChange={(e) => setSelectedCount(Number(e.target.value))}
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-purple-500"
            >
              <option value={10}>10 Questions (12m)</option>
              <option value={25}>25 Questions (30m)</option>
              <option value={50}>50 Questions (60m)</option>
              <option value={100}>100 Questions (120m)</option>
            </select>

            <button
              type="button"
              disabled={Boolean(generating) || !catalog}
              onClick={() =>
                void launchMock("custom_subject", {
                  mode: "subject",
                  subject: selectedSubject,
                  chapter: selectedChapter,
                  difficulty: selectedDifficulty,
                  count: selectedCount,
                })
              }
              className="rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2.5 text-xs font-black text-white shadow-lg shadow-purple-900/40 hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
            >
              {generating === "custom_subject" ? "Building..." : "Generate & Start →"}
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-purple-500"
            >
              {(catalog?.years || []).map((y) => (
                <option key={y.year} value={y.year}>
                  UPSC Prelims {y.year} — {y.count} verified Qs ({y.recommendedDurationMinutes} mins)
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={Boolean(generating) || !selectedYear}
              onClick={() =>
                void launchMock("custom_year", {
                  mode: "year",
                  year: Number(selectedYear),
                  shuffle: false,
                })
              }
              className="rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-2.5 text-xs font-black text-white shadow-lg shadow-purple-900/40 hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
            >
              {generating === "custom_year" ? "Loading Paper..." : "Start Year Paper →"}
            </button>
          </div>
        )}

        {/* Quick Year-wise Paper Chips */}
        {topYears.length > 0 && (
          <div className="border-t border-white/10 pt-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/40 mb-2">
              One-Click Year-Wise Prelims Papers
            </p>
            <div className="flex flex-wrap gap-2">
              {topYears.map((y) => (
                <button
                  key={y.year}
                  type="button"
                  disabled={Boolean(generating)}
                  onClick={() =>
                    void launchMock(`year_${y.year}`, {
                      mode: "year",
                      year: y.year,
                      shuffle: false,
                    })
                  }
                  className="rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 font-mono text-xs text-white/80 hover:border-[#D8A63A]/60 hover:text-[#F4C95D] transition disabled:opacity-40 cursor-pointer"
                >
                  {generating === `year_${y.year}` ? "..." : `${y.year} (${y.count} Qs)`}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
