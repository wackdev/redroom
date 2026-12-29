import { NextRequest } from "next/server";
import { z } from "zod";
import { STATIC_PYQ_DATASET } from "@/lib/study/pyq-engine";
import {
  buildDynamicMockTest,
  getDynamicMockCatalog,
} from "@/lib/mock-tests/dynamic-generator";
import { apiSuccess, apiError } from "@/lib/core/api-response";

const generateRequestSchema = z.object({
  mode: z.enum(["full_mock", "year", "subject", "quick", "retry"]),
  subject: z.string().max(120).optional(),
  chapter: z.string().max(160).optional(),
  year: z.coerce.number().int().min(1990).max(2100).optional(),
  difficulty: z.enum(["All", "Easy", "Medium", "Hard"]).optional(),
  count: z.coerce.number().int().min(1).max(150).optional(),
  questionIds: z.array(z.union([z.string(), z.number()])).max(500).optional(),
  title: z.string().max(160).optional(),
  shuffle: z.boolean().optional(),
});

/**
 * GET /api/tests/generate
 * Returns lightweight public catalog metadata (subject counts, years, difficulties).
 * Zero user data or raw question text — safe to CDN-cache.
 */
export async function GET() {
  try {
    const catalog = getDynamicMockCatalog(STATIC_PYQ_DATASET);
    const res = apiSuccess(catalog);
    res.headers.set("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
    res.headers.set(
      "Vercel-CDN-Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400"
    );
    return res;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load mock test catalog";
    return apiError("MOCK_CATALOG_ERROR", msg, err, 500);
  }
}

/**
 * POST /api/tests/generate
 * Generates a dynamic timed MockTest directly from verified Prelims PYQs.
 */
export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = generateRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return apiError("INVALID_MOCK_PARAMS", "Invalid mock test parameters.", parsed.error.flatten(), 400);
    }

    const test = buildDynamicMockTest(STATIC_PYQ_DATASET, parsed.data);
    if (!test) {
      return apiError(
        "NO_MATCHING_QUESTIONS",
        "No verified questions matched those filters. Try a broader subject, year, or count.",
        null,
        404
      );
    }

    const res = apiSuccess(test);
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to generate mock test";
    return apiError("MOCK_GENERATE_ERROR", msg, err, 500);
  }
}
