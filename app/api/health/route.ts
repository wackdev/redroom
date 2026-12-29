import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/db/supabase";

export const dynamic = "force-dynamic";

/**
 * Lightweight zero-secret health endpoint for free uptime monitors (e.g., UptimeRobot / BetterStack).
 */
export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      supabaseConfigured: isSupabaseConfigured(),
      nodeVersion: process.version,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
