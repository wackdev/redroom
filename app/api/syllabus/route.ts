import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UPSC_FULL_SYLLABUS } from "@/lib/syllabus/upsc-syllabus";
import {
  getFullHierarchicalSyllabus,
  getFlatSyllabusTopics,
} from "@/lib/syllabus/hierarchy-engine";
import { ApiResponse } from "@/lib/core/types";
import { getServerSession } from "@/lib/auth/server-session";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const progressBodySchema = z.object({
  topicId: z.string().min(1).max(160).optional(),
  completed: z.boolean().optional(),
  confidenceRating: z.coerce.number().int().min(1).max(5).optional(),
  reset: z.boolean().optional(),
});

export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const { searchParams } = new URL(request.url);
    const paper = searchParams.get("paper");
    const stage = searchParams.get("stage");
    const includeProgress = searchParams.get("progress") === "true";

    let hierarchy = getFullHierarchicalSyllabus();
    let flatTopics = getFlatSyllabusTopics();

    if (paper) {
      hierarchy = hierarchy.filter(
        (s) => s.paper.toLowerCase() === paper.toLowerCase()
      );
      flatTopics = flatTopics.filter(
        (t) => t.paper.toLowerCase() === paper.toLowerCase()
      );
    }

    if (stage) {
      hierarchy = hierarchy.filter(
        (s) =>
          s.exam_stage.toLowerCase() === stage.toLowerCase() ||
          s.exam_stage === "BOTH"
      );
      flatTopics = flatTopics.filter(
        (t) =>
          t.examStage.toLowerCase() === stage.toLowerCase() ||
          t.examStage === "BOTH"
      );
    }

    let completedTopicIds: string[] | undefined;
    if (includeProgress) {
      const sessionUser = await getServerSession(request);
      if (sessionUser?.id && UUID_RE.test(sessionUser.id) && isSupabaseConfigured()) {
        try {
          const supabase = createAdminClient();
          const { data } = await supabase
            .from("syllabus_progress")
            .select("topic_id")
            .eq("user_id", sessionUser.id)
            .eq("completed", true);
          completedTopicIds = (data || []).map((r) => String(r.topic_id));
        } catch {}
      } else {
        completedTopicIds = [];
      }
    }

    const res = NextResponse.json<ApiResponse<unknown>>({
      success: true,
      data: {
        hierarchy,
        flatTopics,
        subjects: UPSC_FULL_SYLLABUS,
        totalTopics: flatTopics.length,
        completedTopicIds,
      },
    });
    if (includeProgress) {
      res.headers.set("Cache-Control", "private, no-store");
    } else {
      res.headers.set("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
      res.headers.set(
        "Vercel-CDN-Cache-Control",
        "public, s-maxage=3600, stale-while-revalidate=86400"
      );
    }
    return res;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to load syllabus";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SYLLABUS_FETCH_ERROR",
          message,
        },
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<unknown>>> {
  const sessionUser = await getServerSession(request);
  if (!sessionUser?.id || !UUID_RE.test(sessionUser.id)) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "UNAUTHORIZED", message: "Sign in required to save syllabus progress." },
      },
      { status: 401 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "DB_UNCONFIGURED", message: "Database is not configured." },
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = progressBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "INVALID_PARAMS", message: "Invalid syllabus progress payload." },
        },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    if (parsed.data.reset) {
      const { error } = await supabase
        .from("syllabus_progress")
        .delete()
        .eq("user_id", sessionUser.id);
      if (error) throw error;
      return NextResponse.json(
        { success: true, data: { reset: true } },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    if (!parsed.data.topicId) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "INVALID_PARAMS", message: "topicId is required." },
        },
        { status: 400 }
      );
    }

    const completed = Boolean(parsed.data.completed);
    const nowIso = new Date().toISOString();
    const { error } = await supabase.from("syllabus_progress").upsert(
      {
        user_id: sessionUser.id,
        topic_id: parsed.data.topicId,
        completed,
        confidence_rating: parsed.data.confidenceRating ?? null,
        completed_at: completed ? nowIso : null,
        updated_at: nowIso,
      },
      { onConflict: "user_id,topic_id" }
    );
    if (error) throw error;

    return NextResponse.json(
      { success: true, data: { topicId: parsed.data.topicId, completed, synced: true } },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to save syllabus progress";
    return NextResponse.json(
      {
        success: false,
        error: { code: "SYLLABUS_SAVE_ERROR", message },
      },
      { status: 500 }
    );
  }
}
