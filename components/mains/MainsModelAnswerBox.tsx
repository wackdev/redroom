"use client";

export function renderRichModelAnswer(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-1.5" />;
    const parts = line.split(/(\*\*.*?\*\*|\*[^*]+\*)/g).map((part, j) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={j} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return (
          <em key={j} className="italic text-[#F4C95D]/90">
            {part.slice(1, -1)}
          </em>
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

interface MainsModelAnswerBoxProps {
  answer: string;
  wordLimit: number;
  marks: number;
}

export default function MainsModelAnswerBox({
  answer,
  wordLimit,
  marks,
}: MainsModelAnswerBoxProps) {
  return (
    <div className="mt-4 rounded-xl border border-[#D8A63A]/35 bg-[#D8A63A]/[0.06] p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
          📝 Full Written Model Answer ({wordLimit}w target · {marks}M)
        </span>
      </div>
      <div className="space-y-1 text-xs sm:text-[13px] text-[#E4E4E7]">
        {renderRichModelAnswer(answer)}
      </div>
    </div>
  );
}
