"use client";

import { useState } from "react";
import { sound } from "@/lib/audio/sound-engine";
import caseStudiesData from "@/data/ethics-case-studies.json";

interface CaseStudyPreset {
  id: string;
  theme?: string;
  title: string;
  scenario: string;
  stakeholders: {
    primary: string[];
    secondary: string[];
    vulnerable: string[];
  };
  ethicalDilemmas: string[];
  options: {
    title: string;
    description: string;
    merits: string[];
    demerits: string[];
    ethicalFramework: string;
  }[];
  recommendedResolution: string;
}

const PRESET_CASE_STUDIES: CaseStudyPreset[] = caseStudiesData as CaseStudyPreset[];

export default function EthicsDilemmaSimulator() {
  const [selectedCase, setSelectedCase] = useState<CaseStudyPreset>(PRESET_CASE_STUDIES[0]);
  const [activeTab, setActiveTab] = useState<"stakeholders" | "dilemmas" | "options" | "resolution">(
    "stakeholders"
  );
  const [userSelectedOption, setUserSelectedOption] = useState<number | null>(null);
  const currentIndex = PRESET_CASE_STUDIES.findIndex((c) => c.id === selectedCase.id);

  const selectByIndex = (idx: number) => {
    const next = PRESET_CASE_STUDIES[(idx + PRESET_CASE_STUDIES.length) % PRESET_CASE_STUDIES.length];
    if (next) {
      setSelectedCase(next);
      setUserSelectedOption(null);
      sound.playHover();
    }
  };

  return (
    <div className="flex flex-col rounded-3xl border border-white/10 bg-[#0d0d0d] p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-5 gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-pink-400 animate-pulse" />
            <span className="font-mono text-[10px] font-black uppercase tracking-widest text-pink-400">
              GS-4 ETHICS IN ACTION // {PRESET_CASE_STUDIES.length} CASE STUDIES
            </span>
            {selectedCase.theme && (
              <span className="rounded-full border border-[#D8A63A]/30 bg-[#D8A63A]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#F4C95D]">
                {selectedCase.theme}
              </span>
            )}
          </div>
          <h2 className="mt-1 font-mono text-lg font-bold text-white">
            Administrative Dilemma Simulator
          </h2>
          <p className="text-xs text-[#A1A1AA]">
            Case {currentIndex + 1} of {PRESET_CASE_STUDIES.length} · Stakeholder mapping, conflicting values, and constitutional resolution.
          </p>
        </div>

        {/* Case Study Selector + Prev/Next */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => selectByIndex(currentIndex - 1)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-[#E4E4E7] hover:border-[#D8A63A]/50 cursor-pointer"
          >
            ← Prev
          </button>
          <select
            aria-label="Select ethics case study"
            value={selectedCase.id}
            onChange={(e) => {
              const found = PRESET_CASE_STUDIES.find((c) => c.id === e.target.value);
              if (found) {
                setSelectedCase(found);
                setUserSelectedOption(null);
                sound.playHover();
              }
            }}
            className="max-w-[260px] sm:max-w-[320px] rounded-xl border border-white/10 bg-black/60 px-3.5 py-2 font-mono text-xs text-white focus:border-[#D8A63A] focus:outline-none"
          >
            {PRESET_CASE_STUDIES.map((c, idx) => (
              <option key={c.id} value={c.id}>
                {idx + 1}. {c.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => selectByIndex(currentIndex + 1)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-[#E4E4E7] hover:border-[#D8A63A]/50 cursor-pointer"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Case Scenario Narrative */}
      <div className="mt-5 rounded-2xl border border-pink-500/20 bg-pink-500/5 p-4">
        <span className="font-mono text-[10px] font-black uppercase tracking-wider text-pink-300 block mb-1">
          📜 SCENARIO BRIEFING
        </span>
        <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-sans">
          {selectedCase.scenario}
        </p>
      </div>

      {/* Interactive Tabs */}
      <div className="mt-6 flex border-b border-white/10 font-mono text-xs">
        <button
          onClick={() => {
            setActiveTab("stakeholders");
            sound.playHover();
          }}
          className={`px-4 py-2.5 font-bold transition border-b-2 ${
            activeTab === "stakeholders"
              ? "border-[#D8A63A] text-[#F4C95D]"
              : "border-transparent text-[#8C8C8C] hover:text-white"
          }`}
        >
          👥 Stakeholder Matrix
        </button>
        <button
          onClick={() => {
            setActiveTab("dilemmas");
            sound.playHover();
          }}
          className={`px-4 py-2.5 font-bold transition border-b-2 ${
            activeTab === "dilemmas"
              ? "border-[#D8A63A] text-[#F4C95D]"
              : "border-transparent text-[#8C8C8C] hover:text-white"
          }`}
        >
          ⚖️ Core Ethical Dilemmas
        </button>
        <button
          onClick={() => {
            setActiveTab("options");
            sound.playHover();
          }}
          className={`px-4 py-2.5 font-bold transition border-b-2 ${
            activeTab === "options"
              ? "border-[#D8A63A] text-[#F4C95D]"
              : "border-transparent text-[#8C8C8C] hover:text-white"
          }`}
        >
          🎯 Options Analysis
        </button>
        <button
          onClick={() => {
            setActiveTab("resolution");
            sound.playHover();
          }}
          className={`px-4 py-2.5 font-bold transition border-b-2 ${
            activeTab === "resolution"
              ? "border-[#D8A63A] text-[#F4C95D]"
              : "border-transparent text-[#8C8C8C] hover:text-white"
          }`}
        >
          🏆 Master Course of Action
        </button>
      </div>

      {/* Tab Panels */}
      <div className="mt-5">
        {/* 1. STAKEHOLDERS */}
        {activeTab === "stakeholders" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 font-sans text-xs">
            <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <span className="font-mono text-xs font-bold text-[#F4C95D] block mb-2">
                🏛️ Primary Stakeholders
              </span>
              <ul className="space-y-1.5 text-white/80 list-disc pl-4">
                {selectedCase.stakeholders.primary.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <span className="font-mono text-xs font-bold text-blue-300 block mb-2">
                👥 Secondary Stakeholders
              </span>
              <ul className="space-y-1.5 text-white/80 list-disc pl-4">
                {selectedCase.stakeholders.secondary.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <span className="font-mono text-xs font-bold text-amber-400 block mb-2">
                🛡️ Vulnerable Groups
              </span>
              <ul className="space-y-1.5 text-white/80 list-disc pl-4">
                {selectedCase.stakeholders.vulnerable.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* 2. ETHICAL DILEMMAS */}
        {activeTab === "dilemmas" && (
          <div className="space-y-3 font-sans text-xs">
            {selectedCase.ethicalDilemmas.map((dilemma, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/40 p-4"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-pink-500/20 font-mono text-xs font-bold text-pink-300">
                  {idx + 1}
                </span>
                <span className="text-sm font-semibold text-white">{dilemma}</span>
              </div>
            ))}
          </div>
        )}

        {/* 3. OPTIONS */}
        {activeTab === "options" && (
          <div className="space-y-4 font-sans text-xs">
            {selectedCase.options.map((opt, oIdx) => (
              <div
                key={oIdx}
                onClick={() => {
                  setUserSelectedOption(oIdx);
                  sound.playLock();
                }}
                className={`cursor-pointer rounded-2xl border p-5 transition ${
                  userSelectedOption === oIdx
                    ? "border-[#D8A63A] bg-[#D8A63A]/10 shadow-lg"
                    : "border-white/10 bg-black/40 hover:border-white/20"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-mono text-sm font-bold text-white">{opt.title}</h4>
                  <span className="font-mono text-[10px] font-bold text-[#F4C95D]">
                    {opt.ethicalFramework}
                  </span>
                </div>
                <p className="mt-1.5 text-white/80">{opt.description}</p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                    <strong className="text-emerald-400 block mb-1">✓ Merits:</strong>
                    <ul className="list-disc pl-4 space-y-0.5 text-white/70">
                      {opt.merits.map((m, mIdx) => (
                        <li key={mIdx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                    <strong className="text-red-400 block mb-1">✕ Demerits:</strong>
                    <ul className="list-disc pl-4 space-y-0.5 text-white/70">
                      {opt.demerits.map((d, dIdx) => (
                        <li key={dIdx}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 4. MASTER RESOLUTION */}
        {activeTab === "resolution" && (
          <div className="rounded-2xl border border-[#D8A63A]/40 bg-gradient-to-b from-[#1c1507] to-[#0d0d0d] p-6 shadow-xl font-sans">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">🏆</span>
              <h3 className="font-mono text-sm font-black uppercase tracking-wider text-[#F4C95D]">
                Recommended UPSC Administrative Resolution
              </h3>
            </div>
            <p className="text-sm text-white/95 leading-relaxed">
              {selectedCase.recommendedResolution}
            </p>

            <div className="mt-5 border-t border-white/10 pt-4 font-mono text-xs text-[#8C8C8C] flex flex-wrap gap-4">
              <span>🏛️ 2nd ARC 4th Report Alignment: <strong>Ethics in Governance</strong></span>
              <span>📜 Constitutional Anchor: <strong>Articles 14, 19, 21, 25</strong></span>
              <span>⚖️ Nolan Committee Principles: <strong>Integrity, Objectivity, Leadership</strong></span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
