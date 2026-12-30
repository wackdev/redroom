import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/db/supabase";

const ROOMS_CACHE_HEADERS = {
  "Vercel-CDN-Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
};

export async function GET() {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ success: true, data: [] }, { headers: ROOMS_CACHE_HEADERS });
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from("study_rooms")
      .select("*")
      .eq("is_active", true);

    if (error || !data || data.length === 0) {
      return NextResponse.json({ success: true, data: [] }, { headers: ROOMS_CACHE_HEADERS });
    }

    return NextResponse.json({ success: true, data }, { headers: ROOMS_CACHE_HEADERS });
  } catch {
    return NextResponse.json({ success: true, data: [] }, { headers: ROOMS_CACHE_HEADERS });
  }
}
