import { CurrentAffairsArticle } from "../core/types";
import { getDateKey } from "../core/utils";
import { createAdminClient, isSupabaseConfigured } from "../db/supabase";
import { scrapeMultiSourceCurrentAffairs } from "./scraper";

const memoryCache = new Map<string, { articles: CurrentAffairsArticle[]; timestamp: number }>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 mins

/**
 * Retrieves daily Current Affairs articles with layered caching:
 * 1. In-memory TTL cache
 * 2. Supabase current_affairs_cache (date, articles JSONB)
 * 3. Live multi-source RSS scrape + pipeline normalization (persisted to Supabase)
 */
export async function getDailyCurrentAffairs(
  dateStr: string = getDateKey(),
  forceRefresh: boolean = false
): Promise<CurrentAffairsArticle[]> {
  // 1. Check in-memory cache if not forcing refresh
  if (!forceRefresh) {
    const cached = memoryCache.get(dateStr);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS && cached.articles.length > 0) {
      return cached.articles;
    }
  }

  // 2. Check Supabase JSONB cache before hitting external RSS feeds
  if (!forceRefresh && isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("current_affairs_cache")
        .select("articles")
        .eq("date", dateStr)
        .maybeSingle();

      if (!error && data && Array.isArray(data.articles) && data.articles.length > 0) {
        const dbArticles = data.articles as CurrentAffairsArticle[];
        memoryCache.set(dateStr, { articles: dbArticles, timestamp: Date.now() });
        return dbArticles;
      }
    } catch (dbErr) {
      console.warn("[CurrentAffairsCache] Database read error:", dbErr);
    }
  }

  // 3. Scrape fresh multi-source feeds (normalized & deduplicated via pipeline)
  const freshArticles = await scrapeMultiSourceCurrentAffairs();

  if (freshArticles.length > 0) {
    memoryCache.set(dateStr, { articles: freshArticles, timestamp: Date.now() });

    if (isSupabaseConfigured()) {
      try {
        const supabase = createAdminClient();
        await supabase.from("current_affairs_cache").upsert(
          {
            date: dateStr,
            articles: freshArticles,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "date" }
        );
      } catch (writeErr) {
        console.warn("[CurrentAffairsCache] Database upsert error:", writeErr);
      }
    }
  }

  return freshArticles;
}
