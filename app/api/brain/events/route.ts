import { NextRequest } from "next/server";
import { trackActivityEvent, ActivityEventType } from "@/lib/brain/activity-events";
import { ActivityEventSchema } from "@/lib/validation/schemas";
import { apiSuccess, apiError } from "@/lib/core/api-response";
import { getServerSession } from "@/lib/auth/server-session";
import { checkRateLimit } from "@/lib/ai/rate-limiter";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rl = await checkRateLimit(req, { maxRequests: 120, windowSeconds: 3600 });
  if (!rl.allowed) {
    return apiError("RATE_LIMITED", `Rate limit reached. Try again in ${rl.resetSeconds}s.`, null, 429);
  }

  try {
    const rawBody = await req.json().catch(() => ({}));
    const parseResult = ActivityEventSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return apiError(
        "INVALID_EVENT_SCHEMA",
        "Invalid activity event payload format",
        parseResult.error.format(),
        400
      );
    }

    // Never trust arbitrary client-supplied userId; scope to verified session or cadet_guest
    const sessionUser = await getServerSession(req);
    const userId = sessionUser?.id || "cadet_guest";
    const { eventType, payload } = parseResult.data;
    const event = await trackActivityEvent(eventType as ActivityEventType, payload, userId);

    return apiSuccess(event);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Event recording error";
    return apiError("EVENT_ERROR", message, err, 500);
  }
}
