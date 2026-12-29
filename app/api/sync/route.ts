import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { ApiResponse, DayPlan, NoteItem, TestResultRecord, RevisionItem } from "@/lib/core/types";
import { safeArray, getDateKey } from "@/lib/core/utils";
import { getServerSession } from "@/lib/auth/server-session";
import { isSupabaseConfigured } from "@/lib/db/supabase";
import { calculateUrgencyScore } from "@/lib/revision/spaced-repetition";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isValidUuid = (v: unknown): v is string => typeof v === "string" && UUID_RE.test(v);

const ALLOWED_SYNC_TABLES = new Set([
  "study_plans",
  "study_tasks",
  "notes",
  "test_results",
  "syllabus_progress",
  "revision_items",
  "user_pyq_progress",
  "pyq_progress",
]);

interface SyncTask {
  id?: number;
  entityType: string;
  action: "INSERT" | "UPDATE" | "DELETE" | "UPSERT";
  entityId: string;
  payload: Record<string, unknown>;
  createdAt?: string;
}

interface SyncRequestBody {
  batch?: SyncTask[];
  task?: SyncTask;
  plans?: Record<string, DayPlan>;
  notes?: NoteItem[];
  testResults?: TestResultRecord[];
  syllabusProgress?: string[];
  revisionItems?: RevisionItem[];
  pyqProgress?: string[];
}

function getServerSupabaseClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-project.supabase.co";
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "placeholder-anon-key";

  const authHeader = request.headers.get("Authorization");
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : undefined;

  return createSupabaseClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {},
    },
  });
}

async function resolveUserId(request: NextRequest): Promise<string | null> {
  const authHeader = request.headers.get("Authorization");
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const supabase = getServerSupabaseClient(request);
      const token = authHeader.slice(7).trim();
      const {
        data: { user },
      } = await supabase.auth.getUser(token);
      if (user?.id) return user.id;
    } catch {}
  }

  const sessionUser = await getServerSession(request);
  if (sessionUser?.id && sessionUser.id !== "local-user" && isValidUuid(sessionUser.id)) {
    return sessionUser.id;
  }

  return null;
}

