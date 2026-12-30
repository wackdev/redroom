"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import anthropologyData from "@/data/optional/anthropology.json";
import sociologyData from "@/data/optional/sociology.json";

interface SyllabusUnit {
  unitCode: string;
  title: string;
  weightage: string;
  gsOverlap: string;
  subtopics: string[];
}

interface ThinkerItem {
  name: string;
  school: string;
  keyConcept: string;
  classicWork: string;
}

interface OptionalBook {
  paper: string;
  title: string;
  author: string;
  purpose: string;
}

interface GsOverlapItem {
  paper: string;
  area: string;
}

interface OptionalPYQ {
  id: string;
  paper: 1 | 2;
  year: number;
  unitCode: string;
  unitTitle: string;
  marks: number;
  question: string;
  thinkersOrCaseStudies: string[];
  diagramHint: string;
  framework: {
    introduction: string;
    dimensions: string[];
    conclusion: string;
  };
  fullModelAnswer: string;
}

interface OptionalSubjectData {
  id: string;
  code: "ANTH" | "SOC";
  name: string;
  tagline: string;
  totalMarks: number;
  is_popular: boolean;
  strategy_notes: string;
  gsOverlap: GsOverlapItem[];
  booklist: OptionalBook[];
  topperTips: string[];
  highYieldAreas: string[];
  syllabus: {
    paper1: SyllabusUnit[];
    paper2: SyllabusUnit[];
  };
  thinkers: ThinkerItem[];
  pyqs: OptionalPYQ[];
}

const SUBJECTS: OptionalSubjectData[] = [
  anthropologyData as OptionalSubjectData,
  sociologyData as OptionalSubjectData,
];

type HubTab = "syllabus" | "pyqs" | "thinkers" | "books" | "strategy";

const SYLLABUS_STORAGE_KEY = "whynotupsc_optional_syllabus_done";
const PYQ_PRACTICED_STORAGE_KEY = "whynotupsc_optional_pyqs_done";
const PYQ_BOOKMARKS_STORAGE_KEY = "whynotupsc_optional_pyqs_bookmarks";

