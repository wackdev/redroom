import { MockTest, MockTestQuestion, PYQQuestion } from "@/lib/core/types";

export type DynamicMockMode = "full_mock" | "year" | "subject" | "quick" | "retry";

export interface DynamicMockRequest {
  mode: DynamicMockMode;
  subject?: string;
  chapter?: string;
  year?: number;
  difficulty?: "All" | "Easy" | "Medium" | "Hard";
  count?: number;
  questionIds?: Array<string | number>;
  title?: string;
  shuffle?: boolean;
}

export interface DynamicSubjectCatalogItem {
  subject: string;
  count: number;
  chapters: Array<{ name: string; count: number }>;
}

export interface DynamicYearCatalogItem {
  year: number;
  count: number;
  recommendedDurationMinutes: number;
}

export interface DynamicMockCatalog {
  totalQuestions: number;
  subjects: DynamicSubjectCatalogItem[];
  years: DynamicYearCatalogItem[];
  difficulties: Array<{ difficulty: string; count: number }>;
}

/**
 * Detects the UPSC Prelims question style without copying any publisher metadata.
 */
export function detectQuestionPattern(questionText: string): string {
  const lower = (questionText || "").toLowerCase();
  if (lower.includes("how many of the") || lower.includes("how many pairs")) {
    return "Pair / Count Matching";
  }
  if (lower.includes("statement-i") || lower.includes("statement 1:")) {
    return "Statement I & II";
  }
  if (lower.includes("consider the following") || /\n\s*1\.\s+/.test(questionText)) {
    return "Multi-Statement Analysis";
  }
  if (lower.includes("match list") || lower.includes("pair")) {
    return "Matching / Chronology";
  }
  return "Direct Conceptual";
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function toMockTestQuestion(q: PYQQuestion): MockTestQuestion {
  const normalizedOptions = (q.options || []).map((opt, idx) => {
    const letter = String(opt.key || opt.id || String.fromCharCode(65 + idx))
      .trim()
      .toUpperCase()
      .slice(0, 1) as "A" | "B" | "C" | "D";
    return {
      id: letter,
      key: letter,
      text: String(opt.text || ""),
    };
  });

  const answer = String(q.correctAnswer || "")
    .trim()
    .toUpperCase()
    .slice(0, 1) as "A" | "B" | "C" | "D";

  return {
    id: String(q.id),
    question: q.question,
    options: normalizedOptions,
    answer,
    explanation: q.explanation || "",
    subject: q.subject,
    topic: q.topic,
    syllabusSubtopic: `${q.year} · ${q.topic || q.subject}`,
    patternType: detectQuestionPattern(q.question),
    difficulty: q.difficulty || "Medium",
  };
}

/**
 * Generates lightweight catalog metadata from the server-side PYQ bank.
 * Safe to CDN-cache (zero user-specific fields).
 */
export function getDynamicMockCatalog(questions: PYQQuestion[]): DynamicMockCatalog {
  const subjectMap = new Map<string, Map<string, number>>();
  const subjectTotals = new Map<string, number>();
  const yearMap = new Map<number, number>();
  const diffMap = new Map<string, number>();

  for (const q of questions) {
    const subj = q.subject || "General Studies";
    subjectTotals.set(subj, (subjectTotals.get(subj) || 0) + 1);

    if (!subjectMap.has(subj)) {
      subjectMap.set(subj, new Map<string, number>());
    }
    const chMap = subjectMap.get(subj)!;
    const topic = q.topic || "General";
    chMap.set(topic, (chMap.get(topic) || 0) + 1);

    const yr = Number(q.year);
    if (Number.isInteger(yr) && yr >= 1990 && yr <= 2100) {
      yearMap.set(yr, (yearMap.get(yr) || 0) + 1);
    }

    const diff = q.difficulty || "Medium";
    diffMap.set(diff, (diffMap.get(diff) || 0) + 1);
  }

  const subjects: DynamicSubjectCatalogItem[] = Array.from(subjectTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([subject, count]) => ({
      subject,
      count,
      chapters: Array.from((subjectMap.get(subject) || new Map()).entries())
        .sort((a, b) => b[1] - a[1])
        .map(([name, chCount]) => ({ name, count: chCount })),
    }));

  const years: DynamicYearCatalogItem[] = Array.from(yearMap.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, count]) => ({
      year,
      count,
      recommendedDurationMinutes: Math.max(10, Math.round(count * 1.2)),
    }));

  const difficulties = Array.from(diffMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([difficulty, count]) => ({ difficulty, count }));

  return {
    totalQuestions: questions.length,
    subjects,
    years,
    difficulties,
  };
}

