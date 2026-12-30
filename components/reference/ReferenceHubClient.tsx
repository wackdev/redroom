"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import governmentSchemesData from "@/data/reference/government-schemes.json";
import committeesData from "@/data/reference/committees-commissions.json";
import constitutionData from "@/data/reference/constitution-quick-ref.json";
import ncertData from "@/data/reference/ncert-tracker.json";
import staticFactSheetData from "@/data/reference/static-fact-sheet.json";

type MainTab = "schemes" | "committees" | "constitution" | "ncert" | "facts";
type ConstitutionSubTab = "articles" | "schedules" | "amendments" | "judgments";

interface GovernmentScheme {
  name: string;
  ministry: string;
  year: number;
  sector: string;
  target: string;
  fundingType: string;
  keyHighlight: string;
  prelimsTrap: string;
}

interface CommitteeItem {
  name: string;
  year: number;
  domain: string;
  chair: string;
  keyRecommendations: string;
  statusOrImpact: string;
}

interface ScheduleItem {
  num: string;
  subject: string;
}

interface ArticleItem {
  art: string;
  group: string;
  title: string;
}

interface AmendmentItem {
  num: string;
  change: string;
}

interface JudgmentItem {
  case: string;
  principle: string;
}

interface NcertBook {
  id: string;
  subject: string;
  classLevel: string;
  title: string;
  stage: string;
  priority: string;
  keyChapters: string;
}

interface MountainPass {
  pass: string;
  location: string;
  connects: string;
}

interface WorldStrait {
  strait: string;
  connects: string;
  note: string;
}

interface BiosphereReserve {
  name: string;
  state: string;
  unescoMab: string;
}

interface ConfusionPair {
  pair: string;
  diff: string;
}

const schemes = governmentSchemesData as GovernmentScheme[];
const committees = committeesData as CommitteeItem[];
const constitution = constitutionData as {
  schedules: ScheduleItem[];
  articles: ArticleItem[];
  amendments: AmendmentItem[];
  judgments: JudgmentItem[];
};
const ncertBooks = ncertData as NcertBook[];
const factSheet = staticFactSheetData as {
  mountainPasses: MountainPass[];
  worldStraits: WorldStrait[];
  biosphereReserves: BiosphereReserve[];
  confusionPairs: ConfusionPair[];
};

const NCERT_STORAGE_KEY = "whynotupsc_ncert_progress";
const VALID_TABS: MainTab[] = ["schemes", "committees", "constitution", "ncert", "facts"];