function renderFormattedText(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    const parts = line.split(/(\*\*.*?\*\*|\*[^*]+\*|`[^`]+`)/g).map((part, j) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={j} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return (
          <em key={j} className="italic text-[#F4C95D]/95">
            {part.slice(1, -1)}
          </em>
        );
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={j}
            className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-[#F4C95D]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={j}>{part}</span>;
    });
    return (
      <p key={i} className="leading-relaxed">
        {parts}
      </p>
    );
  });
}

export default function OptionalHubClient() {
  const [selectedCode, setSelectedCode] = useState<"ANTH" | "SOC">("ANTH");
  const [activeTab, setActiveTab] = useState<HubTab>("syllabus");
  const [syllabusPaper, setSyllabusPaper] = useState<1 | 2>(1);
  const [pyqPaperFilter, setPyqPaperFilter] = useState<"all" | 1 | 2>("all");
  const [pyqUnitFilter, setPyqUnitFilter] = useState<string>("all");
  const [pyqMarksFilter, setPyqMarksFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedUnitCodes, setExpandedUnitCodes] = useState<Set<string>>(
    new Set(["P1-1", "S1-4"])
  );
  const [expandedPyqIds, setExpandedPyqIds] = useState<Set<string>>(new Set());
  const [showAnswerMode, setShowAnswerMode] = useState<Record<string, "answer" | "framework">>(
    {}
  );

  const [completedUnits, setCompletedUnits] = useState<string[]>([]);
  const [practicedPyqs, setPracticedPyqs] = useState<string[]>([]);
  const [bookmarkedPyqs, setBookmarkedPyqs] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const sub = params.get("subject")?.toUpperCase();
      if (sub === "SOC" || sub === "ANTH") setSelectedCode(sub);
      const tab = params.get("tab") as HubTab | null;
      if (tab && ["syllabus", "pyqs", "thinkers", "books", "strategy"].includes(tab)) {
        setActiveTab(tab);
      }

      const sDone = window.localStorage.getItem(SYLLABUS_STORAGE_KEY);
      if (sDone) setCompletedUnits(JSON.parse(sDone));
      const pDone = window.localStorage.getItem(PYQ_PRACTICED_STORAGE_KEY);
      if (pDone) setPracticedPyqs(JSON.parse(pDone));
      const pBm = window.localStorage.getItem(PYQ_BOOKMARKS_STORAGE_KEY);
      if (pBm) setBookmarkedPyqs(JSON.parse(pBm));
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  const subject = useMemo(
    () => SUBJECTS.find((s) => s.code === selectedCode) || SUBJECTS[0],
    [selectedCode]
  );

  const allUnits = useMemo(
    () => [...subject.syllabus.paper1, ...subject.syllabus.paper2],
    [subject]
  );

  const activeSyllabusUnits =
    syllabusPaper === 1 ? subject.syllabus.paper1 : subject.syllabus.paper2;

  const updateUrl = (code: "ANTH" | "SOC", tab: HubTab) => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("subject", code);
      url.searchParams.set("tab", tab);
      window.history.replaceState({}, "", url.toString());
    } catch {}
  };

  const handleSelectSubject = (code: "ANTH" | "SOC") => {
    setSelectedCode(code);
    setPyqPaperFilter("all");
    setPyqUnitFilter("all");
    setPyqMarksFilter("all");
    setSearchQuery("");
    updateUrl(code, activeTab);
  };

  const handleSelectTab = (tab: HubTab) => {
    setActiveTab(tab);
    setSearchQuery("");
    updateUrl(selectedCode, tab);
  };

  const persistList = (key: string, setter: (v: string[]) => void, next: string[]) => {
    setter(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  };

  const toggleUnitDone = (unitCode: string) => {
    const exists = completedUnits.includes(unitCode);
    const next = exists
      ? completedUnits.filter((u) => u !== unitCode)
      : [...completedUnits, unitCode];
    persistList(SYLLABUS_STORAGE_KEY, setCompletedUnits, next);
  };

  const togglePyqPracticed = (id: string) => {
    const exists = practicedPyqs.includes(id);
    const next = exists ? practicedPyqs.filter((x) => x !== id) : [...practicedPyqs, id];
    persistList(PYQ_PRACTICED_STORAGE_KEY, setPracticedPyqs, next);
  };

  const togglePyqBookmark = (id: string) => {
    const exists = bookmarkedPyqs.includes(id);
    const next = exists ? bookmarkedPyqs.filter((x) => x !== id) : [...bookmarkedPyqs, id];
    persistList(PYQ_BOOKMARKS_STORAGE_KEY, setBookmarkedPyqs, next);
  };

  const toggleUnitExpand = (unitCode: string) => {
    setExpandedUnitCodes((prev) => {
      const next = new Set(prev);
      if (next.has(unitCode)) next.delete(unitCode);
      else next.add(unitCode);
      return next;
    });
  };

  const togglePyqExpand = (id: string) => {
    setExpandedPyqIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const jumpToUnitPyqs = (unitCode: string, paper: 1 | 2) => {
    setActiveTab("pyqs");
    setPyqPaperFilter(paper);
    setPyqUnitFilter(unitCode);
    setPyqMarksFilter("all");
    setSearchQuery("");
    updateUrl(selectedCode, "pyqs");
  };

  const q = searchQuery.trim().toLowerCase();

  const unitPyqCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of subject.pyqs) {
      map[p.unitCode] = (map[p.unitCode] || 0) + 1;
    }
    return map;
  }, [subject]);

  const filteredPyqs = useMemo(
    () =>
      subject.pyqs.filter((p) => {
        if (pyqPaperFilter !== "all" && p.paper !== pyqPaperFilter) return false;
        if (pyqUnitFilter !== "all" && p.unitCode !== pyqUnitFilter) return false;
        if (pyqMarksFilter !== "all" && String(p.marks) !== pyqMarksFilter) return false;
        if (!q) return true;
        return (
          p.question.toLowerCase().includes(q) ||
          p.unitTitle.toLowerCase().includes(q) ||
          p.unitCode.toLowerCase().includes(q) ||
          p.fullModelAnswer.toLowerCase().includes(q) ||
          p.thinkersOrCaseStudies.some((t) => t.toLowerCase().includes(q))
        );
      }),
    [subject, pyqPaperFilter, pyqUnitFilter, pyqMarksFilter, q]
  );

  const filteredThinkers = useMemo(
    () =>
      subject.thinkers.filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.school.toLowerCase().includes(q) ||
          t.keyConcept.toLowerCase().includes(q) ||
          t.classicWork.toLowerCase().includes(q)
      ),
    [subject, q]
  );

  const completedUnitsForSubject = allUnits.filter((u) =>
    completedUnits.includes(u.unitCode)
  ).length;
  const practicedPyqsForSubject = subject.pyqs.filter((p) =>
    practicedPyqs.includes(p.id)
  ).length;
  const syllabusPercent = allUnits.length
    ? Math.round((completedUnitsForSubject / allUnits.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-3xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="rounded-full border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-3 py-1 font-bold text-[#F4C95D]">
                Dedicated Optional Command — 500 Marks
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[#D4D4D8]">
                Anthropology &amp; Sociology Only
              </span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-300">
                Full Model Answers Included
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Anthropology &amp; Sociology Optional Hub
            </h1>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Complete official Paper 1 &amp; Paper 2 syllabus mapping, unit-linked PYQs with
              written model answers, diagram hints, core thinkers &amp; ethnographies, free NCERT /
              IGNOU booklists, and local progress tracking.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-4 py-2 font-mono text-xs font-bold text-[#F4C95D] transition hover:bg-[#D8A63A]/20"
            >
              🖨️ Print Sheet
            </button>
            <Link
              href="/mains-pyqs"
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 font-mono text-xs font-bold text-white transition hover:border-[#D8A63A]/40 hover:text-[#F4C95D]"
            >
              GS Mains Hub →
            </Link>
          </div>
        </div>

        {/* Focused 2-Subject Switcher */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SUBJECTS.map((s) => {
            const active = s.code === selectedCode;
            const totalUnitsCount = s.syllabus.paper1.length + s.syllabus.paper2.length;
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => handleSelectSubject(s.code)}
                className={`text-left rounded-2xl border p-4 sm:p-5 transition ${
                  active
                    ? "border-[#D8A63A] bg-[#D8A63A]/12"
                    : "border-white/10 bg-[#0a0a0a] hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-2 text-lg font-black text-white">
                    <span>{s.code === "ANTH" ? "🦴" : "👥"}</span>
                    <span>{s.name}</span>
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                      active
                        ? "bg-[#D8A63A] text-black"
                        : "border border-white/10 bg-white/5 text-[#D4D4D8]"
                    }`}
                  >
                    {s.code} · 500M
                  </span>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">{s.tagline}</p>
                <div className="mt-3 flex flex-wrap gap-2 font-mono text-[10px] text-[#D4D4D8]">
                  <span className="rounded-md bg-white/5 px-2 py-0.5">
                    {totalUnitsCount} Syllabus Units
                  </span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5">
                    {s.pyqs.length} PYQs + Answers
                  </span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5">
                    {s.thinkers.length} Thinkers
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Progress Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-3">
            <div className="font-mono text-lg font-black text-[#F4C95D]">
              {hydrated ? `${completedUnitsForSubject}/${allUnits.length}` : `0/${allUnits.length}`}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              Units Mastered ({syllabusPercent}%)
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-3">
            <div className="font-mono text-lg font-black text-[#F4C95D]">
              {hydrated
                ? `${practicedPyqsForSubject}/${subject.pyqs.length}`
                : `0/${subject.pyqs.length}`}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              PYQs Practiced
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-3">
            <div className="font-mono text-lg font-black text-[#F4C95D]">
              {subject.thinkers.length}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              Thinkers &amp; Works
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-3">
            <div className="font-mono text-lg font-black text-[#F4C95D]">
              {subject.gsOverlap.length}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              GS Papers Overlapped
            </div>
          </div>
        </div>
      </section>

      {/* Sub-Navigation Tabs */}
      <div className="sticky top-14 z-20 rounded-2xl border border-white/10 bg-[#0a0a0a]/95 p-3 backdrop-blur-xl space-y-3 print:hidden">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "syllabus", label: "Complete Syllabus", icon: "🗂️", count: allUnits.length },
              { id: "pyqs", label: "PYQs & Model Answers", icon: "📝", count: subject.pyqs.length },
              {
                id: "thinkers",
                label: "Thinkers & Studies",
                icon: "🧠",
                count: subject.thinkers.length,
              },
              { id: "books", label: "Booklist & GS Overlap", icon: "📚", count: subject.booklist.length },
              { id: "strategy", label: "Scoring Blueprint", icon: "🎯", count: subject.topperTips.length },
            ] as Array<{ id: HubTab; label: string; icon: string; count: number }>
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-mono text-xs font-bold transition ${
                  active
                    ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D]"
                    : "border-white/10 bg-white/[0.03] text-[#D4D4D8] hover:text-white"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px]">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {(activeTab === "pyqs" || activeTab === "thinkers") && (
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === "pyqs"
                ? `Search ${subject.name} PYQs, thinkers, unit codes, or model answers...`
                : `Search ${subject.name} thinkers, concepts, schools, or classic works...`
            }
            className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2 text-sm text-white placeholder:text-[#A1A1AA] focus:border-[#D8A63A] focus:outline-none"
          />
        )}
      </div>

      {/* TAB 1: COMPLETE SYLLABUS MAPPING */}
      {activeTab === "syllabus" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setSyllabusPaper(1)}
                className={`rounded-xl border px-4 py-2 font-mono text-xs font-bold transition ${
                  syllabusPaper === 1
                    ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D]"
                    : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                }`}
              >
                Paper 1 — Theory ({subject.syllabus.paper1.length} Units · 250M)
              </button>
              <button
                type="button"
                onClick={() => setSyllabusPaper(2)}
                className={`rounded-xl border px-4 py-2 font-mono text-xs font-bold transition ${
                  syllabusPaper === 2
                    ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D]"
                    : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                }`}
              >
                Paper 2 — Indian Context ({subject.syllabus.paper2.length} Units · 250M)
              </button>
            </div>
            <div className="font-mono text-xs text-[#A1A1AA]">
              Click a unit to expand subtopics or jump directly to linked PYQs
            </div>
          </div>

          <div className="space-y-3">
            {activeSyllabusUnits.map((unit) => {
              const isDone = completedUnits.includes(unit.unitCode);
              const isOpen = expandedUnitCodes.has(unit.unitCode);
              const pyqCount = unitPyqCountMap[unit.unitCode] || 0;
              return (
                <article
                  key={unit.unitCode}
                  className={`break-inside-avoid rounded-2xl border transition ${
                    isDone
                      ? "border-emerald-500/40 bg-emerald-500/5"
                      : "border-white/10 bg-[#0d0d0d]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleUnitDone(unit.unitCode)}
                        aria-label={`Mark ${unit.title} completed`}
                        className="mt-1 h-4 w-4 shrink-0 rounded accent-[#D8A63A] print:hidden"
                      />
                      <button
                        type="button"
                        onClick={() => toggleUnitExpand(unit.unitCode)}
                        className="text-left min-w-0 flex-1"
                      >
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="rounded-md border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#F4C95D]">
                            {unit.unitCode}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${
                              unit.weightage === "High"
                                ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                : "border-white/10 bg-white/5 text-[#A1A1AA]"
                            }`}
                          >
                            {unit.weightage} Yield
                          </span>
                          <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#D4D4D8]">
                            GS Overlap: {unit.gsOverlap}
                          </span>
                        </div>
                        <h2
                          className={`text-sm sm:text-base font-bold ${
                            isDone ? "line-through text-[#A1A1AA]" : "text-white"
                          }`}
                        >
                          {unit.title}
                        </h2>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 print:hidden">
                      {pyqCount > 0 && (
                        <button
                          type="button"
                          onClick={() => jumpToUnitPyqs(unit.unitCode, syllabusPaper)}
                          className="rounded-lg border border-[#D8A63A]/35 bg-[#D8A63A]/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#F4C95D] hover:bg-[#D8A63A]/20"
                        >
                          {pyqCount} PYQ{pyqCount > 1 ? "s" : ""} →
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleUnitExpand(unit.unitCode)}
                        className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-[#D4D4D8] hover:text-white"
                      >
                        {isOpen ? "Hide ▲" : "Subtopics ▼"}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-white/10 px-5 py-4 space-y-2">
                      <ul className="space-y-1.5 text-xs sm:text-sm text-[#D4D4D8] list-disc pl-5">
                        {unit.subtopics.map((st, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {st}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: PYQs & FULL MODEL ANSWERS */}
      {activeTab === "pyqs" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {(["all", 1, 2] as const).map((p) => (
              <button
                key={String(p)}
                type="button"
                onClick={() => {
                  setPyqPaperFilter(p);
                  setPyqUnitFilter("all");
                }}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold transition ${
                  pyqPaperFilter === p
                    ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D]"
                    : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                }`}
              >
                {p === "all" ? "Both Papers" : `Paper ${p}`}
              </button>
            ))}

            <select
              value={pyqUnitFilter}
              onChange={(e) => setPyqUnitFilter(e.target.value)}
              aria-label="Filter by syllabus unit"
              className="rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-1.5 font-mono text-[11px] text-white focus:border-[#D8A63A] focus:outline-none"
            >
              <option value="all">All Syllabus Units</option>
              {allUnits
                .filter(
                  (u) =>
                    pyqPaperFilter === "all" ||
                    (pyqPaperFilter === 1
                      ? subject.syllabus.paper1.some((x) => x.unitCode === u.unitCode)
                      : subject.syllabus.paper2.some((x) => x.unitCode === u.unitCode))
                )
                .map((u) => (
                  <option key={u.unitCode} value={u.unitCode}>
                    {u.unitCode} — {u.title}
                  </option>
                ))}
            </select>

            <select
              value={pyqMarksFilter}
              onChange={(e) => setPyqMarksFilter(e.target.value)}
              aria-label="Filter by marks"
              className="rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-1.5 font-mono text-[11px] text-white focus:border-[#D8A63A] focus:outline-none"
            >
              <option value="all">All Marks</option>
              <option value="10">10 Markers</option>
              <option value="15">15 Markers</option>
              <option value="20">20 Markers</option>
            </select>
          </div>

          <div className="font-mono text-xs text-[#A1A1AA]">
            Showing <strong className="text-white">{filteredPyqs.length}</strong> of{" "}
            {subject.pyqs.length} {subject.name} PYQs (all include full written model answers)
          </div>

          {filteredPyqs.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-8 text-center text-sm text-[#A1A1AA]">
              No PYQs match the selected filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPyqs.map((pyq) => {
                const isOpen = expandedPyqIds.has(pyq.id);
                const isDone = practicedPyqs.includes(pyq.id);
                const isBookmarked = bookmarkedPyqs.includes(pyq.id);
                const mode = showAnswerMode[pyq.id] || "answer";
                return (
                  <article
                    key={pyq.id}
                    className={`break-inside-avoid rounded-2xl border p-5 space-y-3 transition ${
                      isDone
                        ? "border-emerald-500/40 bg-emerald-500/5"
                        : "border-white/10 bg-[#0d0d0d] hover:border-[#D8A63A]/35"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                        <span className="rounded-md border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-2 py-0.5 font-bold text-[#F4C95D]">
                          Paper {pyq.paper} · {pyq.year}
                        </span>
                        <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[#D4D4D8]">
                          {pyq.unitCode}: {pyq.unitTitle}
                        </span>
                        <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-bold text-white">
                          {pyq.marks} Marks
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 print:hidden">
                        <button
                          type="button"
                          onClick={() => togglePyqBookmark(pyq.id)}
                          className={`rounded-lg border px-2 py-1 font-mono text-[10px] transition ${
                            isBookmarked
                              ? "border-[#D8A63A] bg-[#D8A63A]/20 text-[#F4C95D]"
                              : "border-white/10 bg-white/5 text-[#A1A1AA] hover:text-white"
                          }`}
                        >
                          {isBookmarked ? "★ Saved" : "☆ Save"}
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePyqPracticed(pyq.id)}
                          className={`rounded-lg border px-2 py-1 font-mono text-[10px] transition ${
                            isDone
                              ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300"
                              : "border-white/10 bg-white/5 text-[#A1A1AA] hover:text-white"
                          }`}
                        >
                          {isDone ? "✓ Practiced" : "Mark Done"}
                        </button>
                      </div>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                      {pyq.question}
                    </h3>

                    <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-[#D4D4D8]">
                      {pyq.thinkersOrCaseStudies.map((th, idx) => (
                        <span
                          key={idx}
                          className="rounded-md border border-white/10 bg-[#0a0a0a] px-2 py-0.5"
                        >
                          📚 {th}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 print:hidden">
                      <button
                        type="button"
                        onClick={() => togglePyqExpand(pyq.id)}
                        className="rounded-xl border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-3.5 py-1.5 font-mono text-xs font-bold text-[#F4C95D] hover:bg-[#D8A63A]/20"
                      >
                        {isOpen ? "Hide Model Answer ▲" : "View Full Model Answer & Framework ▼"}
                      </button>
                    </div>

                    {isOpen && (
                      <div className="mt-2 space-y-4 rounded-2xl border border-[#D8A63A]/25 bg-[#0a0a0a] p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 print:hidden">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setShowAnswerMode((prev) => ({ ...prev, [pyq.id]: "answer" }))
                              }
                              className={`rounded-lg px-3 py-1 font-mono text-xs font-bold ${
                                mode === "answer"
                                  ? "bg-[#D8A63A] text-black"
                                  : "bg-white/5 text-[#D4D4D8]"
                              }`}
                            >
                              📝 Full Written Model Answer
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setShowAnswerMode((prev) => ({ ...prev, [pyq.id]: "framework" }))
                              }
                              className={`rounded-lg px-3 py-1 font-mono text-xs font-bold ${
                                mode === "framework"
                                  ? "bg-[#D8A63A] text-black"
                                  : "bg-white/5 text-[#D4D4D8]"
                              }`}
                            >
                              🧭 Structure Blueprint
                            </button>
                          </div>
                        </div>

                        {mode === "answer" ? (
                          <div className="space-y-1.5 text-xs sm:text-sm text-[#E4E4E7]">
                            {renderFormattedText(pyq.fullModelAnswer)}
                          </div>
                        ) : (
                          <div className="space-y-3 text-xs sm:text-sm text-[#E4E4E7]">
                            <div>
                              <span className="font-mono text-[11px] font-bold uppercase text-[#F4C95D]">
                                1. Introduction
                              </span>
                              <p className="mt-1">{pyq.framework.introduction}</p>
                            </div>
                            <div>
                              <span className="font-mono text-[11px] font-bold uppercase text-[#F4C95D]">
                                2. Core Body Dimensions
                              </span>
                              <ul className="mt-1 space-y-1.5 list-disc pl-5">
                                {pyq.framework.dimensions.map((d, idx) => (
                                  <li key={idx}>{d}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <span className="font-mono text-[11px] font-bold uppercase text-emerald-400">
                                3. Conclusion
                              </span>
                              <p className="mt-1">{pyq.framework.conclusion}</p>
                            </div>
                          </div>
                        )}

                        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 leading-relaxed">
                          <span className="font-mono text-[10px] font-black uppercase tracking-wider text-amber-400">
                            ✏️ Diagram / Visual Scoring Tip:{" "}
                          </span>
                          {pyq.diagramHint}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: THINKERS & ETHNOGRAPHIES */}
      {activeTab === "thinkers" && (
        <section className="space-y-4">
          <div className="font-mono text-xs text-[#A1A1AA]">
            Showing <strong className="text-white">{filteredThinkers.length}</strong> essential{" "}
            {subject.name} thinkers &amp; landmark monographs
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {filteredThinkers.map((t) => (
              <article
                key={t.name}
                className="break-inside-avoid rounded-2xl border border-white/10 bg-[#0d0d0d] p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-white">{t.name}</h3>
                  <span className="rounded-md border border-[#D8A63A]/35 bg-[#D8A63A]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#F4C95D]">
                    {t.school}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#E4E4E7] leading-relaxed">
                  {t.keyConcept}
                </p>
                <p className="font-mono text-[11px] text-[#A1A1AA]">
                  📖 Classic Work: <span className="italic text-[#D4D4D8]">{t.classicWork}</span>
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: BOOKLIST & GS OVERLAP */}
      {activeTab === "books" && (
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
              📚 Minimal Recommended Booklist
            </h2>
            <div className="space-y-3">
              {subject.booklist.map((b, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-4 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white">{b.title}</h3>
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#F4C95D]">
                      {b.paper}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#A1A1AA]">{b.author}</p>
                  <p className="text-xs text-[#D4D4D8]">{b.purpose}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
              🔗 Direct GS Paper Overlap Map
            </h2>
            <div className="space-y-3">
              {subject.gsOverlap.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-1"
                >
                  <div className="font-mono text-xs font-black text-emerald-300">
                    {item.paper}
                  </div>
                  <p className="text-xs sm:text-sm text-[#E4E4E7] leading-relaxed">{item.area}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 5: STRATEGY & SCORING BLUEPRINT */}
      {activeTab === "strategy" && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-5 space-y-2">
            <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
              🧭 Strategic Orientation
            </h2>
            <p className="text-sm text-[#E4E4E7] leading-relaxed">{subject.strategy_notes}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-500/25 bg-[#0d0d0d] p-5 space-y-3">
              <h3 className="font-mono text-xs font-black uppercase tracking-wider text-emerald-300">
                🏆 300+ Answer Writing Rules
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#E4E4E7]">
                {subject.topperTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-400 mt-0.5">✓</span>
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-[#0d0d0d] p-5 space-y-3">
              <h3 className="font-mono text-xs font-black uppercase tracking-wider text-amber-300">
                🎯 High-Yield Exam Priority Zones
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#E4E4E7]">
                {subject.highYieldAreas.map((area, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-400 mt-0.5">★</span>
                    <span className="leading-relaxed">{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
