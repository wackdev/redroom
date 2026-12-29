import { NextRequest, NextResponse } from "next/server";
import { AdminService } from "@/lib/admin/admin-service";
import { ApiResponse } from "@/lib/core/types";
import { ActivityEvent } from "@/lib/admin/types";
import { requireAdminSession } from "@/lib/auth/server-session";

export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<ActivityEvent[]>>> {
  const auth = await requireAdminSession(request);
  if (auth.response) return auth.response as NextResponse<ApiResponse<ActivityEvent[]>>;

  try {
    const stream = await AdminService.getActivityStream();
    return NextResponse.json({ success: true, data: stream });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch activity stream";
    return NextResponse.json(
      { success: false, error: { code: "ACTIVITY_STREAM_ERROR", message: msg } },
      { status: 500 }
    );
  }
}
