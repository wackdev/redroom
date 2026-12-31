import { NextRequest, NextResponse } from "next/server";
import { computeWeeklyReport, generateAIWeeklyMentorReview } from "@/lib/performance/weekly-report-engine";
import { ApiResponse, WeeklyReportSummary } from "@/lib/core/types";
import { getDateKey } from "@/lib/core/utils";
import { checkRateLimit } from "@/lib/ai/rate-limiter";

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<WeeklyReportSummary>>> {
  try {
    const body = await request.json();
    const { plans = {}, testResults = [], referenceDate = getDateKey(), generateAI = false } = body;

    const summary = computeWeeklyReport(plans, testResults, referenceDate);

    if (generateAI) {
      const rl = await checkRateLimit(request);
      if (!rl.allowed) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "RATE_LIMITED",
              message: `Rate limit reached. Try again in ${rl.resetSeconds}s.`,
            },
          },
          { status: 429, headers: { "Retry-After": String(rl.resetSeconds) } }
        );
      }
      summary.aiMentorReview = await generateAIWeeklyMentorReview(summary);
    }

    return NextResponse.json({
      success: true,
      data: summary,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Weekly report generation failed";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "WEEKLY_REPORT_ERROR",
          message,
        },
      },
      { status: 500 }
    );
  }
}
