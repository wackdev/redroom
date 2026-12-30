"use client";

import { useState } from "react";

interface PYQNoteEditorProps {
  questionId: string;
  initialNote: string;
  isReviseTagged: boolean;
  onSaveNote: (qId: string, note: string) => void;
  onToggleReviseTag: (qId: string) => void;
}

export default function PYQNoteEditor({
  questionId,
  initialNote,
  isReviseTagged,
  onSaveNote,
  onToggleReviseTag,
}: PYQNoteEditorProps) {
  const [open, setOpen] = useState(Boolean(initialNote));
  const [draft, setDraft] = useState(initialNote);
  const [savedFlash, setSavedFlash] = useState(false);

  const handleSave = () => {
    onSaveNote(questionId, draft.trim());
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
  };

  return (
    <div className="mt-3 space-y-2 border-t border-white/10 pt-2.5">
      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
        <button
          type="button"
          onClick={() => onToggleReviseTag(questionId)}
          className={`rounded-lg border px-2.5 py-1 font-bold transition cursor-pointer ${
            isReviseTagged
              ? "border-[#D8A63A] bg-[#D8A63A]/20 text-[#F4C95D]"
              : "border-white/10 bg-white/5 text-[#A1A1AA] hover:border-[#D8A63A]/40 hover:text-white"
          }`}
        >
          {isReviseTagged ? "📌 Revise before Prelims ✓" : "📌 Tag: Revise before Prelims"}
        </button>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-bold text-[#D4D4D8] hover:border-white/30 hover:text-white transition cursor-pointer"
        >
          {open ? "Hide Note" : initialNote ? "Edit Margin Note" : "+ Margin Note"}
        </button>

        {savedFlash && <span className="text-emerald-400 font-bold">Saved ✓</span>}
      </div>

      {open && (
        <div className="flex flex-col sm:flex-row gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder="Write a quick takeaway, Article number, trap clue, or NCERT page ref..."
            className="flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-[#A1A1AA] focus:border-[#D8A63A] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSave}
            className="self-end sm:self-stretch rounded-xl bg-[#D8A63A] px-3.5 py-2 font-mono text-xs font-black text-black hover:bg-[#F4C95D] transition cursor-pointer"
          >
            Save
          </button>
        </div>
      )}
    </div>
  );
}
