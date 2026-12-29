import {
  PYQQuestion,
  PYQAttempt,
  MistakeType,
  WeaknessInsight,
} from "../core/types";
import { calculateAccuracy, safeArray } from "../core/utils";
import { dexieDb } from "../db/dexie";
import {
  ALL_TAXONOMY_SUBJECTS,
  PRELIMS_TAXONOMY_SUBJECTS,
  PRELIMS_2025_PAPER,
  PYQSubject,
  PYQChapter,
  getSubjectByIdOrName,
  getAllChaptersForSubject,
  findChapterById,
} from "../pyq/taxonomy";

import prelims2025Json from "../../data/pyqs/prelims/prelims-2025.json";
import ancientHistoryJson from "../../data/pyqs/prelims/ancient-history.json";
import medievalHistoryJson from "../../data/pyqs/prelims/medieval-history.json";
import artCultureJson from "../../data/pyqs/prelims/art-and-culture.json";
import modernHistoryJson from "../../data/pyqs/prelims/modern-history.json";
import polityJson from "../../data/pyqs/prelims/polity.json";
import indianEconomyJson from "../../data/pyqs/prelims/indian-economy.json";
import geographyJson from "../../data/pyqs/prelims/geography.json";
import environmentEcologyJson from "../../data/pyqs/prelims/environment-and-ecology.json";
import scienceTechJson from "../../data/pyqs/prelims/science-and-technology.json";
import internationalRelationsJson from "../../data/pyqs/prelims/international-relations.json";
import generalKnowledgeJson from "../../data/pyqs/prelims/general-knowledge.json";

// Export taxonomy items directly for consumers
export {
  ALL_TAXONOMY_SUBJECTS,
  PRELIMS_TAXONOMY_SUBJECTS,
  PRELIMS_2025_PAPER,
  getSubjectByIdOrName,
  getAllChaptersForSubject,
  findChapterById,
};
export type { PYQSubject, PYQChapter };

// ============================================================================
// DYNAMIC DATASET (TIED TO 126-CHAPTER TAXONOMY)
// ============================================================================

export const LOCAL_STORAGE_CUSTOM_PYQS_KEY = "redroom_custom_pyqs";

/**
 * Prelims PYQ bank loaded purely from subject-wise JSON files under data/pyqs/prelims/.
 * Ready for clean, deduplicated subject-by-subject ingestion.
 */
const BASELINE_VAULT_QUESTIONS: PYQQuestion[] = [
  ...(prelims2025Json as PYQQuestion[]),
  ...(ancientHistoryJson as PYQQuestion[]),
  ...(medievalHistoryJson as PYQQuestion[]),
  ...(artCultureJson as PYQQuestion[]),
  ...(modernHistoryJson as PYQQuestion[]),
  ...(polityJson as PYQQuestion[]),
  ...(indianEconomyJson as PYQQuestion[]),
  ...(geographyJson as PYQQuestion[]),
  ...(environmentEcologyJson as PYQQuestion[]),
  ...(scienceTechJson as PYQQuestion[]),
  ...(internationalRelationsJson as PYQQuestion[]),
  ...(generalKnowledgeJson as PYQQuestion[]),
];

export const STATIC_PYQ_DATASET: PYQQuestion[] = [...BASELINE_VAULT_QUESTIONS];

export const STATIC_PYQS = STATIC_PYQ_DATASET;

/**
 * Retrieves all stored user questions (IndexedDB + localStorage + Static Baseline).
 */
export async function getStoredPYQs(): Promise<PYQQuestion[]> {
  if (typeof window === "undefined") return STATIC_PYQ_DATASET;

  try {
    const localRaw = localStorage.getItem(LOCAL_STORAGE_CUSTOM_PYQS_KEY);
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Merge user custom with static dataset without duplicating IDs
        const map = new Map<string, PYQQuestion>();
        STATIC_PYQ_DATASET.forEach((q) => map.set(String(q.id), q));
        parsed.forEach((q: PYQQuestion) => map.set(String(q.id), q));
        return Array.from(map.values());
      }
    }
  } catch (e) {
    console.warn("Failed to load custom PYQs from localStorage:", e);
  }

  return STATIC_PYQ_DATASET;
}

/**
 * Saves candidate uploaded PYQs into browser storage.
 */
export async function saveUploadedPYQs(questions: PYQQuestion[]): Promise<number> {
  if (typeof window === "undefined" || !Array.isArray(questions)) return 0;
  try {
    localStorage.setItem(LOCAL_STORAGE_CUSTOM_PYQS_KEY, JSON.stringify(questions));
    return questions.length;
  } catch (e) {
    console.error("Failed to save uploaded PYQs:", e);
    throw e;
  }
}

