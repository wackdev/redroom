"use client";

import { MistakeType, NoteItem, PYQQuestion } from "@/lib/core/types";
import { safeArray } from "@/lib/core/utils";
import {
  MISTAKE_TYPE_LABELS,
  calculateEliminationProbability,
  diagnoseQuestionTraps,
} from "@/lib/study/pyq-client";
import { findRelatedNotesForPrelims } from "@/lib/study/notes-engine";
import PYQStudyReferenceCard from "@/components/pyq/PYQStudyReferenceCard";
import PYQNoteEditor from "@/components/pyq/PYQNoteEditor";

export interface PYQAttemptState {
  selectedOption: string;
  isRevealed: boolean;
  isCorrect: boolean;
  mistakeType?: MistakeType;
  attemptedAt?: string;
}

interface PYQQuestionCardProps {
  q: PYQQuestion;
  index: number;
  isActive: boolean;
  isDone: boolean;
  isBookmarked: boolean;
  isReviseTagged: boolean;
  personalNote: string;
  attempt?: PYQAttemptState;
  isExpanded: boolean;
  isTrapExpanded: boolean;
  eliminatedIds: string[];
  userVaultNotes: NoteItem[];
  noteSaveLabel?: string;
  onFocusCard: () => void;
  onOpenNotes: () => void;
  onSaveToNotes: (q: PYQQuestion) => void;
  onToggleBookmark: (qId: number | string) => void;
  onToggleCompleted: (qId: number | string) => void;
  onToggleTrap: (qId: number | string) => void;
  onSelectOption: (q: PYQQuestion, optId: string) => void;
  onToggleEliminate: (qId: number | string, optId: string) => void;
  onToggleExplanation: (qId: number | string) => void;
  onTagMistake: (qId: number | string, mistakeType: MistakeType) => void;
  onSavePersonalNote: (qId: string, note: string) => void;
  onToggleReviseTag: (qId: string) => void;
}