export default function ReferenceHubClient() {
  const [activeTab, setActiveTab] = useState<MainTab>("schemes");
  const [constitutionTab, setConstitutionTab] = useState<ConstitutionSubTab>("articles");
  const [searchQuery, setSearchQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState("All");
  const [domainFilter, setDomainFilter] = useState("All");
  const [articleGroupFilter, setArticleGroupFilter] = useState("All");
  const [ncertSubjectFilter, setNcertSubjectFilter] = useState("All");
  const [ncertPriorityFilter, setNcertPriorityFilter] = useState("All");
  const [completedNcert, setCompletedNcert] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as MainTab | null;
      if (tabParam && VALID_TABS.includes(tabParam)) {
        setActiveTab(tabParam);
      }
      const saved = window.localStorage.getItem(NCERT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCompletedNcert(parsed.filter((id): id is string => typeof id === "string"));
        }
      }
    } catch {
      // ignore storage errors in private/restricted browsers
    } finally {
      setHydrated(true);
    }
  }, []);

  const persistNcert = (next: string[]) => {
    setCompletedNcert(next);
    try {
      window.localStorage.setItem(NCERT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const toggleNcertBook = (id: string) => {
    const exists = completedNcert.includes(id);
    const next = exists ? completedNcert.filter((item) => item !== id) : [...completedNcert, id];
    persistNcert(next);
  };

  const resetNcertProgress = () => {
    persistNcert([]);
  };

  const switchTab = (tab: MainTab) => {
    setActiveTab(tab);
    setSearchQuery("");
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore history errors
    }
  };

  const q = searchQuery.trim().toLowerCase();

  const schemeSectors = useMemo(
    () => ["All", ...Array.from(new Set(schemes.map((s) => s.sector))).sort()],
    []
  );
  const committeeDomains = useMemo(
    () => ["All", ...Array.from(new Set(committees.map((c) => c.domain))).sort()],
    []
  );
  const articleGroups = useMemo(
    () => ["All", ...Array.from(new Set(constitution.articles.map((a) => a.group)))],
    []
  );
  const ncertSubjects = useMemo(
    () => ["All", ...Array.from(new Set(ncertBooks.map((b) => b.subject))).sort()],
    []
  );
  const ncertPriorities = useMemo(
    () => ["All", ...Array.from(new Set(ncertBooks.map((b) => b.priority)))],
    []
  );

  const filteredSchemes = useMemo(
    () =>
      schemes.filter((s) => {
        if (sectorFilter !== "All" && s.sector !== sectorFilter) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.ministry.toLowerCase().includes(q) ||
          s.sector.toLowerCase().includes(q) ||
          s.target.toLowerCase().includes(q) ||
          s.fundingType.toLowerCase().includes(q) ||
          s.keyHighlight.toLowerCase().includes(q) ||
          s.prelimsTrap.toLowerCase().includes(q) ||
          String(s.year).includes(q)
        );
      }),
    [q, sectorFilter]
  );

  const filteredCommittees = useMemo(
    () =>
      committees.filter((c) => {
        if (domainFilter !== "All" && c.domain !== domainFilter) return false;
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.domain.toLowerCase().includes(q) ||
          c.chair.toLowerCase().includes(q) ||
          c.keyRecommendations.toLowerCase().includes(q) ||
          c.statusOrImpact.toLowerCase().includes(q) ||
          String(c.year).includes(q)
        );
      }),
    [q, domainFilter]
  );

  const filteredArticles = useMemo(
    () =>
      constitution.articles.filter((a) => {
        if (articleGroupFilter !== "All" && a.group !== articleGroupFilter) return false;
        if (!q) return true;
        return (
          a.art.toLowerCase().includes(q) ||
          a.group.toLowerCase().includes(q) ||
          a.title.toLowerCase().includes(q)
        );
      }),
    [q, articleGroupFilter]
  );

  const filteredSchedules = useMemo(
    () =>
      constitution.schedules.filter(
        (s) => !q || s.num.toLowerCase().includes(q) || s.subject.toLowerCase().includes(q)
      ),
    [q]
  );

  const filteredAmendments = useMemo(
    () =>
      constitution.amendments.filter(
        (a) => !q || a.num.toLowerCase().includes(q) || a.change.toLowerCase().includes(q)
      ),
    [q]
  );

  const filteredJudgments = useMemo(
    () =>
      constitution.judgments.filter(
        (j) => !q || j.case.toLowerCase().includes(q) || j.principle.toLowerCase().includes(q)
      ),
    [q]
  );

  const filteredNcert = useMemo(
    () =>
      ncertBooks.filter((b) => {
        if (ncertSubjectFilter !== "All" && b.subject !== ncertSubjectFilter) return false;
        if (ncertPriorityFilter !== "All" && b.priority !== ncertPriorityFilter) return false;
        if (!q) return true;
        return (
          b.title.toLowerCase().includes(q) ||
          b.subject.toLowerCase().includes(q) ||
          b.classLevel.toLowerCase().includes(q) ||
          b.stage.toLowerCase().includes(q) ||
          b.keyChapters.toLowerCase().includes(q)
        );
      }),
    [q, ncertSubjectFilter, ncertPriorityFilter]
  );

  const filteredPasses = useMemo(
    () =>
      factSheet.mountainPasses.filter(
        (p) =>
          !q ||
          p.pass.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.connects.toLowerCase().includes(q)
      ),
    [q]
  );

  const filteredStraits = useMemo(
    () =>
      factSheet.worldStraits.filter(
        (s) =>
          !q ||
          s.strait.toLowerCase().includes(q) ||
          s.connects.toLowerCase().includes(q) ||
          s.note.toLowerCase().includes(q)
      ),
    [q]
  );

  const filteredReserves = useMemo(
    () =>
      factSheet.biosphereReserves.filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.state.toLowerCase().includes(q) ||
          r.unescoMab.toLowerCase().includes(q)
      ),
    [q]
  );

  const filteredConfusion = useMemo(
    () =>
      factSheet.confusionPairs.filter(
        (c) => !q || c.pair.toLowerCase().includes(q) || c.diff.toLowerCase().includes(q)
      ),
    [q]
  );

  const completedCount = completedNcert.filter((id) =>
    ncertBooks.some((b) => b.id === id)
  ).length;
  const ncertPercent = Math.round((completedCount / ncertBooks.length) * 100);

  const tabs: Array<{ id: MainTab; label: string; icon: string; count: string }> = [
    { id: "schemes", label: "Flagship Schemes", icon: "🏛️", count: String(schemes.length) },
    { id: "committees", label: "Committees", icon: "⚖️", count: String(committees.length) },
    {
      id: "constitution",
      label: "Constitution",
      icon: "📜",
      count: `${constitution.articles.length}+`,
    },
    { id: "ncert", label: "NCERT Tracker", icon: "📚", count: String(ncertBooks.length) },
    {
      id: "facts",
      label: "Static Fact Sheet",
      icon: "🗺️",
      count: String(
        factSheet.mountainPasses.length +
          factSheet.worldStraits.length +
          factSheet.biosphereReserves.length +
          factSheet.confusionPairs.length
      ),
    },
  ];

  const totalFactsMatches =
    filteredPasses.length +
    filteredStraits.length +
    filteredReserves.length +
    filteredConfusion.length;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-3xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="rounded-full border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-3 py-1 font-bold text-[#F4C95D]">
                100% Free High-Yield Compendiums
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[#D4D4D8]">
                Prelims + Mains Quick Revision
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[#D4D4D8]">
                No Sign-in Required
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              UPSC Reference &amp; Schemes Hub
            </h1>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Verified factual compendiums built for zero-coaching revision: flagship central
              government schemes with Prelims traps, landmark committees &amp; commissions,
              Indian Constitution cheat sheet, interactive Class VI–XII NCERT checklist, and
              static geography/economy fact sheets.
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
              href="/pyqs"
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 font-mono text-xs font-bold text-white transition hover:border-[#D8A63A]/40 hover:text-[#F4C95D]"
            >
              Practice PYQs →
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-5">
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-3">
            <div className="font-mono text-lg font-black text-[#F4C95D]">{schemes.length}</div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              Central Schemes
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-3">
            <div className="font-mono text-lg font-black text-[#F4C95D]">{committees.length}</div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              Committees
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-3">
            <div className="font-mono text-lg font-black text-[#F4C95D]">
              {constitution.articles.length} / {constitution.schedules.length}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              Articles / Schedules
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-3">
            <div className="font-mono text-lg font-black text-[#F4C95D]">
              {hydrated ? `${completedCount}/${ncertBooks.length}` : `0/${ncertBooks.length}`}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              NCERTs Read
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-3 col-span-2 sm:col-span-1">
            <div className="font-mono text-lg font-black text-[#F4C95D]">
              {constitution.amendments.length + constitution.judgments.length}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              Amend. &amp; Cases
            </div>
          </div>
        </div>
      </section>

      {/* Main Navigation Tabs + Search */}
      <div className="sticky top-14 z-20 rounded-2xl border border-white/10 bg-[#0a0a0a]/95 p-3 backdrop-blur-xl space-y-3 print:hidden">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Reference Hub Sections">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-mono text-xs font-bold transition ${
                  active
                    ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D]"
                    : "border-white/10 bg-white/[0.03] text-[#D4D4D8] hover:border-white/25 hover:text-white"
                }`}
              >
                <span aria-hidden="true">{tab.icon}</span>
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                    active ? "bg-[#D8A63A]/20 text-[#F4C95D]" : "bg-white/10 text-[#A1A1AA]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#A1A1AA]"
              aria-hidden="true"
            >
              🔍
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === "schemes"
                  ? "Search schemes by name, ministry, year, or Prelims trap..."
                  : activeTab === "committees"
                  ? "Search committees by name, chair, recommendation, or year..."
                  : activeTab === "constitution"
                  ? "Search Articles, Schedules, Amendments, or SC judgments..."
                  : activeTab === "ncert"
                  ? "Search NCERT books by class, subject, title, or chapters..."
                  : "Search mountain passes, straits, biosphere reserves, or confusion pairs..."
              }
              className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] py-2 pl-9 pr-3 text-sm text-white placeholder:text-[#A1A1AA] focus:border-[#D8A63A] focus:outline-none"
            />
          </div>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-[#D4D4D8] hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: GOVERNMENT SCHEMES */}
      {activeTab === "schemes" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {schemeSectors.map((sector) => (
              <button
                key={sector}
                type="button"
                onClick={() => setSectorFilter(sector)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                  sectorFilter === sector
                    ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D] font-bold"
                    : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                }`}
              >
                {sector}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between font-mono text-xs text-[#A1A1AA]">
            <span>
              Showing <strong className="text-white">{filteredSchemes.length}</strong> of{" "}
              {schemes.length} flagship schemes
            </span>
          </div>

          {filteredSchemes.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-8 text-center text-sm text-[#A1A1AA]">
              No government schemes match your filter.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredSchemes.map((scheme) => (
                <article
                  key={scheme.name}
                  className="break-inside-avoid rounded-2xl border border-white/10 bg-[#0d0d0d] p-5 space-y-3 hover:border-[#D8A63A]/40 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base font-bold text-white leading-snug">{scheme.name}</h2>
                    <span className="shrink-0 rounded-lg border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#F4C95D]">
                      {scheme.year}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[#D4D4D8]">
                      {scheme.sector}
                    </span>
                    <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                      {scheme.fundingType}
                    </span>
                  </div>

                  <dl className="space-y-1.5 text-xs text-[#D4D4D8]">
                    <div>
                      <dt className="inline font-mono text-[11px] font-bold text-[#A1A1AA]">
                        Ministry:{" "}
                      </dt>
                      <dd className="inline">{scheme.ministry}</dd>
                    </div>
                    <div>
                      <dt className="inline font-mono text-[11px] font-bold text-[#A1A1AA]">
                        Target:{" "}
                      </dt>
                      <dd className="inline">{scheme.target}</dd>
                    </div>
                    <div className="pt-1 leading-relaxed text-[#E4E4E7]">
                      {scheme.keyHighlight}
                    </div>
                  </dl>

                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 leading-relaxed">
                    <span className="font-mono text-[10px] font-black uppercase tracking-wider text-amber-400">
                      ⚠️ Prelims Trap:{" "}
                    </span>
                    {scheme.prelimsTrap}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: COMMITTEES & COMMISSIONS */}
      {activeTab === "committees" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {committeeDomains.map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => setDomainFilter(domain)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                  domainFilter === domain
                    ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D] font-bold"
                    : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                }`}
              >
                {domain}
              </button>
            ))}
          </div>

          <div className="font-mono text-xs text-[#A1A1AA]">
            Showing <strong className="text-white">{filteredCommittees.length}</strong> of{" "}
            {committees.length} landmark committees &amp; commissions
          </div>

          {filteredCommittees.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-8 text-center text-sm text-[#A1A1AA]">
              No committees match your filter.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredCommittees.map((item) => (
                <article
                  key={`${item.name}-${item.year}`}
                  className="break-inside-avoid rounded-2xl border border-white/10 bg-[#0d0d0d] p-5 space-y-2.5 hover:border-[#D8A63A]/40 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base font-bold text-white leading-snug">{item.name}</h2>
                    <span className="shrink-0 rounded-lg border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#F4C95D]">
                      {item.year}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[#D4D4D8]">
                      {item.domain}
                    </span>
                    <span className="text-[#A1A1AA]">Chair: {item.chair}</span>
                  </div>

                  <p className="text-xs leading-relaxed text-[#E4E4E7]">
                    {item.keyRecommendations}
                  </p>

                  <div className="rounded-xl border border-white/10 bg-[#0a0a0a] px-3 py-2 text-xs text-[#D4D4D8]">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F4C95D]">
                      Impact / Status:{" "}
                    </span>
                    {item.statusOrImpact}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: CONSTITUTION QUICK-REF */}
      {activeTab === "constitution" && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2 print:hidden">
            {(
              [
                { id: "articles", label: "Key Articles", count: constitution.articles.length },
                { id: "schedules", label: "12 Schedules", count: constitution.schedules.length },
                {
                  id: "amendments",
                  label: "Amendments",
                  count: constitution.amendments.length,
                },
                {
                  id: "judgments",
                  label: "SC Judgments",
                  count: constitution.judgments.length,
                },
              ] as Array<{ id: ConstitutionSubTab; label: string; count: number }>
            ).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setConstitutionTab(sub.id)}
                className={`rounded-xl border px-3.5 py-1.5 font-mono text-xs font-bold transition ${
                  constitutionTab === sub.id
                    ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D]"
                    : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                }`}
              >
                {sub.label} ({sub.count})
              </button>
            ))}
          </div>

          {constitutionTab === "articles" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5 print:hidden">
                {articleGroups.map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setArticleGroupFilter(group)}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition ${
                      articleGroupFilter === group
                        ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D] font-bold"
                        : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0d0d]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 bg-[#0a0a0a] font-mono text-[11px] uppercase tracking-wider text-[#F4C95D]">
                    <tr>
                      <th className="px-4 py-3 w-36">Article</th>
                      <th className="px-4 py-3 w-48">Group</th>
                      <th className="px-4 py-3">Core Provision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-xs sm:text-sm">
                    {filteredArticles.map((item) => (
                      <tr key={item.art} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3 font-mono font-bold text-[#F4C95D] whitespace-nowrap">
                          {item.art}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[#A1A1AA] whitespace-nowrap">
                          {item.group}
                        </td>
                        <td className="px-4 py-3 text-[#E4E4E7]">{item.title}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {constitutionTab === "schedules" && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSchedules.map((sch) => (
                <div
                  key={sch.num}
                  className="break-inside-avoid rounded-2xl border border-white/10 bg-[#0d0d0d] p-4 space-y-1.5"
                >
                  <div className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
                    {sch.num} Schedule
                  </div>
                  <p className="text-xs sm:text-sm text-[#E4E4E7] leading-relaxed">
                    {sch.subject}
                  </p>
                </div>
              ))}
            </div>
          )}

          {constitutionTab === "amendments" && (
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0d0d]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-[#0a0a0a] font-mono text-[11px] uppercase tracking-wider text-[#F4C95D]">
                  <tr>
                    <th className="px-4 py-3 w-40">Amendment</th>
                    <th className="px-4 py-3">Key Constitutional Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs sm:text-sm">
                  {filteredAmendments.map((item) => (
                    <tr key={item.num} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-mono font-bold text-[#F4C95D] whitespace-nowrap">
                        {item.num}
                      </td>
                      <td className="px-4 py-3 text-[#E4E4E7]">{item.change}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {constitutionTab === "judgments" && (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredJudgments.map((item) => (
                <article
                  key={item.case}
                  className="break-inside-avoid rounded-2xl border border-white/10 bg-[#0d0d0d] p-4 space-y-1.5"
                >
                  <h3 className="font-mono text-xs font-black text-[#F4C95D]">{item.case}</h3>
                  <p className="text-xs sm:text-sm text-[#E4E4E7] leading-relaxed">
                    {item.principle}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: NCERT TRACKER */}
      {activeTab === "ncert" && (
        <section className="space-y-4">
          {/* Progress Card */}
          <div className="rounded-2xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">
                  Core Class VI–XII NCERT Reading Progress
                </h2>
                <p className="text-xs text-[#A1A1AA]">
                  Saved locally in your browser. Download free official PDFs directly from NCERT.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 print:hidden">
                <a
                  href="https://ncert.nic.in/textbook.php"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-3 py-1.5 font-mono text-xs font-bold text-[#F4C95D] hover:bg-[#D8A63A]/20"
                >
                  Official NCERT Portal ↗
                </a>
                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={resetNcertProgress}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-xs text-[#A1A1AA] hover:text-white"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#D4D4D8]">
                  {completedCount} of {ncertBooks.length} textbooks completed
                </span>
                <span className="font-bold text-[#F4C95D]">{ncertPercent}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#D8A63A] transition-all duration-300"
                  style={{ width: `${ncertPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between print:hidden">
            <div className="flex flex-wrap gap-1.5">
              {ncertSubjects.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setNcertSubjectFilter(sub)}
                  className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                    ncertSubjectFilter === sub
                      ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D] font-bold"
                      : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ncertPriorities.map((prio) => (
                <button
                  key={prio}
                  type="button"
                  onClick={() => setNcertPriorityFilter(prio)}
                  className={`rounded-full border px-3 py-1 font-mono text-[10px] transition ${
                    ncertPriorityFilter === prio
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-300 font-bold"
                      : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  {prio}
                </button>
              ))}
            </div>
          </div>

          {/* Checklist */}
          <div className="grid gap-3 md:grid-cols-2">
            {filteredNcert.map((book) => {
              const checked = completedNcert.includes(book.id);
              return (
                <label
                  key={book.id}
                  className={`break-inside-avoid flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    checked
                      ? "border-emerald-500/40 bg-emerald-500/5"
                      : "border-white/10 bg-[#0d0d0d] hover:border-[#D8A63A]/40"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleNcertBook(book.id)}
                    className="mt-1 h-4 w-4 shrink-0 rounded accent-[#D8A63A]"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-sm font-bold leading-snug ${
                          checked ? "line-through text-[#A1A1AA]" : "text-white"
                        }`}
                      >
                        {book.title}
                      </span>
                      <span className="rounded-md border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#F4C95D]">
                        {book.classLevel}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                      <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[#D4D4D8]">
                        {book.subject}
                      </span>
                      <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[#A1A1AA]">
                        {book.stage}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 font-bold ${
                          book.priority === "Must Read"
                            ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                            : "border-white/10 bg-white/5 text-[#A1A1AA]"
                        }`}
                      >
                        {book.priority}
                      </span>
                    </div>
                    <p className="text-xs text-[#A1A1AA] leading-relaxed">{book.keyChapters}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 5: STATIC FACT SHEET */}
      {activeTab === "facts" && (
        <section className="space-y-6">
          <div className="font-mono text-xs text-[#A1A1AA]">
            Showing <strong className="text-white">{totalFactsMatches}</strong> quick-revision
            entries across 4 static sheets
          </div>

          {/* 1. Mountain Passes */}
          {filteredPasses.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
                🏔️ Major Indian Mountain Passes ({filteredPasses.length})
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0d0d]">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-white/10 bg-[#0a0a0a] font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    <tr>
                      <th className="px-4 py-2.5">Pass</th>
                      <th className="px-4 py-2.5">Location</th>
                      <th className="px-4 py-2.5">Connects</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredPasses.map((p) => (
                      <tr key={p.pass} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-2.5 font-semibold text-white whitespace-nowrap">
                          {p.pass}
                        </td>
                        <td className="px-4 py-2.5 text-[#D4D4D8]">{p.location}</td>
                        <td className="px-4 py-2.5 text-[#A1A1AA]">{p.connects}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2. World Straits */}
          {filteredStraits.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
                🌊 Strategic World Straits &amp; Chokepoints ({filteredStraits.length})
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0d0d]">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-white/10 bg-[#0a0a0a] font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    <tr>
                      <th className="px-4 py-2.5">Strait</th>
                      <th className="px-4 py-2.5">Connects</th>
                      <th className="px-4 py-2.5">Exam Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredStraits.map((s) => (
                      <tr key={s.strait} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-2.5 font-semibold text-white whitespace-nowrap">
                          {s.strait}
                        </td>
                        <td className="px-4 py-2.5 text-[#D4D4D8]">{s.connects}</td>
                        <td className="px-4 py-2.5 text-[#A1A1AA]">{s.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. UNESCO MAB Biosphere Reserves */}
          {filteredReserves.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
                🌿 UNESCO MAB Biosphere Reserves in India ({filteredReserves.length})
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0d0d]">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-white/10 bg-[#0a0a0a] font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                    <tr>
                      <th className="px-4 py-2.5">Reserve</th>
                      <th className="px-4 py-2.5">State(s)</th>
                      <th className="px-4 py-2.5">UNESCO MAB Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredReserves.map((r) => (
                      <tr key={r.name} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-2.5 font-semibold text-white whitespace-nowrap">
                          {r.name}
                        </td>
                        <td className="px-4 py-2.5 text-[#D4D4D8]">{r.state}</td>
                        <td className="px-4 py-2.5 text-[#A1A1AA]">{r.unescoMab}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. Prelims Confusion Pairs */}
          {filteredConfusion.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
                ⚡ High-Yield Prelims Confusion Pairs ({filteredConfusion.length})
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {filteredConfusion.map((item) => (
                  <article
                    key={item.pair}
                    className="break-inside-avoid rounded-2xl border border-amber-500/25 bg-[#0d0d0d] p-4 space-y-1.5"
                  >
                    <h3 className="font-mono text-xs font-black text-[#F4C95D]">{item.pair}</h3>
                    <p className="text-xs sm:text-sm text-[#E4E4E7] leading-relaxed">{item.diff}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {totalFactsMatches === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-8 text-center text-sm text-[#A1A1AA]">
              No static fact entries match your search.
            </div>
          )}
        </section>
      )}
    </div>
  );
}
