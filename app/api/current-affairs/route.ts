import { NextRequest } from "next/server";
import { getDailyCurrentAffairs } from "@/lib/current-affairs/cache";
import { getDateKey } from "@/lib/core/utils";
import { apiSuccess, apiError } from "@/lib/core/api-response";
import { verifyAdminSession } from "@/lib/admin/auth";
import { getServerSession } from "@/lib/auth/server-session";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date") || getDateKey();
    const wantsRefresh =
      searchParams.get("refresh") === "true" ||
      searchParams.get("forceRefresh") === "true" ||
      searchParams.has("refresh");

    // Only allow verified admins to force-bypass the cache and re-scrape external feeds
    let forceRefresh = false;
    if (wantsRefresh) {
      const user = await getServerSession(request);
      if (user) {
        const admin = await verifyAdminSession(user.id, user.email);
        forceRefresh = Boolean(admin);
      }
    }

    const articles = await getDailyCurrentAffairs(dateParam, forceRefresh);

    const res = apiSuccess(articles, {
      count: articles.length,
      date: dateParam,
      refreshedAt: new Date().toISOString(),
    });
    if (forceRefresh || wantsRefresh) {
      res.headers.set("Cache-Control", "private, no-store");
    } else {
      res.headers.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
      res.headers.set("Vercel-CDN-Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    }
    return res;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve current affairs";
    return apiError("CURRENT_AFFAIRS_FETCH_FAILED", message, error, 500);
  }
}
