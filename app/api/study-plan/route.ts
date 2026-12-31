import { NextRequest, NextResponse } from "next/server";
import { autoRescheduleMissedTasks, computeStudyPlanStats, createDefaultDayPlan } from "@/lib/study/study-plan-engine";
import { ApiResponse, DayPlan, StudyTask } from "@/lib/core/types";
import { getDateKey } from "@/lib/core/utils";
import { getServerSession } from "@/lib/auth/server-session";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";

export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<{ plan: DayPlan; stats: ReturnType<typeof computeStudyPlanStats>; synced: boolean }>>> {
  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date") || getDateKey();

    let plan: DayPlan = createDefaultDayPlan(dateParam);
    let synced = false;

    const sessionUser = await getServerSession(request);
    if (sessionUser && isSupabaseConfigured()) {
      try {
        const supabase = createAdminClient();
        const [{ data: planRow }, { data: taskRows }] = await Promise.all([
          supabase
            .from("study_plans")
            .select("plan_date, target_hours, notes")
            .eq("user_id", sessionUser.id)
            .eq("plan_date", dateParam)
            .maybeSingle(),
          supabase
            .from("study_tasks")
            .select("id, subject, title, description, hours, completed, task_type, priority, plan_date")
            .eq("user_id", sessionUser.id)
            .eq("plan_date", dateParam)
            .order("created_at", { ascending: true }),
        ]);

        if (planRow || (taskRows && taskRows.length > 0)) {
          const tasks: StudyTask[] = (taskRows || []).map((t) => ({
            id: t.id,
            subject: t.subject,
            title: t.title,
            description: t.description || "",
            hours: Number(t.hours) || 1,
            completed: Boolean(t.completed),
            taskType: (t.task_type as StudyTask["taskType"]) || "Revision",
            priority: (t.priority as StudyTask["priority"]) || "Medium",
          }));

          plan = {
            date: dateParam,
            targetHours: Number(planRow?.target_hours) || 6,
            tasks,
            notes: planRow?.notes || "",
          };
          synced = true;
        }
      } catch {
        // Fallback to default day plan
      }
    }

    const stats = computeStudyPlanStats({ [dateParam]: plan });

    return NextResponse.json(
      {
        success: true,
        data: {
          plan,
          stats,
          synced,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load study plan";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "STUDY_PLAN_FETCH_ERROR",
          message,
        },
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<{ rescheduledCount: number; updatedPlans: Record<string, DayPlan>; synced: boolean }>>> {
  try {
    const body = await request.json();
    const { plans, todayStr = getDateKey() } = body;

    const result = autoRescheduleMissedTasks(plans || {}, todayStr);
    let synced = false;

    const sessionUser = await getServerSession(request);
    if (sessionUser && isSupabaseConfigured() && result.updatedPlans) {
      try {
        const supabase = createAdminClient();
        const planEntries = Object.entries(result.updatedPlans);

        if (planEntries.length > 0) {
          await supabase.from("study_plans").upsert(
            planEntries.map(([date, p]) => ({
              user_id: sessionUser.id,
              plan_date: date,
              target_hours: p.targetHours || 6,
              notes: p.notes || "",
              updated_at: new Date().toISOString(),
            })),
            { onConflict: "user_id,plan_date" }
          );

          const taskRows = planEntries.flatMap(([date, p]) =>
            (p.tasks || []).map((t) => ({
              id: t.id,
              user_id: sessionUser.id,
              plan_date: date,
              subject: t.subject,
              title: t.title,
              description: t.description || null,
              hours: t.hours || 1,
              completed: Boolean(t.completed),
              task_type: t.taskType || "Revision",
              priority: t.priority || "Medium",
              updated_at: new Date().toISOString(),
            }))
          );

          if (taskRows.length > 0) {
            const candidateIds = taskRows.map((row) => row.id).filter(Boolean);
            const { data: existingOwners } = await supabase
              .from("study_tasks")
              .select("id, user_id")
              .in("id", candidateIds);
            const foreignIds = new Set(
              (existingOwners || [])
                .filter((row) => row.user_id !== sessionUser.id)
                .map((row) => row.id)
            );
            const safeTaskRows = taskRows.filter((row) => !foreignIds.has(row.id));
            if (safeTaskRows.length > 0) {
              await supabase.from("study_tasks").upsert(safeTaskRows, { onConflict: "id" });
            }
          }
          synced = true;
        }
      } catch {
        synced = false;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        synced,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Auto-reschedule failed";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RESCHEDULE_ERROR",
          message,
        },
      },
      { status: 500 }
    );
  }
}
