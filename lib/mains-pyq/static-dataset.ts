import { MainsPYQQuestion } from "../core/types";
import gs1Bank from "../../data/mains/gs1-bank.json";
import gs2Bank from "../../data/mains/gs2-bank.json";
import gs3Bank from "../../data/mains/gs3-bank.json";
import gs4EssayBank from "../../data/mains/gs4-essay-bank.json";

export const LOCAL_STORAGE_CUSTOM_MAINS_PYQS_KEY = "redroom_mains_pyqs_custom";

/**
 * Comprehensive, original syllabus-aligned Mains GS-1/2/3/4 & Essay bank
 * with structured answer frameworks AND full written model answers.
 * Authored cleanly for WHYNOTUPSC (no copyrighted coaching text).
 * Aspirants can also import custom JSON sets into localStorage.
 */
export const STATIC_MAINS_PYQ_DATASET: MainsPYQQuestion[] = [
  ...(gs1Bank as MainsPYQQuestion[]),
  ...(gs2Bank as MainsPYQQuestion[]),
  ...(gs3Bank as MainsPYQQuestion[]),
  ...(gs4EssayBank as MainsPYQQuestion[]),
];

/**
 * Retrieves candidate uploaded Mains questions from browser storage merged with baseline dataset.
 */
export function getStoredMainsPYQs(): MainsPYQQuestion[] {
  if (typeof window === "undefined") return STATIC_MAINS_PYQ_DATASET;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_CUSTOM_MAINS_PYQS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const map = new Map<string, MainsPYQQuestion>();
        STATIC_MAINS_PYQ_DATASET.forEach((q) => map.set(q.id, q));
        parsed.forEach((q: MainsPYQQuestion) => map.set(q.id, q));
        return Array.from(map.values());
      }
    }
  } catch (err) {
    console.warn("Failed to load custom mains questions from storage:", err);
  }
  return STATIC_MAINS_PYQ_DATASET;
}

/**
 * Saves candidate uploaded Mains questions into browser storage.
 */
export function saveUploadedMainsPYQs(questions: MainsPYQQuestion[]): number {
  if (typeof window === "undefined" || !Array.isArray(questions)) return 0;
  try {
    localStorage.setItem(LOCAL_STORAGE_CUSTOM_MAINS_PYQS_KEY, JSON.stringify(questions));
    return questions.length;
  } catch (err) {
    console.error("Failed to save uploaded mains questions:", err);
    throw err;
  }
}

export function getMainsDatasetStats(): {
  total: number;
  withFullModelAnswer: number;
  byPaper: Record<string, number>;
  years: number[];
} {
  const byPaper: Record<string, number> = {};
  const yearSet = new Set<number>();
  let withFullModelAnswer = 0;

  for (const q of STATIC_MAINS_PYQ_DATASET) {
    byPaper[q.paper] = (byPaper[q.paper] || 0) + 1;
    yearSet.add(q.year);
    if (q.framework?.fullModelAnswer && q.framework.fullModelAnswer.trim().length > 100) {
      withFullModelAnswer++;
    }
  }

  return {
    total: STATIC_MAINS_PYQ_DATASET.length,
    withFullModelAnswer,
    byPaper,
    years: Array.from(yearSet).sort((a, b) => b - a),
  };
}
