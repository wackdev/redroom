"use client";

import { DIRECTIVE_GUIDELINES } from "@/lib/mains-pyq/diagram-engine";

interface MainsDirectiveGuideDrawerProps {
  onClose: () => void;
}

export default function MainsDirectiveGuideDrawer({
  onClose,
}: MainsDirectiveGuideDrawerProps) {
  const directives = Object.values(DIRECTIVE_GUIDELINES);

  return (
    <section className="mb-6 rounded-3xl border border-[#D8A63A]/35 bg-[#0d0d0d] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
            📖 UPSC Mains Directive Words Cheat Sheet ({directives.length} Core Directives)
          </h3>
          <p className="text-xs text-[#A1A1AA]">
            Match your intro, body balance, and conclusion directly to the question&apos;s tail word
            to earn 1–1.5 extra marks per answer.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-white/10 px-2.5 py-1 font-mono text-xs text-[#D4D4D8] hover:text-white"
        >
          Close ✕
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {directives.map((g) => (
          <article
            key={g.directive}
            className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-4 space-y-1.5 text-xs"
          >
            <div className="font-mono text-xs font-black text-[#F4C95D]">{g.directive}</div>
            <p className="text-[#E4E4E7] leading-relaxed">{g.meaning}</p>
            <p className="text-[#A1A1AA]">
              <strong className="text-[#D4D4D8]">Flow:</strong> {g.structureRecommendation}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
