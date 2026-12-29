import { NextRequest, NextResponse } from "next/server";
import { CadetProfile } from "@/lib/core/user-context";
import { ApiResponse } from "@/lib/core/types";
import { getServerSession } from "@/lib/auth/server-session";

export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<{ user: CadetProfile | null }>>> {
  try {
    const user = await getServerSession(request);
    return NextResponse.json({
      success: true,
      data: { user },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Session retrieval error";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SESSION_ERROR",
          message,
        },
      },
      { status: 500 }
    );
  }
}