/**
 * POST /api/sync
 * Ingests atomic outbox tasks and legacy bulk payloads using exact live Postgres schemas and conflict keys.
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<{ syncedAt: string; status: string; processedCount: number; failedCount: number }>>> {
  try {
    const userId = await resolveUserId(request);
    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Valid session required for cloud sync.",
          },
        },
        { status: 401 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "SYNC_UNCONFIGURED",
            message: "Cloud database is not configured.",
          },
        },
        { status: 503 }
      );
    }

    const body: SyncRequestBody = await request.json();
    const supabase = getServerSupabaseClient(request);
    let processedCount = 0;
    let failedCount = 0;

    // 1. Process Dexie outbox batch
    const tasksToProcess: SyncTask[] = [];
    if (Array.isArray(body.batch) && body.batch.length > 0) {
      tasksToProcess.push(...body.batch);
    } else if (body.task) {
      tasksToProcess.push(body.task);
    }

    for (const task of tasksToProcess) {
      try {
        if (!ALLOWED_SYNC_TABLES.has(task.entityType)) {
          failedCount++;
          continue;
        }

        const table = task.entityType === "pyq_progress" ? "user_pyq_progress" : task.entityType;
        const nowIso = new Date().toISOString();
        const raw = task.payload || {};

        if (task.action === "DELETE") {
          if (table === "notes" && !isValidUuid(task.entityId)) {
            failedCount++;
            continue;
          }
          const col = table === "revision_items" || table === "syllabus_progress" ? "topic_id" : "id";
          const { error } = await supabase
            .from(table)
            .delete()
            .eq(col, task.entityId)
            .eq("user_id", userId);
          if (error) failedCount++;
          else processedCount++;
          continue;
        }

        let payload: Record<string, unknown>;
        let onConflict: string | undefined;

        if (table === "test_results") {
          const correct = Number(raw.correct) || 0;
          const incorrect = Number(raw.wrong ?? raw.incorrect ?? 0);
          const attempted = Number(raw.attempted) || correct + incorrect;
          const total = Number(raw.total) || Number(raw.maxScore) || (attempted > 0 ? attempted : 100);
          const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

          payload = {
            id: String(raw.id || `test_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`),
            user_id: userId,
            title: String(raw.title || "UPSC Module Test"),
            subject: String(raw.subject || "General Studies"),
            score: Number(raw.score) || 0,
            total,
            correct,
            incorrect,
            unattempted: Number(raw.skipped ?? raw.unattempted ?? 0),
            accuracy,
            time_spent_seconds: Number(raw.timeSpentSeconds) || 0,
            paper: String(raw.paper || "GS-1"),
            date: String(raw.date || nowIso),
            answers: (raw.userAnswers || raw.answers || {}) as Record<string, unknown>,
            created_at: String(raw.createdAt || nowIso),
          };
        } else if (table === "study_plans") {
          payload = {
            user_id: userId,
            plan_date: String(raw.planDate || raw.date || getDateKey()),
            target_hours: Number(raw.targetHours) || 6.0,
            notes: raw.notes ? String(raw.notes) : null,
            updated_at: nowIso,
          };
          onConflict = "user_id,plan_date";
        } else if (table === "study_tasks") {
          payload = {
            id: String(raw.id || `task_${Date.now()}`),
            user_id: userId,
            plan_date: String(raw.planDate || raw.date || getDateKey()),
            subject: String(raw.subject || "General Studies"),
            title: String(raw.title || "Study Task"),
            description: String(raw.description || ""),
            hours: Number(raw.hours) || 1.0,
            completed: Boolean(raw.completed),
            task_type: String(raw.taskType || "Study"),
            priority: String(raw.priority || "Medium"),
            updated_at: nowIso,
          };
        } else if (table === "notes") {
          payload = {
            user_id: userId,
            subject: String(raw.subject || "General Studies"),
            topic: String(raw.topic || raw.title || "Untitled Topic"),
            title: String(raw.title || "Untitled Note"),
            content: String(raw.content || ""),
            is_ai_generated: Boolean(raw.isAiGenerated),
            tags: Array.isArray(raw.tags)
              ? safeArray(raw.tags)
              : [String(raw.subject || "General Studies")],
            updated_at: nowIso,
          };
          if (isValidUuid(raw.id)) {
            payload.id = raw.id;
          }
        } else if (table === "revision_items") {
          const topicId = String(raw.topicId || raw.topic_id || "").trim();
          if (!topicId) {
            failedCount++;
            continue;
          }
          payload = {
            user_id: userId,
            topic_id: topicId,
            topic_name: String(raw.topicName || raw.topic_name || topicId),
            subject: String(raw.subject || "General Studies"),
            upsc_importance: String(raw.upscImportance || raw.upsc_importance || "High"),
            repetition_count: Number(raw.repetitionCount ?? raw.repetition_count ?? 0),
            ease_factor: Number(raw.easeFactor ?? raw.ease_factor ?? 2.5),
            interval_days: Number(raw.intervalDays ?? raw.interval_days ?? 1),
            last_reviewed_at: raw.lastReviewedAt || raw.last_reviewed_at || null,
            next_review_date: String(raw.nextReviewDate || raw.next_review_date || getDateKey()),
            updated_at: nowIso,
          };
          onConflict = "user_id,topic_id";
        } else if (table === "syllabus_progress") {
          const topicId = String(raw.topicId || raw.topic_id || task.entityId || "").trim();
          if (!topicId) {
            failedCount++;
            continue;
          }
          payload = {
            user_id: userId,
            topic_id: topicId,
            completed: Boolean(raw.completed ?? true),
            confidence_rating:
              raw.confidenceRating !== undefined ? Number(raw.confidenceRating) : null,
            completed_at: Boolean(raw.completed ?? true) ? nowIso : null,
            updated_at: nowIso,
          };
          onConflict = "user_id,topic_id";
        } else {
          // user_pyq_progress
          const numId = Number(raw.pyqId || raw.pyq_id || raw.id);
          if (!Number.isInteger(numId) || numId <= 0) {
            failedCount++;
            continue;
          }
          payload = {
            user_id: userId,
            pyq_id: numId,
            completed: Boolean(raw.completed ?? true),
            is_correct: raw.isCorrect !== undefined ? Boolean(raw.isCorrect) : null,
            updated_at: nowIso,
          };
          onConflict = "user_id,pyq_id";
        }

        const { error } = onConflict
          ? await supabase.from(table).upsert(payload, { onConflict })
          : await supabase.from(table).upsert(payload);

        if (error) {
          console.warn(`[Sync Receiver] Upsert error for ${table}:`, error.message);
          failedCount++;
        } else {
          processedCount++;
        }
      } catch (taskErr) {
        failedCount++;
        console.warn(`[Sync Receiver] Error processing entity ${task.entityType}:`, taskErr);
      }
    }

    // 2. Legacy full-payload compatibility
    if (body.plans && typeof body.plans === "object") {
      for (const [dateStr, plan] of Object.entries(body.plans)) {
        const { error } = await supabase.from("study_plans").upsert(
          {
            user_id: userId,
            plan_date: dateStr,
            target_hours: plan.targetHours || 6.0,
            notes: plan.notes || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,plan_date" }
        );
        if (!error) processedCount++;
        else failedCount++;
      }
    }

    if (Array.isArray(body.notes)) {
      for (const n of body.notes) {
        const row: Record<string, unknown> = {
          user_id: userId,
          subject: n.subject || "General Studies",
          topic: n.topic || n.title || "Untitled",
          title: n.title || "Untitled Note",
          content: n.content || "",
          is_ai_generated: Boolean(n.isAiGenerated),
          tags: safeArray(n.tags),
          updated_at: new Date().toISOString(),
        };
        if (isValidUuid(n.id)) row.id = n.id;
        const { error } = await supabase.from("notes").upsert(row);
        if (!error) processedCount++;
        else failedCount++;
      }
    }

    if (Array.isArray(body.testResults)) {
      for (const t of body.testResults) {
        const correct = Number(t.correct) || 0;
        const incorrect = Number(t.wrong ?? 0);
        const attempted = Number(t.attempted) || correct + incorrect;
        const total = Number(t.total) || (attempted > 0 ? attempted : 100);
        const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

        const { error } = await supabase.from("test_results").upsert({
          id: String(t.id || `test_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`),
          user_id: userId,
          title: t.title || "UPSC Module Test",
          score: Number(t.score) || 0,
          total,
          correct,
          incorrect,
          unattempted: Number(t.skipped ?? 0),
          accuracy,
          date: t.date || new Date().toISOString(),
          subject: t.subject || "General Studies",
          answers: t.userAnswers || {},
          created_at: t.createdAt || new Date().toISOString(),
        });
        if (!error) processedCount++;
        else failedCount++;
      }
    }

    if (Array.isArray(body.syllabusProgress)) {
      for (const topicId of body.syllabusProgress) {
        const { error } = await supabase.from("syllabus_progress").upsert(
          {
            user_id: userId,
            topic_id: String(topicId),
            completed: true,
            completed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,topic_id" }
        );
        if (!error) processedCount++;
        else failedCount++;
      }
    }

    if (Array.isArray(body.revisionItems)) {
      for (const item of body.revisionItems) {
        if (!item?.topicId) continue;
        const { error } = await supabase.from("revision_items").upsert(
          {
            user_id: userId,
            topic_id: String(item.topicId),
            topic_name: item.topicName || item.topicId,
            subject: item.subject || "General Studies",
            upsc_importance: item.upscImportance || "High",
            repetition_count: Number(item.repetitionCount) || 0,
            ease_factor: Number(item.easeFactor) || 2.5,
            interval_days: Number(item.intervalDays) || 1,
            last_reviewed_at: item.lastReviewedAt || null,
            next_review_date: item.nextReviewDate || getDateKey(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,topic_id" }
        );
        if (!error) processedCount++;
        else failedCount++;
      }
    }

    if (Array.isArray(body.pyqProgress)) {
      for (const pyqId of body.pyqProgress) {
        const numId = Number(pyqId);
        if (Number.isInteger(numId) && numId > 0) {
          const { error } = await supabase.from("user_pyq_progress").upsert(
            {
              user_id: userId,
              pyq_id: numId,
              completed: true,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id,pyq_id" }
          );
          if (!error) processedCount++;
          else failedCount++;
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          syncedAt: new Date().toISOString(),
          status: failedCount > 0 ? "partial_sync" : "synced_successfully",
          processedCount,
          failedCount,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Sync error";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SYNC_ERROR",
          message: msg,
        },
      },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}

/**
 * GET /api/sync
 * Returns synchronized cloud domain data for the active signed-in user.
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<Record<string, unknown>>>> {
  try {
    const userId = await resolveUserId(request);

    if (!userId || !isSupabaseConfigured()) {
      return NextResponse.json(
        {
          success: true,
          data: {
            plans: {},
            notes: [],
            testResults: [],
            syllabusProgress: [],
            revisionItems: [],
            pyqProgress: [],
          },
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const supabase = getServerSupabaseClient(request);
    const todayStr = getDateKey();
    const plans: Record<string, DayPlan> = {};
    const notes: NoteItem[] = [];
    const testResults: TestResultRecord[] = [];
    let syllabusProgress: string[] = [];
    const revisionItems: RevisionItem[] = [];
    let pyqProgress: string[] = [];

    // Study Plans & Tasks
    try {
      const { data: dbPlans } = await supabase
        .from("study_plans")
        .select("plan_date, target_hours, notes")
        .eq("user_id", userId);

      if (dbPlans) {
        safeArray(dbPlans).forEach((p) => {
          plans[p.plan_date] = {
            date: p.plan_date,
            targetHours: Number(p.target_hours) || 6.0,
            notes: p.notes || undefined,
            tasks: [],
            dailyNotes: [],
          };
        });
      }

      const { data: dbTasks } = await supabase
        .from("study_tasks")
        .select("id, plan_date, subject, title, description, hours, completed, task_type, priority")
        .eq("user_id", userId);

      if (dbTasks) {
        safeArray(dbTasks).forEach((t) => {
          const dateStr = t.plan_date;
          if (!plans[dateStr]) {
            plans[dateStr] = { date: dateStr, targetHours: 6.0, tasks: [], dailyNotes: [] };
          }
          plans[dateStr].tasks.push({
            id: t.id,
            subject: t.subject,
            title: t.title,
            description: t.description || "",
            hours: Number(t.hours) || 1.0,
            completed: Boolean(t.completed),
            taskType: t.task_type as DayPlan["tasks"][number]["taskType"],
            priority: t.priority as DayPlan["tasks"][number]["priority"],
          });
        });
      }
    } catch {}

    // Notes
    try {
      const { data: dbNotes } = await supabase
        .from("notes")
        .select("id, user_id, subject, topic, title, content, is_ai_generated, tags, created_at, updated_at")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false });

      if (dbNotes) {
        safeArray(dbNotes).forEach((n) => {
          notes.push({
            id: String(n.id),
            userId: String(n.user_id || userId),
            subject: n.subject || "General Studies",
            topic: n.topic || n.title,
            title: n.title,
            content: n.content || "",
            isAiGenerated: Boolean(n.is_ai_generated),
            keyKeywords: safeArray(n.tags),
            tags: safeArray(n.tags),
            updatedAt: n.updated_at || new Date().toISOString(),
            createdAt: n.created_at || new Date().toISOString(),
          });
        });
      }
    } catch {}

    // Test Results (aligned to live columns: incorrect, unattempted, answers)
    try {
      const { data: dbTests } = await supabase
        .from("test_results")
        .select("id, user_id, title, subject, score, total, correct, incorrect, unattempted, accuracy, time_spent_seconds, paper, date, answers, created_at")
        .eq("user_id", userId)
        .order("date", { ascending: false })
        .limit(100);

      if (dbTests) {
        safeArray(dbTests).forEach((t) => {
          const correct = Number(t.correct) || 0;
          const wrong = Number(t.incorrect) || 0;
          const skipped = Number(t.unattempted) || 0;
          testResults.push({
            id: t.id,
            testId: t.id,
            userId: t.user_id || userId,
            title: t.title,
            subject: t.subject || "General Studies",
            score: Number(t.score) || 0,
            correct,
            wrong,
            skipped,
            attempted: correct + wrong,
            total: Number(t.total) || correct + wrong + skipped,
            accuracy: Number(t.accuracy) || 0,
            date: t.date,
            createdAt: t.created_at,
            userAnswers: (t.answers as Record<string | number, string>) || {},
          });
        });
      }
    } catch {}

    // Syllabus Progress
    try {
      const { data: dbSyllabus } = await supabase
        .from("syllabus_progress")
        .select("topic_id")
        .eq("user_id", userId)
        .eq("completed", true);

      if (dbSyllabus) {
        syllabusProgress = safeArray(dbSyllabus).map((s) => String(s.topic_id));
      }
    } catch {}

    // Revision Items (previously missing!)
    try {
      const { data: dbRev } = await supabase
        .from("revision_items")
        .select("id, user_id, topic_id, topic_name, subject, upsc_importance, repetition_count, ease_factor, interval_days, last_reviewed_at, next_review_date")
        .eq("user_id", userId)
        .order("next_review_date", { ascending: true });

      if (dbRev) {
        safeArray(dbRev).forEach((row) => {
          const importance = (row.upsc_importance || "High") as "High" | "Medium" | "Low";
          const nextDate = String(row.next_review_date || todayStr);
          revisionItems.push({
            id: String(row.id),
            userId: String(row.user_id || userId),
            topicId: String(row.topic_id),
            topicName: String(row.topic_name),
            subject: String(row.subject || "General Studies"),
            upscImportance: importance,
            repetitionCount: Number(row.repetition_count) || 0,
            easeFactor: Number(row.ease_factor) || 2.5,
            intervalDays: Number(row.interval_days) || 1,
            lastReviewedAt: row.last_reviewed_at || undefined,
            nextReviewDate: nextDate,
            urgencyScore: calculateUrgencyScore(nextDate, importance),
            isOverdue: nextDate <= todayStr,
          });
        });
      }
    } catch {}

    // PYQ Progress
    try {
      const { data: dbPyq } = await supabase
        .from("user_pyq_progress")
        .select("pyq_id")
        .eq("user_id", userId)
        .eq("completed", true);

      if (dbPyq) {
        pyqProgress = safeArray(dbPyq).map((p) => String(p.pyq_id));
      }
    } catch {}

    return NextResponse.json(
      {
        success: true,
        data: {
          plans,
          notes,
          testResults,
          syllabusProgress,
          revisionItems,
          pyqProgress,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: { code: "SYNC_FETCH_ERROR", message: "Failed to retrieve cloud sync state." },
      },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