/**
 * Samples questions proportionally across subjects for a balanced UPSC GS-1 full mock.
 */
function sampleBalancedQuestions(questions: PYQQuestion[], targetCount: number): PYQQuestion[] {
  if (questions.length <= targetCount) return shuffleArray(questions);

  const bySubject = new Map<string, PYQQuestion[]>();
  for (const q of questions) {
    const key = q.subject || "General";
    if (!bySubject.has(key)) bySubject.set(key, []);
    bySubject.get(key)!.push(q);
  }

  const total = questions.length;
  const picked: PYQQuestion[] = [];
  const usedIds = new Set<string>();

  const subjectEntries = Array.from(bySubject.entries()).map(([subj, list]) => ({
    subj,
    pool: shuffleArray(list),
    quota: Math.max(1, Math.round((list.length / total) * targetCount)),
  }));

  for (const entry of subjectEntries) {
    const take = entry.pool.slice(0, entry.quota);
    for (const q of take) {
      if (picked.length < targetCount && !usedIds.has(String(q.id))) {
        picked.push(q);
        usedIds.add(String(q.id));
      }
    }
  }

  if (picked.length < targetCount) {
    const leftovers = shuffleArray(questions.filter((q) => !usedIds.has(String(q.id))));
    for (const q of leftovers) {
      if (picked.length >= targetCount) break;
      picked.push(q);
      usedIds.add(String(q.id));
    }
  }

  return shuffleArray(picked).slice(0, targetCount);
}

/**
 * Builds a ready-to-run MockTest directly from the verified Prelims PYQ dataset.
 */
