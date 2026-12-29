import { NextRequest } from "next/server";
import {
  getAllPYQs,
  analyzeUserMistakes,
  ALL_TAXONOMY_SUBJECTS,
  getTaxonomyProgressSummary,
} from "@/lib/study/pyq-engine";
import { mergeIngestedQuestions } from "@/lib/study/pyq-importer";
import { apiSuccess, apiError } from "@/lib/core/api-response";
import { requireAdminSession, getServerSession } from "@/lib/auth/server-session";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { MistakeType, PYQAttempt } from "@/lib/core/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const subject = searchParams.get("subject") || undefined;
    const chapter = searchParams.get("chapter") || undefined;
    const year = searchParams.get("year") || undefined;
    const includeTaxonomy = searchParams.get("taxonomy") === "true";
    const wantsRandom = searchParams.get("random") === "true";
    const rawLimit = searchParams.get("limit");
    const rawPage = searchParams.get("page");
    const limit = rawLimit ? Math.min(2500, Math.max(1, parseInt(rawLimit, 10) || 0)) : 0;
    const page = rawPage ? Math.max(1, parseInt(rawPage, 10) || 1) : 1;

    let questions = await getAllPYQs();

    if (subject && subject !== "All Subjects") {
      questions = questions.filter((q) => q.subject.toLowerCase() === subject.toLowerCase());
    }

    if (chapter && chapter !== "All Topics" && chapter !== "All Chapters") {
      questions = questions.filter(
        (q) =>
          q.topic.toLowerCase() === chapter.toLowerCase() ||
          (q.subtopic && q.subtopic.toLowerCase() === chapter.toLowerCase())
      );
    }

    if (year && year !== "All Years") {
      questions = questions.filter((q) => String(q.year) === year);
    }

    const totalFiltered = questions.length;

    let analytics: ReturnType<typeof analyzeUserMistakes> | undefined = undefined;
    let taxonomySummary: ReturnType<typeof getTaxonomyProgressSummary> | undefined = undefined;

    const sessionUser = await getServerSession(request);
    const isPrivateResponse = Boolean(sessionUser) || includeTaxonomy;

    if (sessionUser && isSupabaseConfigured()) {
      try {
        const supabase = createAdminClient();
        const { data: rows } = await supabase
          .from("pyq_attempts")
          .select("id, user_id, pyq_id, selected_option, is_correct, time_spent_seconds, mistake_type, notes, attempted_at")
          .eq("user_id", sessionUser.id)
          .order("attempted_at", { ascending: false })
          .limit(500);

        const attempts: PYQAttempt[] = (rows || []).map((r) => ({
          id: r.id,
          userId: r.user_id,
          pyqId: r.pyq_id,
          selectedOption: r.selected_option as "A" | "B" | "C" | "D",
          isCorrect: Boolean(r.is_correct),
          timeSpentSeconds: r.time_spent_seconds || 0,
          mistakeType: (r.mistake_type as MistakeType) || undefined,
          notes: r.notes || undefined,
          attemptedAt: r.attempted_at,
        }));

        analytics = analyzeUserMistakes(attempts, questions);
        if (includeTaxonomy) {
          taxonomySummary = getTaxonomyProgressSummary(questions, attempts);
        }
      } catch {
        // Keep returning PYQ bank if telemetry lookup fails
      }
    }

    let responseQuestions = questions;
    if (wantsRandom && responseQuestions.length > 0) {
      responseQuestions = [...responseQuestions];
      for (let i = responseQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [responseQuestions[i], responseQuestions[j]] = [responseQuestions[j], responseQuestions[i]];
      }
    }

    if (limit > 0) {
      const start = (page - 1) * limit;
      responseQuestions = responseQuestions.slice(start, start + limit);
    }

    const res = apiSuccess(
      {
        questions: responseQuestions,
        analytics,
        taxonomy: includeTaxonomy ? ALL_TAXONOMY_SUBJECTS : undefined,
        taxonomySummary,
      },
      {
        total: totalFiltered,
        returned: responseQuestions.length,
        page: limit > 0 ? page : 1,
      }
    );

    if (isPrivateResponse || wantsRandom) {
      res.headers.set("Cache-Control", "private, no-store");
    } else {
      res.headers.set("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
      res.headers.set("Vercel-CDN-Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    }
    return res;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to retrieve PYQs";
    return apiError("PYQ_FETCH_ERROR", message, error, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const {
      action,
      questions,
      pyqId,
      selectedOption,
      isCorrect,
      mistakeType,
      timeSpentSeconds,
      notes,
    } = body;

    // Handle bulk import from PDF parser or JSON upload (admin only)
    if (action === "batch_import" && Array.isArray(questions)) {
      const auth = await requireAdminSession(request, "canManageContent");
      if (auth.response) return auth.response;

      const mergeResult = await mergeIngestedQuestions(questions);
      return apiSuccess({
        message: `Successfully ingested ${mergeResult.added} questions into question bank.`,
        ...mergeResult,
      });
    }

    if (!pyqId || !selectedOption) {
      return apiError("INVALID_PARAMS", "Missing pyqId or selectedOption", null, 400);
    }

    const sessionUser = await getServerSession(request);
    if (!sessionUser) {
      return apiSuccess({ recorded: false, synced: false, localOnly: true });
    }

    const numericPyqId = Number(pyqId);
    let synced = false;

    if (
      isSupabaseConfigured() &&
      Number.isInteger(numericPyqId) &&
      numericPyqId > 0
    ) {
      try {
        const supabase = createAdminClient();
        const { error } = await supabase.from("pyq_attempts").insert({
          user_id: sessionUser.id,
          pyq_id: numericPyqId,
          selected_option: String(selectedOption).toUpperCase().slice(0, 2),
          is_correct: Boolean(isCorrect),
          time_spent_seconds: Math.max(0, Number(timeSpentSeconds) || 0),
          mistake_type: mistakeType || null,
          notes: notes || null,
        });
        synced = !error;
      } catch {
        synced = false;
      }
    }

    return apiSuccess({ recorded: true, synced });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to record PYQ attempt";
    return apiError("PYQ_RECORD_ERROR", message, error, 500);
  }
}