// ============================================================================
// TAXONOMY HIERARCHY AGGREGATION HELPERS
// ============================================================================

export interface ChapterProgressStat {
  chapterId: string;
  chapterNumber: number;
  chapterName: string;
  pageNumber: number;
  totalQuestions: number;
  attemptedQuestions: number;
  correctCount: number;
  accuracy: number;
  isCompleted: boolean;
}

export interface SubjectProgressSummary {
  subjectId: string;
  subjectName: string;
  icon: string;
  color: string;
  startPage: number;
  totalChapters: number;
  totalQuestions: number;
  attemptedQuestions: number;
  accuracy: number;
  chapters: ChapterProgressStat[];
}

/**
 * Calculates complete chapter-level and subject-level statistics
 * mapped to the WhyNotUPSC 126-chapter hierarchy.
 */
export function getTaxonomyProgressSummary(
  questions: PYQQuestion[],
  attempts: PYQAttempt[]
): SubjectProgressSummary[] {
  const attemptMap = new Map<string, PYQAttempt>();
  safeArray(attempts).forEach((att) => {
    attemptMap.set(String(att.pyqId), att);
  });

  return ALL_TAXONOMY_SUBJECTS.map((subject) => {
    let subjectTotalQ = 0;
    let subjectAttemptedQ = 0;
    let subjectCorrectQ = 0;

    const chapterStats: ChapterProgressStat[] = subject.chapters.map((ch) => {
      // Find matching questions for this chapter
      const matching = questions.filter((q) => {
        const qSubj = (q.subject || "").toLowerCase();
        const qTopic = (q.topic || "").toLowerCase();
        const chName = ch.name.toLowerCase();
        const subjMatch = qSubj === subject.name.toLowerCase() || qSubj === subject.id.toLowerCase();
        const topicMatch = qTopic === chName || qTopic.includes(chName) || chName.includes(qTopic);
        return subjMatch && topicMatch;
      });

      const totalQuestions = matching.length;
      let attemptedQuestions = 0;
      let correctCount = 0;

      matching.forEach((q) => {
        const att = attemptMap.get(String(q.id));
        if (att) {
          attemptedQuestions++;
          if (att.isCorrect) correctCount++;
        }
      });

      const accuracy = calculateAccuracy(correctCount, attemptedQuestions);
      const isCompleted = totalQuestions > 0 && attemptedQuestions >= totalQuestions;

      subjectTotalQ += totalQuestions;
      subjectAttemptedQ += attemptedQuestions;
      subjectCorrectQ += correctCount;

      return {
        chapterId: ch.id,
        chapterNumber: ch.chapterNumber,
        chapterName: ch.name,
        pageNumber: ch.pageNumber,
        totalQuestions,
        attemptedQuestions,
        correctCount,
        accuracy,
        isCompleted,
      };
    });

    const subjectAccuracy = calculateAccuracy(subjectCorrectQ, subjectAttemptedQ);

    return {
      subjectId: subject.id,
      subjectName: subject.name,
      icon: subject.icon,
      color: subject.color,
      startPage: subject.startPage,
      totalChapters: subject.chapters.length,
      totalQuestions: subjectTotalQ,
      attemptedQuestions: subjectAttemptedQ,
      accuracy: subjectAccuracy,
      chapters: chapterStats,
    };
  });
}

// ============================================================================
// DATABASE ATTEMPTS & PROGRESS HELPERS
// ============================================================================

export async function getAllPYQs(): Promise<PYQQuestion[]> {
  return getStoredPYQs();
}

export async function getUserPYQAttempts(userId?: string): Promise<PYQAttempt[]> {
  if (typeof window === "undefined" || !dexieDb) return [];
  try {
    const rawAttempts = userId
      ? await dexieDb.pyq_attempts.where("userId").equals(userId).toArray()
      : await dexieDb.pyq_attempts.toArray();

    return rawAttempts.map((a) => ({
      id: a.id,
      userId: a.userId,
      pyqId: a.pyqId,
      selectedOption: a.selectedOption as "A" | "B" | "C" | "D",
      isCorrect: a.isCorrect,
      timeSpentSeconds: a.timeSpentSeconds,
      mistakeType: (a.mistakeType as MistakeType) || undefined,
      notes: a.notes,
      attemptedAt: a.attemptedAt,
    }));
  } catch (err) {
    console.warn("getUserPYQAttempts error:", err);
    return [];
  }
}