export function buildDynamicMockTest(
  questions: PYQQuestion[],
  req: DynamicMockRequest
): MockTest | null {
  if (!Array.isArray(questions) || questions.length === 0) return null;

  let selected: PYQQuestion[] = [];
  let title = req.title || "Dynamic Prelims Mock Test";
  let subject = req.subject || "Full GS Paper-I";
  let topic = "Mixed Prelims PYQs";
  let duration = 30;
  let testId = `DYN-${req.mode.toUpperCase()}-${Date.now()}`;
  let description = "";

  const shouldShuffle = req.shuffle !== false;

  if (req.mode === "full_mock") {
    const target = Math.min(req.count || 100, questions.length);
    selected = sampleBalancedQuestions(questions, target);
    title = req.title || `Full GS Paper-I Simulation (${selected.length} PYQs)`;
    subject = "Full GS Paper-I";
    topic = "Balanced Multi-Subject Prelims Simulation";
    duration = selected.length === 100 ? 120 : Math.max(15, Math.round(selected.length * 1.2));
    description = `Balanced UPSC CSE Prelims simulation sampled proportionally across all populated subjects (+2.0 / -0.66 marking).`;
  } else if (req.mode === "quick") {
    const target = Math.min(req.count || 25, questions.length);
    selected = sampleBalancedQuestions(questions, target);
    title = req.title || `Quick Diagnostic Drill (${selected.length} PYQs)`;
    subject = "Mixed GS-1";
    topic = "High-Speed Multi-Subject Drill";
    duration = Math.max(10, Math.round(selected.length * 1.2));
    description = `Fast ${selected.length}-question mixed drill drawn from verified Prelims PYQs.`;
  } else if (req.mode === "year") {
    const yr = Number(req.year);
    if (!Number.isInteger(yr)) return null;
    const pool = questions.filter((q) => Number(q.year) === yr);
    if (pool.length === 0) return null;
    selected = shouldShuffle ? shuffleArray(pool) : [...pool];
    title = req.title || `UPSC CSE Prelims ${yr} Paper (${selected.length} PYQs)`;
    subject = "Yearly PYQ Paper";
    topic = `Official Prelims ${yr} Set`;
    duration = Math.max(15, Math.round(selected.length * 1.2));
    testId = `DYN-YEAR-${yr}-${Date.now()}`;
    description = `All ${selected.length} available verified Prelims questions from ${yr} with authentic negative marking.`;
  } else if (req.mode === "subject") {
    let pool = [...questions];
    if (req.subject && req.subject !== "All Subjects") {
      const targetSubj = req.subject.toLowerCase();
      pool = pool.filter((q) => q.subject.toLowerCase() === targetSubj);
      subject = req.subject;
    }
    if (req.chapter && req.chapter !== "All Chapters" && req.chapter !== "All Topics") {
      const targetCh = req.chapter.toLowerCase();
      pool = pool.filter(
        (q) =>
          (q.topic || "").toLowerCase() === targetCh ||
          (q.subtopic || "").toLowerCase() === targetCh
      );
      topic = req.chapter;
    } else {
      topic = `${subject} Sectional Mock`;
    }
    if (req.difficulty && req.difficulty !== "All") {
      const targetDiff = req.difficulty.toLowerCase();
      pool = pool.filter((q) => (q.difficulty || "Medium").toLowerCase() === targetDiff);
    }
    if (pool.length === 0) return null;

    const target = Math.min(req.count || 25, pool.length);
    selected = (shouldShuffle ? shuffleArray(pool) : [...pool]).slice(0, target);
    title = req.title || `${subject} Sectional (${selected.length} PYQs)`;
    duration = Math.max(10, Math.round(selected.length * 1.2));
    testId = `DYN-SUBJ-${subject.replace(/[^A-Za-z0-9]+/g, "-").toUpperCase()}-${Date.now()}`;
    description = `Targeted ${subject} sectional mock${req.difficulty && req.difficulty !== "All" ? ` (${req.difficulty})` : ""} drawn from verified Prelims PYQs.`;
  } else if (req.mode === "retry") {
    const idSet = new Set((req.questionIds || []).map((id) => String(id)));
    if (idSet.size === 0) return null;
    const pool = questions.filter((q) => idSet.has(String(q.id)));
    if (pool.length === 0) return null;
    const target = Math.min(req.count || 50, pool.length);
    selected = (shouldShuffle ? shuffleArray(pool) : pool).slice(0, target);
    title = req.title || `Mistake-Retry Drill (${selected.length} Missed PYQs)`;
    subject = "Mistake Retry";
    topic = "Wrong & Skipped Questions Recovery";
    duration = Math.max(10, Math.round(selected.length * 1.2));
    testId = `DYN-RETRY-${Date.now()}`;
    description = `Focused recovery test containing ${selected.length} questions you previously got wrong or skipped.`;
  }

  if (selected.length === 0) return null;

  const questionList = selected.map(toMockTestQuestion);
  return {
    id: testId,
    title,
    subject,
    moduleTitle: title,
    curriculum: "UPSC Civil Services Examination (CSE)",
    stage: "Preliminary Examination (GS Paper-I)",
    topic,
    questions: questionList.length,
    duration,
    description,
    marksPerQuestion: 2,
    negativeMarking: 0.66,
    difficulty:
      req.difficulty && req.difficulty !== "All"
        ? req.difficulty
        : req.mode === "full_mock"
        ? "UPSC Standard"
        : "Mixed",
    questionList,
  };
}
