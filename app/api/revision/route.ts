import { NextRequest, NextResponse } from "next/server";
import { getUserRevisionQueue, logRevisionReview } from "@/lib/revision/revision-engine";
import { ApiResponse, RevisionItem } from "@/lib/core/types";
import { getDateKey } from "@/lib/core/utils";
import { getServerSession } from "@/lib/auth/server-session";

export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<{ items: RevisionItem[]; dueTodayCount: number }>>> {
  try {
    const sessionUser = await getServerSession(request);
    if (!sessionUser) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Sign in required to access your synced revision queue.",
          },
        },
        { status: 401 }
      );
    }

    const items = await getUserRevisionQueue(sessionUser.id);
    const todayStr = getDateKey();
    const dueTodayCount = items.filter((item) => item.nextReviewDate <= todayStr).length;

    return NextResponse.json(
      {
        success: true,
        data: {
          items,
          dueTodayCount,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load revision queue";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "REVISION_FETCH_ERROR",
          message,
        },
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<RevisionItem>>> {
  try {
    const sessionUser = await getServerSession(request);
    if (!sessionUser) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Sign in required to save revision progress.",
          },
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { topicId, topicName, subject, confidence, upscImportance } = body;

    if (!topicId || !confidence) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_PARAMS",
            message: "Missing topicId or confidence rating",
          },
        },
        { status: 400 }
      );
    }

    const updated = await logRevisionReview(
      sessionUser.id,
      topicId,
      topicName || topicId,
      subject || "General",
      Number(confidence) as any,
      upscImportance || "High"
    );

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to record revision review";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "REVISION_SAVE_ERROR",
          message,
        },
      },
      { status: 500 }
    );
  }
}
