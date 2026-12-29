import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { getServerSession } from "@/lib/auth/server-session";

export async function GET(request: NextRequest) {
  try {
    const sessionUser = await getServerSession(request);
    if (!sessionUser || !isSupabaseConfigured()) {
      return NextResponse.json(
        { success: true, data: [] },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("newspaper_clips")
      .select("*")
      .eq("user_id", sessionUser.id)
      .order("clipped_at", { ascending: false })
      .limit(20);

    if (error || !data || data.length === 0) {
      return NextResponse.json(
        { success: true, data: [] },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    return NextResponse.json(
      { success: true, data },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { success: true, data: [] },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
