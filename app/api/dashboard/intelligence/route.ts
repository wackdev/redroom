import { NextRequest, NextResponse } from "next/server";
import { computeMasterPriority } from "@/lib/brain/priority/master-priority";
import { ApiResponse, DailyIntelligence } from "@/lib/core/types";
import { getServerSession } from "@/lib/auth/server-session";

export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<DailyIntelligence>>> {
  try {
    const sessionUser = await getServerSession(request);
    const intelligence = await computeMasterPriority(sessionUser?.id);

    return NextResponse.json({
      success: true,
      data: intelligence,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to compute master intelligence";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTELLIGENCE_ERROR",
          message: msg,
        },
      },
      { status: 500 }
    );
  }
}