export default function PYQQuestionCard({
  q,
  index,
  isActive,
  isDone,
  isBookmarked,
  isReviseTagged,
  personalNote,
  attempt,
  isExpanded,
  isTrapExpanded,
  eliminatedIds,
  userVaultNotes,
  noteSaveLabel,
  onFocusCard,
  onOpenNotes,
  onSaveToNotes,
  onToggleBookmark,
  onToggleCompleted,
  onToggleTrap,
  onSelectOption,
  onToggleEliminate,
  onToggleExplanation,
  onTagMistake,
  onSavePersonalNote,
  onToggleReviseTag,
}: PYQQuestionCardProps) {
  const strId = String(q.id);
  const hasAttempted = Boolean(attempt?.isRevealed);
  const isCorrect = attempt?.selectedOption === q.correctAnswer;
  const qEliminated = new Set(eliminatedIds);
  const elimState = calculateEliminationProbability(qEliminated, safeArray(q.options).length);
  const trapInfo = diagnoseQuestionTraps(q);
  const linkedNotes = findRelatedNotesForPrelims(q, userVaultNotes, 2);

  return (
    <article
      data-pyq-index={index}
      onClick={onFocusCard}
      className={`rounded-2xl border p-5 transition-all ${
        isActive
          ? "border-[#D8A63A] ring-1 ring-[#D8A63A]/40 bg-[#0d0d0d]"
          : isDone
          ? "border-emerald-500/30 bg-emerald-500/[0.02]"
          : "border-white/10 bg-[#0a0a0a] hover:border-[#D8A63A]/40"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-xs font-black font-mono text-[#F4C95D]">
            {index + 1}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono">
              <span className="rounded-full bg-[#D8A63A]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#F4C95D] border border-[#D8A63A]/30">
                {q.subject}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/90">
                {q.year}
              </span>
              {q.topic && (
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-[#A1A1AA]">
                  {q.topic}
                </span>
              )}
              {q.important && (
                <span className="text-[10px] font-bold text-amber-300">⭐ High Yield</span>
              )}
              {isReviseTagged && (
                <span className="rounded-full bg-[#D8A63A]/20 border border-[#D8A63A]/40 px-2 py-0.5 text-[10px] font-bold text-[#F4C95D]">
                  📌 Revise
                </span>
              )}
              {trapInfo.hasTrap && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleTrap(q.id);
                  }}
                  className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition cursor-pointer"
                >
                  ⚠️ {trapInfo.label} {isTrapExpanded ? "▲" : "▼"}
                </button>
              )}
              {isDone && (
                <span className="text-[10px] font-bold text-emerald-400">✓ Solved</span>
              )}
            </div>

            <h3 className="mt-2.5 whitespace-pre-line text-sm font-semibold leading-relaxed text-white/95 sm:text-base font-sans">
              {q.question}
            </h3>

            {linkedNotes.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                <span className="text-[#A1A1AA]">🔗 Linked Notes:</span>
                {linkedNotes.map(({ note: n }) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={onOpenNotes}
                    className="rounded bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 text-purple-300 hover:bg-purple-500/20 transition cursor-pointer"
                  >
                    {n.title.length > 28 ? `${n.title.slice(0, 28)}...` : n.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 self-end sm:self-start">
          <button
            type="button"
            onClick={() => onSaveToNotes(q)}
            title="Save question to Notes Vault"
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold font-mono transition flex items-center gap-1 cursor-pointer ${
              noteSaveLabel
                ? "border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold"
                : "border-purple-500/30 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20"
            }`}
          >
            <span>📝</span>
            <span>{noteSaveLabel || "Save to Notes"}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(q.id)}
            aria-label={isBookmarked ? "Remove bookmark" : "Bookmark question"}
            title={isBookmarked ? "Remove Bookmark (B)" : "Bookmark Question (B)"}
            className={`rounded-xl border px-2.5 py-1.5 text-xs transition cursor-pointer ${
              isBookmarked
                ? "border-amber-500/40 bg-amber-500/20 text-amber-300"
                : "border-white/10 bg-white/5 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
            }`}
          >
            {isBookmarked ? "★" : "☆"}
          </button>

          <button
            type="button"
            onClick={() => onToggleCompleted(q.id)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold font-mono transition cursor-pointer ${
              isDone
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-white/10 bg-white/5 text-[#D4D4D8] hover:bg-white/10"
            }`}
          >
            {isDone ? "✓ Done" : "Mark"}
          </button>
        </div>
      </div>

      {/* TRAP ANALYSIS BANNER */}
      {trapInfo.hasTrap && isTrapExpanded && (
        <div className="mt-3.5 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-950/30 to-[#1e1308] p-4 text-xs space-y-1.5 shadow-lg">
          <div className="flex items-center gap-2 text-amber-300 font-bold">
            <span>🔎 UPSC Trap Radar:</span>
            <span>{trapInfo.label}</span>
          </div>
          <p className="text-white/85 leading-relaxed">{trapInfo.description}</p>
          <p className="text-amber-200 font-semibold pt-1">
            🎯 <strong>Elimination Rule:</strong> {trapInfo.eliminationTip}
          </p>
        </div>
      )}

      {/* ELIMINATION PROBABILITY HUD */}
      {qEliminated.size > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-pink-500/30 bg-pink-500/10 px-4 py-2.5 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-sm">🎯</span>
            <span className="font-bold text-pink-300">Elimination Odds:</span>
            <span className="font-semibold text-white">
              {elimState.remainingCount} options left ({elimState.calculatedProbability}% probability)
            </span>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
              elimState.riskRewardStatus.includes("Favorable")
                ? "bg-emerald-500/20 text-emerald-300"
                : elimState.riskRewardStatus.includes("Definite")
                ? "bg-[#D8A63A]/20 text-[#F4C95D]"
                : "bg-white/10 text-[#E4E4E7]"
            }`}
          >
            {elimState.riskRewardStatus}
          </span>
        </div>
      )}

      {/* OPTIONS WITH STRIKE-THROUGH TOOL */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {safeArray(q.options).map((opt) => {
          const isSelected = attempt?.selectedOption === opt.id;
          const isAnswer = q.correctAnswer === opt.id;
          const isOptionEliminated = qEliminated.has(opt.id);

          let optStyle =
            "border-white/10 bg-black/20 hover:border-[#D8A63A]/40 hover:bg-white/5 text-white/90";

          if (hasAttempted) {
            if (isAnswer) {
              optStyle =
                "border-emerald-500 bg-emerald-500/20 text-emerald-200 font-bold shadow-[0_0_12px_rgba(16,185,129,0.2)]";
            } else if (isSelected && !isAnswer) {
              optStyle = "border-red-500 bg-red-500/20 text-red-200";
            } else {
              optStyle = "border-white/5 bg-black/10 text-[#A1A1AA]";
            }
          } else if (isOptionEliminated) {
            optStyle = "border-white/5 bg-black/40 text-[#A1A1AA] line-through opacity-50";
          }

          return (
            <div key={`opt-wrap-${strId}-${opt.id}`} className="relative flex items-center group">
              <button
                type="button"
                onClick={() => onSelectOption(q, opt.id)}
                className={`flex flex-1 items-start gap-3 rounded-xl border p-3 text-left transition-all text-xs sm:text-sm cursor-pointer ${optStyle}`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 text-xs font-bold font-mono uppercase">
                  {opt.id}
                </span>
                <span className="pt-0.5 leading-snug pr-12">{opt.text}</span>
              </button>

              {!hasAttempted && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleEliminate(q.id, opt.id);
                  }}
                  title={isOptionEliminated ? "Restore Option" : "Eliminate Option (Strike)"}
                  className={`absolute right-2 top-2.5 rounded-lg px-2 py-1 text-[10px] font-bold transition font-mono cursor-pointer ${
                    isOptionEliminated
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30"
                      : "bg-white/5 text-[#A1A1AA] border border-white/10 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/30 opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
                  }`}
                >
                  {isOptionEliminated ? "✓" : "✕"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* EXPLANATION / OFFICIAL STUDY SOURCES ACCORDION */}
      {isExpanded && (
        <div
          className={`mt-4 rounded-xl border p-4 text-xs sm:text-sm leading-relaxed ${
            hasAttempted
              ? isCorrect
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
                : "border-red-500/30 bg-red-500/10 text-red-100"
              : "border-[#D8A63A]/20 bg-[#D8A63A]/5 text-[#F4C95D]"
          }`}
        >
          <div className="flex items-center justify-between font-mono">
            <span className="font-extrabold text-xs uppercase tracking-wider text-[#F4C95D]">
              {hasAttempted
                ? isCorrect
                  ? "✓ Correct (+2.00)"
                  : "✕ Incorrect (-0.66)"
                : q.explanation?.trim()
                ? "Official Solution"
                : "Official Key & Study Sources"}
            </span>
            <span className="font-bold text-white">
              Correct Option:{" "}
              <span className="text-emerald-300 font-black uppercase">{q.correctAnswer}</span>
            </span>
          </div>

          {q.explanation?.trim() ? (
            <p className="mt-2 text-white/90 leading-relaxed border-t border-white/10 pt-2 font-sans">
              {q.explanation}
            </p>
          ) : (
            <div className="border-t border-white/10 pt-1">
              <PYQStudyReferenceCard
                subject={q.subject}
                topic={q.topic}
                correctAnswer={q.correctAnswer}
              />
            </div>
          )}

          {q.superHint && (
            <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-amber-200">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400 font-mono">
                <span>💡</span>
                <span>WHYNOTUPSC SUPER HINT</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-amber-100/90 font-sans">
                {q.superHint}
              </p>
            </div>
          )}

          {q.extraEdge && (
            <div className="mt-2.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-3 text-cyan-200">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-400 font-mono">
                <span>⚡</span>
                <span>HIGH-YIELD CONTEXT</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-cyan-100/90 font-sans">
                {q.extraEdge}
              </p>
            </div>
          )}

          {hasAttempted && !isCorrect && (
            <div className="mt-3 border-t border-red-500/20 pt-2 font-mono">
              <p className="text-[10px] font-bold uppercase tracking-wider text-pink-300">
                Tag Your Mistake for Diagnostics:
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {(Object.keys(MISTAKE_TYPE_LABELS) as MistakeType[]).map((mKey) => (
                  <button
                    key={mKey}
                    type="button"
                    onClick={() => onTagMistake(q.id, mKey)}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold transition cursor-pointer ${
                      attempt?.mistakeType === mKey
                        ? "bg-pink-600 text-white shadow"
                        : "bg-black/40 text-[#D4D4D8] hover:bg-black/60"
                    }`}
                  >
                    {MISTAKE_TYPE_LABELS[mKey]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!isExpanded && (
        <button
          type="button"
          onClick={() => onToggleExplanation(q.id)}
          className="mt-3 text-[11px] font-semibold font-mono text-[#F4C95D] hover:underline transition cursor-pointer"
        >
          Show Official Answer Key &amp; Sources ▼
        </button>
      )}

      <PYQNoteEditor
        questionId={strId}
        initialNote={personalNote}
        isReviseTagged={isReviseTagged}
        onSaveNote={onSavePersonalNote}
        onToggleReviseTag={onToggleReviseTag}
      />
    </article>
  );
}
