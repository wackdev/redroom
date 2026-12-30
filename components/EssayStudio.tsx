"use client";

import React, { useState, useMemo } from "react";
import { sound } from "@/lib/audio/sound-engine";
import essayBlueprintsData from "@/data/essay-blueprints.json";
import { getQuotesForEssayTopic } from "@/lib/knowledge/quotes-engine";
import { UPSCQuote } from "@/lib/knowledge/datasets/quotes-dataset";

interface EssayFramework {
  id: string;
  topic: string;
  themeCategory: "Philosophical" | "Societal" | "Governance & Tech" | "Environmental & Global";
  quoteOrPrompt: string;
  anecdoteHook: {
    title: string;
    narrative: string;
    connectionToTheme: string;
  };
  dimensions360: {
    dimension: string;
    perspective: string;
    realWorldExamples: string[];
  }[];
  counterNuance: {
    critique: string;
    reconciliation: string;
  };
  forwardLookingConclusion: {
    philosophicalSynthesis: string;
    constitutionalAndGlobalAnchors: string;
  };
}

const ESSAY_BLUEPRINT_BANK: EssayFramework[] = essayBlueprintsData as EssayFramework[];
const ESSAY_CATEGORIES = [
  "All",
  "Philosophical",
  "Societal",
  "Governance & Tech",
  "Environmental & Global",
] as const;

