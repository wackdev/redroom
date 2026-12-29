import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { checkRateLimit } from "@/lib/ai/rate-limiter";

const forgotSchema = z.object({
  email: z.string().email().max(200),
});

export async function POST(request: NextRequest) {
  const rl = await checkRateLimit(request, { maxRequests: 6, windowSeconds: 900 });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: `Too many reset requests. Please try again in ${rl.resetSeconds}s.`,
        },
      },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "AUTH_UNCONFIGURED",
          message: "Password reset service is not configured on the server.",
        },
      },
      { status: 503 }
    );
  }

  try {
    const raw = await request.json().catch(() => null);
    const parsed = forgotSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_EMAIL",
            message: "Please enter a valid email address.",
          },
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const origin =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
      request.nextUrl.origin;
    const redirectTo = `${origin}/auth/callback?next=/auth/reset-password`;

    const supabase = createClient();
    await supabase.auth.resetPasswordForEmail(email, { redirectTo });

    // Always return neutral confirmation to prevent email enumeration
    return NextResponse.json({
      success: true,
      data: {
        message: "If an account exists for that email, a password reset link has been sent.",
      },
    });
  } catch (err: unknown) {
    console.warn("[ForgotPassword] Reset error:", err);
    return NextResponse.json(
      {
        success: true,
        data: {
          message: "If an account exists for that email, a password reset link has been sent.",
        },
      }
    );
  }
}
