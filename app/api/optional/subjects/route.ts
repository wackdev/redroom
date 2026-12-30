import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/db/supabase";
import anthropologyData from "@/data/optional/anthropology.json";
import sociologyData from "@/data/optional/sociology.json";

const ALLOWED_CODES = new Set(["ANTH", "SOC"]);

const FOCUSED_SUBJECTS = [anthropologyData, sociologyData];

export async function GET() {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        success: true,
        data: FOCUSED_SUBJECTS,
      });
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from("optional_subjects")
      .select("*")
      .in("code", ["ANTH", "SOC"])
      .order("code", { ascending: true });

    if (error || !data || data.length === 0) {
      return NextResponse.json({
        success: true,
        data: FOCUSED_SUBJECTS,
      });
    }

    // Strictly restrict optional catalog to Anthropology & Sociology only
    const filtered = data.filter((row: { code?: string }) =>
      ALLOWED_CODES.has(String(row.code || "").toUpperCase())
    );

    return NextResponse.json({
      success: true,
      data: filtered.length > 0 ? filtered : FOCUSED_SUBJECTS,
    });
  } catch {
    return NextResponse.json({ success: true, data: FOCUSED_SUBJECTS });
  }
}