export default function EssayStudio() {
  const [selectedEssay, setSelectedEssay] = useState<EssayFramework>(ESSAY_BLUEPRINT_BANK[0]);
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedQuoteId, setCopiedQuoteId] = useState<string | null>(null);

  const filteredEssays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ESSAY_BLUEPRINT_BANK.filter((e) => {
      if (categoryFilter !== "All" && e.themeCategory !== categoryFilter) return false;
      if (!q) return true;
      return `${e.topic} ${e.quoteOrPrompt} ${e.themeCategory}`.toLowerCase().includes(q);
    });
  }, [categoryFilter, searchQuery]);

  const recommendedQuotes = useMemo(() => {
    return getQuotesForEssayTopic(selectedEssay.topic + " " + selectedEssay.quoteOrPrompt, 3);
  }, [selectedEssay]);

  const handleCopyQuote = (q: UPSCQuote) => {
    sound.playSelect();
    const formatted = `"${q.quote}" — ${q.author} [UPSC Mains: ${q.coreConcept}]`;
    navigator.clipboard.writeText(formatted);
    setCopiedQuoteId(q.id);
    setTimeout(() => setCopiedQuoteId(null), 2000);
  };

  const handleCopyFramework = () => {
    sound.playClick();
    const text = `📝 UPSC ESSAY ARCHITECTURE BLUEPRINT
Title: "${selectedEssay.quoteOrPrompt}"
Theme: ${selectedEssay.themeCategory}

1. ANECDOTAL HOOK:
${selectedEssay.anecdoteHook.title}
${selectedEssay.anecdoteHook.narrative}
Hook Connection: ${selectedEssay.anecdoteHook.connectionToTheme}

2. 360° MULTI-DIMENSIONAL MATRIX:
${selectedEssay.dimensions360
  .map(
    (d) =>
      `• ${d.dimension}\n  Perspective: ${d.perspective}\n  Examples: ${d.realWorldExamples.join(
        ", "
      )}`
  )
  .join("\n\n")}

3. CRITIQUE & NUANCED RECONCILIATION:
Critique: ${selectedEssay.counterNuance.critique}
Synthesis: ${selectedEssay.counterNuance.reconciliation}

4. FORWARD-LOOKING CONCLUSION:
${selectedEssay.forwardLookingConclusion.philosophicalSynthesis}
Constitutional Anchor: ${selectedEssay.forwardLookingConclusion.constitutionalAndGlobalAnchors}`;

    navigator.clipboard.writeText(text);
    alert("✓ Complete 1,200-Word Essay Blueprint copied to clipboard!");
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-[#080511] p-5 shadow-2xl backdrop-blur-2xl">
      {/* HEADER */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500/20 text-sm">
              ✍️
            </span>
            <h2 className="font-mono text-base font-black tracking-wide text-white sm:text-lg">
              UPSC Essay Blueprint Studio ({ESSAY_BLUEPRINT_BANK.length} Topics)
            </h2>
          </div>
          <p className="text-xs text-[#A1A1AA]">
            Deconstruct philosophical &amp; GS-themed prompts into 1,000–1,200 word structured blueprints.
          </p>
        </div>

        <button
          onClick={handleCopyFramework}
          className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-1.5 font-mono text-xs font-bold text-amber-300 hover:bg-amber-500/20 transition shadow-lg shadow-amber-950/40 cursor-pointer"
        >
          <span>📋</span>
          <span>Copy Blueprint</span>
        </button>
      </div>

      {/* CATEGORY FILTER & SEARCH */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {ESSAY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-xl border px-3 py-1.5 font-mono text-[11px] font-bold transition cursor-pointer ${
                categoryFilter === cat
                  ? "border-amber-500 bg-amber-500/20 text-amber-200"
                  : "border-white/10 bg-white/[0.02] text-[#A1A1AA] hover:text-white"
              }`}
            >
              {cat} ({cat === "All" ? ESSAY_BLUEPRINT_BANK.length : ESSAY_BLUEPRINT_BANK.filter((e) => e.themeCategory === cat).length})
            </button>
          ))}
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search essay themes..."
          className="min-w-[200px] rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white placeholder:text-[#A1A1AA] focus:border-amber-500 focus:outline-none"
        />
      </div>

      {/* ESSAY SELECTOR GRID */}
      <div className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 max-h-64 overflow-y-auto pr-1">
        {filteredEssays.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => {
              sound.playClick();
              setSelectedEssay(e);
            }}
            className={`rounded-2xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
              selectedEssay.id === e.id
                ? "border-amber-500 bg-amber-500/20 text-white shadow-lg shadow-amber-950/40"
                : "border-white/10 bg-white/[0.02] text-[#D4D4D8] hover:bg-white/[0.05] hover:text-white"
            }`}
          >
            <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-400">
              {e.themeCategory}
            </span>
            <span className="text-xs font-bold line-clamp-1">{e.topic}</span>
            <span className="text-[11px] text-[#A1A1AA] line-clamp-1">{e.quoteOrPrompt}</span>
          </button>
        ))}
      </div>

      {/* ESSAY ARCHITECTURE MATRIX */}
      <div className="space-y-6">
        {/* 1. ANECDOTAL HOOK */}
        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/10 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
              SECTION 1: INTRODUCTORY HOOK (~150 Words)
            </span>
            <span className="text-xs font-mono text-white/50">Historical Anecdote</span>
          </div>
          <h3 className="text-sm font-bold text-white">{selectedEssay.anecdoteHook.title}</h3>
          <p className="text-xs text-white/80 leading-relaxed italic">
            "{selectedEssay.anecdoteHook.narrative}"
          </p>
          <div className="rounded-xl border border-white/5 bg-black/40 p-3 text-xs text-amber-200/90">
            <span className="font-bold text-amber-300">🔗 Thesis Connection: </span>
            {selectedEssay.anecdoteHook.connectionToTheme}
          </div>
        </div>

        {/* 2. 360° MULTI-DIMENSIONAL MATRIX */}
        <div className="space-y-3">
          <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold text-purple-300">
            SECTION 2: 360° MULTI-DIMENSIONAL ANALYSIS (~700 Words)
          </span>

          <div className="grid gap-3 sm:grid-cols-2">
            {selectedEssay.dimensions360.map((dim, i) => (
              <div
                key={i}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-2 hover:bg-white/[0.04] transition"
              >
                <h4 className="text-xs font-bold text-purple-300">{dim.dimension}</h4>
                <p className="text-xs text-white/80 leading-relaxed">{dim.perspective}</p>
                <div className="rounded-xl bg-black/40 p-2 text-[11px] text-white/60">
                  <span className="font-semibold text-white/80">Case Studies / Citations: </span>
                  {dim.realWorldExamples.join(" • ")}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. COUNTER-NUANCE & SYNTHESIS */}
        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <div className="rounded-2xl border border-pink-500/30 bg-pink-950/10 p-4 space-y-1.5">
            <span className="font-bold text-pink-300">⚡ Counter-Perspective / Critique:</span>
            <p className="text-white/80 leading-relaxed">{selectedEssay.counterNuance.critique}</p>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/10 p-4 space-y-1.5">
            <span className="font-bold text-emerald-300">✨ Dialectical Synthesis:</span>
            <p className="text-white/80 leading-relaxed">{selectedEssay.counterNuance.reconciliation}</p>
          </div>
        </div>

        {/* 4. FORWARD-LOOKING CONCLUSION */}
        <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/10 p-5 space-y-2 text-xs">
          <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300">
            SECTION 4: FORWARD-LOOKING CONCLUSION (~150 Words)
          </span>
          <p className="text-white/90 leading-relaxed">
            {selectedEssay.forwardLookingConclusion.philosophicalSynthesis}
          </p>
          <div className="rounded-xl bg-black/40 p-3 text-cyan-200">
            <span className="font-bold text-cyan-300">🏛️ Constitutional & Civilizational Anchor: </span>
            {selectedEssay.forwardLookingConclusion.constitutionalAndGlobalAnchors}
          </div>
        </div>

        {/* 5. RECOMMENDED QUOTE HOOKS (FROM 300+ MASTER QUOTES) */}
        {recommendedQuotes.length > 0 && (
          <div className="rounded-2xl border border-amber-500/20 bg-[#0b0816] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <span>📜</span>
                <span>Recommended Quote Hooks for this Theme</span>
              </span>
              <span className="font-mono text-[10px] text-white/40">From Master Bank</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recommendedQuotes.map((q) => (
                <div
                  key={q.id}
                  className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-2 flex flex-col justify-between hover:border-amber-400/30 transition"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-serif italic text-white/90 leading-snug">
                      &ldquo;{q.quote}&rdquo;
                    </p>
                    <p className="text-[11px] font-bold text-amber-300">— {q.author}</p>
                    <p className="text-[10px] font-mono text-white/50">{q.coreConcept}</p>
                  </div>
                  <button
                    onClick={() => handleCopyQuote(q)}
                    className="w-full py-1 rounded-lg text-[10px] font-mono font-bold bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 transition"
                  >
                    {copiedQuoteId === q.id ? "✓ Copied!" : "📋 Copy Hook"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
