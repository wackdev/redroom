"use client";

import React, { useState } from "react";
import AppUniversalHeader from "@/components/AppUniversalHeader";
import EthicsDilemmaSimulator from "@/components/EthicsDilemmaSimulator";
import QuotesVault from "@/components/QuotesVault";
import AuthGuard from "@/components/auth/AuthGuard";
import { sound } from "@/lib/audio/sound-engine";
import { trackActivityEvent } from "@/lib/brain/activity-events";
import ethicsGlossary from "@/data/ethics-glossary-thinkers.json";

export default function EthicsPage() {
  const [activeTab, setActiveTab] = useState<"case-studies" | "quotes-frameworks">("case-studies");
  const [frameworksSubTab, setFrameworksSubTab] = useState<"frameworks" | "quotes" | "glossary">("quotes");

  const ethicalFrameworks = [
    {
      name: "Deontological Ethics (Kant)",
      principle: "Categorical Imperative & Duty for Duty's Sake",
      upscUsage: "Public officials must adhere to duty, truthfulness, and non-instrumental treatment of citizens regardless of consequences.",
      anchor: "Articles 14, 21, Prevention of Corruption Act",
    },
    {
      name: "Utilitarianism (Bentham & Mill)",
      principle: "Greatest Happiness of the Greatest Number",
      upscUsage: "Resource allocation, public health interventions, disaster relief prioritization.",
      anchor: "Directive Principles of State Policy (Part IV)",
    },
    {
      name: "Virtue Ethics (Aristotle)",
      principle: "Golden Mean & Moral Excellence (Phronesis / Practical Wisdom)",
      upscUsage: "Balancing empathy and objectivity in bureaucratic decision-making.",
      anchor: "Nolan Committee Principles: Selflessness, Integrity, Objectivity, Accountability, Openness, Honesty, Leadership",
    },
    {
      name: "Rawlsian Justice (John Rawls)",
      principle: "Veil of Ignorance & Difference Principle",
      upscUsage: "Affirmative action, tribal development, welfare safety nets for the most disadvantaged.",
      anchor: "Article 46, Scheduled Tribes & Traditional Forest Dwellers Act",
    },
    {
      name: "Gandhian Talisman & Sarvodaya",
      principle: "Recall the face of the poorest and the weakest man you may have seen...",
      upscUsage: "Ultimate moral litmus test when assessing whether any policy step will lead to Swaraj for the hungry and spiritually starving millions.",
      anchor: "Antyodaya, Trusteeship, Gram Swaraj",
    },
  ];

  return (
    <AuthGuard allowGuest>
      <main className="min-h-screen bg-[#040406] text-[#F5F5F5] font-sans selection:bg-[#D8A63A] selection:text-black">
        <AppUniversalHeader moduleName="Ethics, Integrity & Aptitude Lab" moduleBadge="GS-4 MASTER SUITE" />

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
          {/* HEADER ROW */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="font-mono text-[11px] font-black uppercase tracking-[0.25em] text-[#F4C95D]">
                GS PAPER-4 DECISION MATRIX
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Ethics Case Studies &amp; Stakeholder Mapping
              </h1>
              <p className="text-xs text-[#A1A1AA] mt-1 font-sans">
                15 original bureaucratic dilemmas, Nolan 7 principles, Gandhi&apos;s 7 Sins, glossary, and 325+ thinkers vault.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-white/5 p-1 rounded-2xl border border-white/10">
              <button
                onClick={() => {
                  sound.playSelect();
                  setActiveTab("case-studies");
                }}
                className={`px-4 py-2 rounded-xl font-mono text-xs font-bold transition cursor-pointer ${
                  activeTab === "case-studies"
                    ? "bg-[#D8A63A] text-black shadow-lg"
                    : "text-white/70 hover:text-white"
                }`}
              >
                ⚖️ Case Studies (15)
              </button>
              <button
                onClick={() => {
                  sound.playSelect();
                  setActiveTab("quotes-frameworks");
                  void trackActivityEvent("MAINS_ANSWER_SUBMITTED", { type: "ETHICS_REFERENCE" });
                }}
                className={`px-4 py-2 rounded-xl font-mono text-xs font-bold transition cursor-pointer ${
                  activeTab === "quotes-frameworks"
                    ? "bg-[#D8A63A] text-black shadow-lg"
                    : "text-white/70 hover:text-white"
                }`}
              >
                📜 Frameworks, Glossary &amp; Quotes
              </button>
            </div>
          </div>

          {activeTab === "case-studies" ? (
            <EthicsDilemmaSimulator />
          ) : (
            <div className="space-y-6">
              {/* SUB-TAB SELECTOR */}
              <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
                <button
                  onClick={() => {
                    sound.playSelect();
                    setFrameworksSubTab("quotes");
                  }}
                  className={`px-4 py-2 rounded-xl font-mono text-xs font-bold transition cursor-pointer ${
                    frameworksSubTab === "quotes"
                      ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                      : "bg-white/5 text-white/70 hover:text-white"
                  }`}
                >
                  📜 325+ Quotes &amp; Thinkers
                </button>
                <button
                  onClick={() => {
                    sound.playSelect();
                    setFrameworksSubTab("frameworks");
                  }}
                  className={`px-4 py-2 rounded-xl font-mono text-xs font-bold transition cursor-pointer ${
                    frameworksSubTab === "frameworks"
                      ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                      : "bg-white/5 text-white/70 hover:text-white"
                  }`}
                >
                  🏛️ Classical Philosophies
                </button>
                <button
                  onClick={() => {
                    sound.playSelect();
                    setFrameworksSubTab("glossary");
                  }}
                  className={`px-4 py-2 rounded-xl font-mono text-xs font-bold transition cursor-pointer ${
                    frameworksSubTab === "glossary"
                      ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                      : "bg-white/5 text-white/70 hover:text-white"
                  }`}
                >
                  📘 Nolan, 7 Sins &amp; Glossary
                </button>
              </div>

              {frameworksSubTab === "quotes" ? (
                <QuotesVault initialTheme="Ethics & Integrity" initialPaper="GS-4" />
              ) : frameworksSubTab === "glossary" ? (
                <div className="space-y-6">
                  <section className="rounded-3xl border border-[#D8A63A]/25 bg-[#0d0d0d] p-6 space-y-4">
                    <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
                      Nolan Committee — 7 Principles of Public Life
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {ethicsGlossary.nolanPrinciples.map((p) => (
                        <div key={p.name} className="rounded-2xl border border-white/10 bg-black/40 p-3.5">
                          <p className="font-mono text-xs font-black text-white">{p.name}</p>
                          <p className="mt-1 text-xs text-[#D4D4D8] leading-relaxed">{p.summary}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-3xl border border-pink-500/25 bg-[#0d0d0d] p-6 space-y-3">
                    <h2 className="font-mono text-xs font-black uppercase tracking-wider text-pink-300">
                      Mahatma Gandhi&apos;s Seven Social Sins
                    </h2>
                    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-xs text-[#E4E4E7]">
                      {ethicsGlossary.gandhiSevenSins.map((sin) => (
                        <li key={sin} className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-mono">
                          • {sin}
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="rounded-3xl border border-white/10 bg-[#0d0d0d] p-6 space-y-4">
                    <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
                      Core GS-4 Terminology Glossary
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {ethicsGlossary.glossary.map((g) => (
                        <div key={g.term} className="rounded-2xl border border-white/10 bg-black/40 p-4">
                          <p className="font-mono text-xs font-black text-amber-300">{g.term}</p>
                          <p className="mt-1.5 text-xs text-[#D4D4D8] leading-relaxed">{g.definition}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {ethicalFrameworks.map((fw, idx) => (
                    <div
                      key={idx}
                      className="rounded-3xl border border-white/10 bg-[#0d0d0d] p-6 shadow-xl space-y-3 flex flex-col justify-between"
                    >
                      <div>
                        <span className="font-mono text-[10px] font-black uppercase tracking-wider text-[#F4C95D] bg-[#D8A63A]/10 px-2 py-0.5 rounded-full border border-[#D8A63A]/20">
                          Framework #{idx + 1}
                        </span>
                        <h3 className="text-base font-black text-white mt-2">{fw.name}</h3>
                        <p className="font-mono text-xs text-[#D4D4D8] mt-1 italic">{fw.principle}</p>
                        <p className="text-xs text-white/85 mt-3 leading-relaxed font-sans">{fw.upscUsage}</p>
                      </div>

                      <div className="mt-4 border-t border-white/5 pt-3 font-mono text-[11px] text-amber-300/90">
                        <span>Constitutional Anchor:</span>
                        <p className="text-[#A1A1AA] text-[10px] mt-0.5">{fw.anchor}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </AuthGuard>
  );
}
