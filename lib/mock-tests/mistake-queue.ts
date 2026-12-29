import { MockTest, RevisionItem } from "@/lib/core/types";
import { getDateKey, shiftDateKey } from "@/lib/core/utils";
import { dexieDb } from "@/lib/db/dexie";
import { calculateSM2, calculateUrgencyScore } from "@/lib/revision/spaced-repetition";

export const MISTAKE_BANK_STORAGE_KEY = "redroom_mistake_bank";
export const REVISION_ITEMS_STORAGE_KEY = "redroom_revision_items";
const PYQ_ATTEMPTS_STORAGE_KEY = "redroom_pyq_attempts";

export interface MistakeBankEntry {
  pyqId: string;
  subject: string;
  topic: string;
  status: "wrong" | "skipped";
  wrongCount: number;
  lastMissedAt: string;
}

/**
 * Reads the student's local mistake bank (wrong & skipped questions across mocks).
 */
export function getMistakeBank(): MistakeBankEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(MISTAKE_BANK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MistakeBankEntry[]) : [];
  } catch {
    return [];
  }
}

/**
 * Collects unique retryable PYQ IDs combining both the mock mistake bank
 * and any incorrect attempts logged in /pyqs.
 */
export function getCombinedMistakeIds(): string[] {
  const ids = new Set<string>();
  for (const entry of getMistakeBank()) {
    if (entry?.pyqId) ids.add(String(entry.pyqId));
  }

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(PYQ_ATTEMPTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, { isCorrect?: boolean }>;
        if (parsed && typeof parsed === "object") {
          for (const [pyqId, attempt] of Object.entries(parsed)) {
            if (attempt && attempt.isCorrect === false) {
              ids.add(String(pyqId));
            }
          }
        }
      }
    } catch {}
  }

  return Array.from(ids);
}

/**
 * Records completed mock outcomes into:
 * 1) `redroom_mistake_bank` (wrong/skipped added; answered-correctly cleared on retry)
 * 2) SM-2 revision queue (`redroom_revision_items` + Dexie `revision_items`)
 *
 * Returns how many missed questions were queued into SM-2 Revision and how many were mastered.
 */
export async function syncMockOutcomesToMistakesAndRevision(
  test: MockTest,
  answers: Record<string | number, string>,
  userId = "local-user"
): Promise<{ addedToRevision: number; clearedMistakes: number; mistakeBankCount: number }> {
  if (typeof window === "undefined") {
    return { addedToRevision: 0, clearedMistakes: 0, mistakeBankCount: 0 };
  }

  const today = getDateKey();
  const tomorrow = shiftDateKey(today, 1);
  const nowIso = new Date().toISOString();

  const bankMap = new Map<string, MistakeBankEntry>();
  for (const entry of getMistakeBank()) {
    bankMap.set(String(entry.pyqId), entry);
  }

  let revisionItems: RevisionItem[] = [];
  try {
    const rawRev = localStorage.getItem(REVISION_ITEMS_STORAGE_KEY);
    if (rawRev) {
      const parsed = JSON.parse(rawRev);
      if (Array.isArray(parsed)) revisionItems = parsed;
    }
  } catch {}
  const revMap = new Map<string, RevisionItem>();
  for (const item of revisionItems) {
    revMap.set(String(item.topicId), item);
  }

  let addedToRevision = 0;
  let clearedMistakes = 0;
  const dexieUpdates: RevisionItem[] = [];

  for (const q of test.questionList || []) {
    const qId = String(q.id);
    const chosen = answers[q.id];
    const isSkipped = !chosen;
    const isCorrect = !isSkipped && chosen.toUpperCase() === String(q.answer).toUpperCase();
    const revTopicId = `pyq-${qId}`;

    if (isCorrect) {
      if (bankMap.delete(qId)) {
        clearedMistakes++;
      }
      const existingRev = revMap.get(revTopicId);
      if (existingRev) {
        const sm2 = calculateSM2(
          4,
          existingRev.repetitionCount,
          existingRev.intervalDays,
          existingRev.easeFactor,
          existingRev.upscImportance
        );
        const updatedRev: RevisionItem = {
          ...existingRev,
          repetitionCount: sm2.repetitionCount,
          intervalDays: sm2.intervalDays,
          easeFactor: sm2.easeFactor,
          nextReviewDate: sm2.nextReviewDate,
          urgencyScore: sm2.urgencyScore,
          isOverdue: sm2.isOverdue,
          lastReviewedAt: nowIso,
        };
        revMap.set(revTopicId, updatedRev);
        dexieUpdates.push(updatedRev);
      }
      continue;
    }

    // Wrong or skipped -> add to mistake bank + schedule SM-2 review tomorrow
    const prev = bankMap.get(qId);
    bankMap.set(qId, {
      pyqId: qId,
      subject: q.subject || test.subject || "General Studies",
      topic: q.topic || test.topic || "General",
      status: isSkipped ? "skipped" : "wrong",
      wrongCount: (prev?.wrongCount || 0) + (isSkipped ? 0 : 1),
      lastMissedAt: nowIso,
    });

    const existingRev = revMap.get(revTopicId);
    const topicLabel = q.question.length > 90 ? `${q.question.slice(0, 87)}...` : q.question;
    const importance: "High" | "Medium" | "Low" = isSkipped ? "Medium" : "High";
    const sm2 = calculateSM2(
      isSkipped ? 2 : 1,
      existingRev?.repetitionCount || 0,
      existingRev?.intervalDays || 1,
      existingRev?.easeFactor || 2.5,
      importance
    );

    const revItem: RevisionItem = {
      id: existingRev?.id || `rev-${revTopicId}`,
      userId,
      topicId: revTopicId,
      topicName: `[PYQ ${isSkipped ? "Skipped" : "Missed"}] ${topicLabel}`,
      subject: q.subject || test.subject || "General Studies",
      upscImportance: importance,
      repetitionCount: sm2.repetitionCount,
      easeFactor: sm2.easeFactor,
      intervalDays: sm2.intervalDays,
      lastReviewedAt: nowIso,
      nextReviewDate: isSkipped ? sm2.nextReviewDate : tomorrow,
      urgencyScore: calculateUrgencyScore(isSkipped ? sm2.nextReviewDate : tomorrow, importance),
      isOverdue: false,
    };

    if (!existingRev) addedToRevision++;
    revMap.set(revTopicId, revItem);
    dexieUpdates.push(revItem);
  }

  const nextBank = Array.from(bankMap.values()).sort((a, b) =>
    b.lastMissedAt.localeCompare(a.lastMissedAt)
  );
  const nextRevisions = Array.from(revMap.values());

  try {
    localStorage.setItem(MISTAKE_BANK_STORAGE_KEY, JSON.stringify(nextBank.slice(0, 500)));
    localStorage.setItem(REVISION_ITEMS_STORAGE_KEY, JSON.stringify(nextRevisions));
    if (dexieUpdates.length > 0 && dexieDb) {
      await dexieDb.revision_items.bulkPut(dexieUpdates);
    }
    if (dexieUpdates.length > 0 && userId !== "local-user") {
      void fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ revisionItems: dexieUpdates }),
      }).catch(() => {});
    }
  } catch (err) {
    console.warn("[MistakeQueue] Failed persisting revision updates:", err);
  }

  return {
    addedToRevision,
    clearedMistakes,
    mistakeBankCount: nextBank.length,
  };
}