export async function recordPYQAttempt(attempt: PYQAttempt): Promise<void> {
  if (typeof window === "undefined" || !dexieDb) return;
  try {
    await dexieDb.pyq_attempts.add({
      id: attempt.id || `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: attempt.userId || "anonymous",
      pyqId: attempt.pyqId,
      selectedOption: attempt.selectedOption,
      isCorrect: attempt.isCorrect,
      timeSpentSeconds: attempt.timeSpentSeconds || 0,
      mistakeType: attempt.mistakeType,
      notes: attempt.notes,
      attemptedAt: attempt.attemptedAt || new Date().toISOString(),
    });
  } catch (err) {
    console.warn("recordPYQAttempt error:", err);
  }
}

// ============================================================================
// MISTAKE & WEAKNESS ANALYSIS ENGINE
// ============================================================================

export interface MistakeAnalysisSummary {
  totalAttempts: number;
  correctCount: number;
  wrongCount: number;
  overallAccuracy: number;
  mistakeDistribution: Record<MistakeType, number>;
  weakestTopics: WeaknessInsight[];
}

export const MISTAKE_TYPE_LABELS: Record<MistakeType, string> = {
  conceptual_error: "Conceptual Gap / Theory Confusion",
  factual_memory_loss: "Factual / Data Recall Failure",
  misread_question: "Misread Question ('NOT', 'Except', 'Incorrect')",
  extreme_word_trap: "Fell for Extreme Words ('Always', 'All', 'Never')",
  time_pressure: "Rushed under Time Pressure",
  wild_guess: "Uncalculated Wild Guess",
};

export function analyzeUserMistakes(
  attempts: PYQAttempt[],
  questions: PYQQuestion[]
): MistakeAnalysisSummary {
  const safeAttempts = safeArray(attempts);
  const qMap = new Map<string, PYQQuestion>();
  safeArray(questions).forEach((q) => qMap.set(String(q.id), q));

  let correctCount = 0;
  let wrongCount = 0;

  const distribution: Record<MistakeType, number> = {
    conceptual_error: 0,
    factual_memory_loss: 0,
    misread_question: 0,
    extreme_word_trap: 0,
    time_pressure: 0,
    wild_guess: 0,
  };

  const topicStats = new Map<
    string,
    {
      subject: string;
      topic: string;
      correct: number;
      total: number;
      mistakes: MistakeType[];
    }
  >();

  safeAttempts.forEach((attempt) => {
    const q = qMap.get(String(attempt.pyqId));
    const subject = q?.subject || "General";
    const topic = q?.topic || "General";
    const key = `${subject}::${topic}`;

    if (!topicStats.has(key)) {
      topicStats.set(key, {
        subject,
        topic,
        correct: 0,
        total: 0,
        mistakes: [],
      });
    }

    const stat = topicStats.get(key)!;
    stat.total += 1;

    if (attempt.isCorrect) {
      correctCount++;
      stat.correct += 1;
    } else {
      wrongCount++;
      const mType = attempt.mistakeType || "conceptual_error";
      distribution[mType] = (distribution[mType] || 0) + 1;
      stat.mistakes.push(mType);
    }
  });

  const totalAttempts = correctCount + wrongCount;
  const overallAccuracy = calculateAccuracy(correctCount, totalAttempts);

  const weakestTopics: WeaknessInsight[] = [];
  topicStats.forEach((stat) => {
    const acc = calculateAccuracy(stat.correct, stat.total);
    if (stat.total >= 2 && acc < 70) {
      const weaknessScore = Math.round(100 - acc);
      weakestTopics.push({
        subject: stat.subject,
        topic: stat.topic,
        weaknessScore,
        accuracyPercent: acc,
        attemptCount: stat.total,
        recentMistakes: stat.mistakes.slice(-3),
        recommendation: generateRemedialAdvice(stat.topic, stat.mistakes),
      });
    }
  });

  weakestTopics.sort((a, b) => b.weaknessScore - a.weaknessScore);

  return {
    totalAttempts,
    correctCount,
    wrongCount,
    overallAccuracy,
    mistakeDistribution: distribution,
    weakestTopics,
  };
}

function generateRemedialAdvice(topic: string, mistakes: MistakeType[]): string {
  const topMistake = mistakes[mistakes.length - 1];
  switch (topMistake) {
    case "extreme_word_trap":
      return `Target '${topic}' statements containing absolute qualifiers (all, only, invariably). Validate constitutional or statutory exceptions.`;
    case "misread_question":
      return `Double-check whether '${topic}' questions ask for 'INCORRECT' or 'NOT CORRECT' before marking options.`;
    case "factual_memory_loss":
      return `Create active recall flashcards for '${topic}' key articles, sections, numbers, and dates.`;
    default:
      return `Revise basic concepts and NCERT/standard textbook summaries for '${topic}'.`;
  }
}

// ============================================================================
// PRELIMS TRAP & ELIMINATION ENGINE
// ============================================================================

export interface TrapDiagnosis {
  hasTrap: boolean;
  trapType?: "extreme_qualifiers" | "negation_cue" | "data_inversion" | "general";
  label?: string;
  description?: string;
  eliminationTip?: string;
  advice: string;
  suspectOptionIds: string[];
}

export interface EliminationProbabilityState {
  remainingCount: number;
  calculatedProbability: number;
  riskRewardStatus: "Definite" | "Favorable (Take Guess)" | "Neutral" | "High Risk (Skip)";
  expectedValue: number;
}

const EXTREME_WORDS = [
  /\ball\b/i,
  /\balways\b/i,
  /\bnever\b/i,
  /\bonly\b/i,
  /\binvariably\b/i,
  /\bcompletely\b/i,
  /\btotally\b/i,
  /\bany\b/i,
  /\bnone\b/i,
];

export function diagnoseQuestionTraps(question: PYQQuestion): TrapDiagnosis {
  const suspectOptionIds: string[] = [];
  let extremeCount = 0;

  const isNegation =
    /\bnot correct\b/i.test(question.question) ||
    /\bincorrect\b/i.test(question.question) ||
    /\bexcept\b/i.test(question.question);

  question.options.forEach((opt) => {
    const text = opt.text;
    const hasExtreme = EXTREME_WORDS.some((regex) => regex.test(text));
    if (hasExtreme) {
      suspectOptionIds.push(opt.id);
      extremeCount++;
    }
  });

  if (extremeCount > 0) {
    return {
      hasTrap: true,
      trapType: "extreme_qualifiers",
      label: "Extreme Qualifier Trap",
      description: "Options contain absolute linguistic terms ('always', 'all', 'never', 'only').",
      eliminationTip: "In UPSC CSE, absolute qualifiers have an ~80% historical probability of being FALSE.",
      advice: `Extreme qualifiers ('always', 'all', 'never', 'only') detected in option(s) ${suspectOptionIds.join(", ")}. In UPSC CSE, statements with extreme qualifiers have an ~80% historical probability of being FALSE. Check for statutory exceptions.`,
      suspectOptionIds,
    };
  }

  if (isNegation) {
    return {
      hasTrap: true,
      trapType: "negation_cue",
      label: "Negation Cue Detected",
      description: "Question asks for 'NOT correct' or 'INCORRECT'.",
      eliminationTip: "Invert your validation mental model: eliminate statements that are factual truths.",
      advice: "Negation detected ('NOT correct' / 'INCORRECT'). Invert your validation mental model: eliminate statements that are factual truths.",
      suspectOptionIds: [],
    };
  }

  return {
    hasTrap: false,
    label: "Standard Conceptual",
    description: "No extreme linguistic markers found.",
    eliminationTip: "Apply standard syllabus conceptual frameworks.",
    advice: "No obvious linguistic trap keywords detected. Rely on standard conceptual elimination.",
    suspectOptionIds: [],
  };
}

export function calculateEliminationProbability(
  eliminatedOptionIds: Set<string>,
  totalOptionsCount: number = 4
): EliminationProbabilityState {
  const remainingCount = Math.max(1, totalOptionsCount - eliminatedOptionIds.size);
  const calculatedProbability = Math.round((1 / remainingCount) * 100);

  const pCorrect = 1 / remainingCount;
  const pIncorrect = 1 - pCorrect;
  const expectedValue = Math.round((pCorrect * 2.0 - pIncorrect * 0.66) * 100) / 100;

  let riskRewardStatus: EliminationProbabilityState["riskRewardStatus"];
  if (remainingCount === 1) {
    riskRewardStatus = "Definite";
  } else if (remainingCount === 2) {
    riskRewardStatus = "Favorable (Take Guess)";
  } else if (remainingCount === 3) {
    riskRewardStatus = "Neutral";
  } else {
    riskRewardStatus = "High Risk (Skip)";
  }

  return {
    remainingCount,
    calculatedProbability,
    riskRewardStatus,
    expectedValue,
  };
}
