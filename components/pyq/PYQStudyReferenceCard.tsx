"use client";

import { getStudyReferencesForSubject } from "@/lib/pyq/study-references";

interface PYQStudyReferenceCardProps {
  subject?: string;
  topic?: string;
  correctAnswer?: string;
}

export default function PYQStudyReferenceCard({
  subject,
  topic,
  correctAnswer,
}: PYQStudyReferenceCardProps) {
  const ref = getStudyReferencesForSubject(subject, topic);

  return (
    <div className="mt-3 rounded-2xl border border-[#D8A63A]/25 bg-[#D8A63A]/[0.06] p-3.5 text-xs space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-black uppercase tracking-wider text-[#F4C95D]">
          Official Study Sources · No Coaching Notes Needed
        </span>
        {correctAnswer && (
          <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
            Official Key: ({correctAnswer})
          </span>
        )}
      </div>

      <div>
        <p className="text-[11px] font-bold text-white/80">Recommended NCERT Reading:</p>
        <ul className="mt-1 list-disc list-inside space-y-0.5 text-[11px] text-white/70">
          {ref.primaryNcerts.map((book) => (
            <li key={book}>{book}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {ref.officialLinks.map((link) => (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 text-[10px] font-mono text-white/80 hover:border-[#D8A63A]/50 hover:text-[#F4C95D] transition"
          >
            {link.label} ↗
          </a>
        ))}
      </div>

      <p className="text-[11px] text-white/55 italic">Tip: {ref.tip}</p>
    </div>
  );
}
