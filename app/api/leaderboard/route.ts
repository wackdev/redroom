import { NextRequest, NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { getServerSession } from "@/lib/auth/server-session";

const LEADERBOARD_CACHE_HEADERS = {
  "Cache-Control": "private, no-store",
};

const PUBLIC_LEADERBOARD_COLUMNS =
  "rank_position, user_id, display_name, composite_score, test_accuracy, pyqs_solved, study_hours, mains_answers_count, streak_days, state, target_year, badge_icons, rank_tier, weekly_movement, last_computed_at";

export async function GET(request: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ success: true, data: [] }, { headers: LEADERBOARD_CACHE_HEADERS });
    }

    const sessionUser = await getServerSession(request);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("national_leaderboard_cache")
      .select(PUBLIC_LEADERBOARD_COLUMNS)
      .order("rank_position", { ascending: true })
      .limit(100);

    if (error || !data || data.length === 0) {
      return NextResponse.json({ success: true, data: [] }, { headers: LEADERBOARD_CACHE_HEADERS });
    }

    // Strip internal user_id UUID from public payload; expose only safe isCurrentUser boolean
    const sanitized = data.map((row) => ({
      rank_position: row.rank_position,
      display_name: row.display_name || "Aspirant",
      composite_score: Number(row.composite_score) || 0,
      test_accuracy: Number(row.test_accuracy) || 0,
      pyqs_solved: Number(row.pyqs_solved) || 0,
      study_hours: Number(row.study_hours) || 0,
      mains_answers_count: Number(row.mains_answers_count) || 0,
      streak_days: Number(row.streak_days) || 0,
      state: row.state || null,
      target_year: row.target_year || null,
      badge_icons: Array.isArray(row.badge_icons) ? row.badge_icons : [],
      rank_tier: row.rank_tier || null,
      weekly_movement: Number(row.weekly_movement) || 0,
      last_computed_at: row.last_computed_at || null,
      isCurrentUser: Boolean(sessionUser?.id && row.user_id === sessionUser.id),
    }));

    return NextResponse.json(
      { success: true, data: sanitized },
      { headers: LEADERBOARD_CACHE_HEADERS }
    );
  } catch {
    return NextResponse.json({ success: true, data: [] }, { headers: LEADERBOARD_CACHE_HEADERS });
  }
}
