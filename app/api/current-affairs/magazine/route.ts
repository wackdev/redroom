import { NextRequest, NextResponse } from "next/server";
import { CurrentAffairsArticle } from "@/lib/core/types";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { getDailyCurrentAffairs } from "@/lib/current-affairs/cache";
import { generateMonthlyMagazineHtml } from "@/lib/current-affairs/magazine-generator";
import verifiedEditorials from "@/data/current-affairs/verified-editorials-2025-2026.json";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const now = new Date();
  const defaultMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const requested = (searchParams.get("month") || defaultMonth).trim();
  const monthKey = /^\d{4}-\d{2}$/.test(requested) ? requested : defaultMonth;
  const startDate = `${monthKey}-01`;
  const endDate = `${monthKey}-31`;

  const dedupeMap = new Map<string, CurrentAffairsArticle>();
  const addArticles = (items: CurrentAffairsArticle[]) => {
    for (const art of items) {
      if (!art?.title) continue;
      const key = `${art.title.trim().toLowerCase()}`;
      if (!dedupeMap.has(key)) dedupeMap.set(key, art);
    }
  };

  let sourceNote: string | undefined;

  // 1. Query full month from Supabase current_affairs_cache
  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("current_affairs_cache")
        .select("date, articles")
        .gte("date", startDate)
        .lte("date", endDate)
        .order("date", { ascending: false })
        .limit(31);

      for (const row of data || []) {
        if (Array.isArray(row.articles)) {
          addArticles(row.articles as CurrentAffairsArticle[]);
        }
      }
    } catch (err) {
      console.warn("[Magazine] Supabase fetch warning:", err);
    }
  }

  // 2. Fallback to today's live feed + verified curated editorials when month cache is empty
  if (dedupeMap.size === 0) {
    try {
      const live = await getDailyCurrentAffairs();
      addArticles(live);
    } catch {}
    addArticles(verifiedEditorials as unknown as CurrentAffairsArticle[]);
    if (dedupeMap.size > 0) {
      sourceNote =
        `Showing latest available live briefings and verified archive editorials because ${monthKey} had no archived daily snapshots yet.`;
    }
  }

  const articles = Array.from(dedupeMap.values()).sort((a, b) =>
    String(b.date || "").localeCompare(String(a.date || ""))
  );

  const html = generateMonthlyMagazineHtml(monthKey, articles, sourceNote);
  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
    },
  });
}
