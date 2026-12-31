import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/server-session";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";

/**
 * GET/PATCH /api/leaderboard/privacy
 * Per-user opt-in control for public leaderboard visibility and display name.
 * Defaults to private (leaderboard_opt_in = false).
 */
export async function GET(request: NextRequest) {
  const sessionUser = await getServerSession(request);
  if (!sessionUser) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } },
      { status: 401 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      success: true,
      data: {
        leaderboardOptIn: false,
        publicDisplayName: sessionUser.fullName?.trim().split(/\s+/)[0] || "Aspirant",
      },
    });
  }

  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("profiles")
      .select("leaderboard_opt_in, public_display_name, full_name")
      .eq("id", sessionUser.id)
      .maybeSingle();

    const fallbackName =
      (data?.full_name || sessionUser.fullName || "").trim().split(/\s+/)[0] || "Aspirant";

    return NextResponse.json(
      {
        success: true,
        data: {
          leaderboardOptIn: Boolean(data?.leaderboard_opt_in),
          publicDisplayName: (data?.public_display_name || fallbackName).slice(0, 32),
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "PRIVACY_FETCH_ERROR",
          message: err instanceof Error ? err.message : "Failed to load privacy preference.",
        },
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const sessionUser = await getServerSession(request);
  if (!sessionUser) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } },
      { status: 401 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_CONFIGURED", message: "Database not configured." } },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const leaderboardOptIn = Boolean(body?.leaderboardOptIn);
    const rawName = typeof body?.publicDisplayName === "string" ? body.publicDisplayName.trim() : "";
    const publicDisplayName = rawName
      ? rawName.replace(/[<>]/g, "").slice(0, 32)
      : sessionUser.fullName?.trim().split(/\s+/)[0] || "Aspirant";

    const supabase = createAdminClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        leaderboard_opt_in: leaderboardOptIn,
        public_display_name: publicDisplayName,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sessionUser.id);

    if (error) {
      return NextResponse.json(
        { success: false, error: { code: "PRIVACY_UPDATE_FAILED", message: error.message } },
        { status: 400 }
      );
    }

    // Remove immediately from public cache when opting out
    if (!leaderboardOptIn) {
      await supabase
        .from("national_leaderboard_cache")
        .delete()
        .eq("user_id", sessionUser.id);
    }

    return NextResponse.json({
      success: true,
      data: { leaderboardOptIn, publicDisplayName },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "PRIVACY_UPDATE_ERROR",
          message: err instanceof Error ? err.message : "Failed to update privacy preference.",
        },
      },
      { status: 500 }
    );
  }
}
