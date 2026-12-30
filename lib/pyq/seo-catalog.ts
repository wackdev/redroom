import { PYQQuestion } from "@/lib/core/types";
import { STATIC_PYQ_DATASET } from "@/lib/study/pyq-engine";

export interface SeoSubjectSummary {
  slug: string;
  name: string;
  count: number;
  years: number[];
}

export interface SeoYearSummary {
  year: number;
  count: number;
  subjects: Array<{ name: string; count: number }>;
}

export function slugifySubject(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getSeoSubjects(): SeoSubjectSummary[] {
  const map = new Map<string, { name: string; count: number; years: Set<number> }>();
  for (const q of STATIC_PYQ_DATASET) {
    const name = (q.subject || "").trim();
    if (!name) continue;
    const slug = slugifySubject(name);
    if (!map.has(slug)) {
      map.set(slug, { name, count: 0, years: new Set() });
    }
    const entry = map.get(slug)!;
    entry.count += 1;
    if (typeof q.year === "number" && q.year > 1970) {
      entry.years.add(q.year);
    }
  }
  return Array.from(map.entries())
    .map(([slug, data]) => ({
      slug,
      name: data.name,
      count: data.count,
      years: Array.from(data.years).sort((a, b) => b - a),
    }))
    .sort((a, b) => b.count - a.count);
}

export function getSeoYears(): SeoYearSummary[] {
  const map = new Map<number, { count: number; subjects: Map<string, number> }>();
  for (const q of STATIC_PYQ_DATASET) {
    if (typeof q.year !== "number" || q.year < 1970) continue;
    if (!map.has(q.year)) {
      map.set(q.year, { count: 0, subjects: new Map() });
    }
    const entry = map.get(q.year)!;
    entry.count += 1;
    const subj = (q.subject || "General Studies").trim();
    entry.subjects.set(subj, (entry.subjects.get(subj) || 0) + 1);
  }
  return Array.from(map.entries())
    .map(([year, data]) => ({
      year,
      count: data.count,
      subjects: Array.from(data.subjects.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
    }))
    .sort((a, b) => b.year - a.year);
}

export function getQuestionsBySubjectSlug(slug: string): {
  summary: SeoSubjectSummary | null;
  questions: PYQQuestion[];
} {
  const summary = getSeoSubjects().find((s) => s.slug === slug) || null;
  if (!summary) return { summary: null, questions: [] };
  const questions = STATIC_PYQ_DATASET.filter(
    (q) => slugifySubject(q.subject || "") === slug
  ).sort((a, b) => (b.year || 0) - (a.year || 0));
  return { summary, questions };
}

export function getQuestionsByYear(year: number): {
  summary: SeoYearSummary | null;
  questions: PYQQuestion[];
} {
  const summary = getSeoYears().find((y) => y.year === year) || null;
  if (!summary) return { summary: null, questions: [] };
  const questions = STATIC_PYQ_DATASET.filter((q) => q.year === year).sort((a, b) =>
    (a.subject || "").localeCompare(b.subject || "")
  );
  return { summary, questions };
}
