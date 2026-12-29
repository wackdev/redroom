import { STATIC_PYQ_DATASET } from "../../lib/study/pyq-engine";
import { createAdminClient, isSupabaseConfigured } from "../../lib/db/supabase";
import { PYQQuestion } from "../../lib/core/types";
import { SeedResult } from "./syllabus";

function normalizeQuestionKey(year: number, question: string): string {
  return `${year}::${(question || "").trim().toLowerCase().replace(/\s+/g, " ")}`;
}

function getOptionText(q: PYQQuestion, letter: "A" | "B" | "C" | "D"): string {
  const opts = q.options || [];
  const found = opts.find(
    (o) =>
      String(o.key || o.id || "")
        .trim()
        .toUpperCase() === letter
  );
  return found?.text || "";
}

export async function seedPYQs(dryRun = false): Promise<SeedResult> {
  const result: SeedResult = {
    module: "PYQ_DATABASE",
    totalProcessed: 0,
    inserted: 0,
    updated: 0,
    errors: [],
  };

  try {
    const questions = STATIC_PYQ_DATASET;
    result.totalProcessed = questions.length;
    console.log(`[SEED:PYQ] Loaded ${questions.length} static PYQ questions.`);

    if (dryRun) {
      const uniqueKeys = new Set(questions.map((q) => normalizeQuestionKey(q.year, q.question)));
      console.log(
        `[SEED:PYQ] DRY RUN: Validated ${questions.length} PYQs (${uniqueKeys.size} unique by year+question).`
      );
      result.inserted = uniqueKeys.size;
      return result;
    }

    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.warn(
        "[SEED:PYQ] Skipped live DB write: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required."
      );
      return result;
    }

    const supabase = createAdminClient();
    const { data: existingRows, error: fetchErr } = await supabase
      .from("pyqs")
      .select("year, question");

    if (fetchErr) {
      throw new Error(`Failed reading existing pyqs: ${fetchErr.message}`);
    }

    const existingKeys = new Set<string>(
      (existingRows || []).map((r) => normalizeQuestionKey(Number(r.year), String(r.question)))
    );

    const seenBatch = new Set<string>();
    const rowsToInsert = [];

    for (const q of questions) {
      const key = normalizeQuestionKey(q.year, q.question);
      if (existingKeys.has(key) || seenBatch.has(key)) continue;
      seenBatch.add(key);

      rowsToInsert.push({
        year: q.year,
        subject: q.subject,
        topic: q.topic || null,
        subtopic: q.subtopic || null,
        paper: q.paper || "GS-1",
        question: q.question,
        important: Boolean(q.important),
        option_a: getOptionText(q, "A"),
        option_b: getOptionText(q, "B"),
        option_c: getOptionText(q, "C"),
        option_d: getOptionText(q, "D"),
        correct_answer: String(q.correctAnswer || "").toUpperCase().slice(0, 2) || null,
        explanation: q.explanation || null,
        difficulty: q.difficulty || "Medium",
        concept_tags: Array.isArray(q.conceptTags) ? q.conceptTags : [],
      });
    }

    const CHUNK_SIZE = 50;
    for (let i = 0; i < rowsToInsert.length; i += CHUNK_SIZE) {
      const chunk = rowsToInsert.slice(i, i + CHUNK_SIZE);
      const { error: insertErr } = await supabase.from("pyqs").insert(chunk);
      if (insertErr) {
        result.errors.push(`Chunk ${i / CHUNK_SIZE + 1}: ${insertErr.message}`);
      } else {
        result.inserted += chunk.length;
      }
    }

    console.log(
      `[SEED:PYQ] Done. Inserted ${result.inserted} new PYQs (skipped ${questions.length - rowsToInsert.length} existing/duplicates).`
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    result.errors.push(message);
    console.error(`[SEED:PYQ] Error seeding PYQs:`, message);
  }

  return result;
}
