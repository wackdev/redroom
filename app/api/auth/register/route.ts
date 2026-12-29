import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { CadetProfile } from "@/lib/core/user-context";
import { AdminService } from "@/lib/admin/admin-service";
import { ApiResponse } from "@/lib/core/types";
import { getMasterAdminConfig, setSessionCookie } from "@/lib/auth/server-session";
import { checkRateLimit } from "@/lib/ai/rate-limiter";

interface RegisterRequestBody {
  email?: string;
  password?: string;
  fullName?: string;
  targetYear?: number;
  optionalSubject?: string;
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<{ user: CadetProfile; message: string }>>> {
  const rl = await checkRateLimit(request, { maxRequests: 10, windowSeconds: 3600 });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: `Too many registration attempts. Try again in ${rl.resetSeconds}s.`,
        },
      },
      { status: 429 }
    );
  }

  try {
    const body: RegisterRequestBody = await request.json();
    const email = body.email?.trim().toLowerCase();
    const password = body.password?.trim();
    const fullName = body.fullName?.trim() || "Cadet Aspirant";
    const targetYear = Number(body.targetYear) || 2026;
    const optionalSubject = body.optionalSubject?.trim() || "General Studies";

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_PARAMS",
            message: "Email and password are required.",
          },
        },
        { status: 400 }
      );
    }

    const masterAdmin = getMasterAdminConfig();
    if (email === masterAdmin.email) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "EMAIL_RESERVED",
            message: "This email address is reserved for the Master Administrator.",
          },
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PASSWORD_TOO_SHORT",
            message: "Password must be at least 6 characters.",
          },
        },
        { status: 400 }
      );
    }

    let userId = `cadet_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    let userCreatedAt = new Date().toISOString();

    if (isSupabaseConfigured()) {
      const supabaseAdmin = createAdminClient();

      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
          target_year: targetYear,
          optional_subject: optionalSubject,
        },
      });

      if (createError || !newUser?.user) {
        const errMsg = createError?.message || "";
        const isDuplicate =
          createError?.status === 422 ||
          /already\s*(been\s*)?registered|already\s*exists|duplicate/i.test(errMsg);
        if (isDuplicate) {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: "EMAIL_EXISTS",
                message: "An account with this email already exists. Please sign in instead.",
              },
            },
            { status: 409 }
          );
        }
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "REGISTRATION_FAILED",
              message: errMsg || "Failed to create account.",
            },
          },
          { status: 400 }
        );
      }

      userId = newUser.user.id;
      userCreatedAt = newUser.user.created_at || userCreatedAt;

      try {
        await supabaseAdmin.from("profiles").upsert({
          id: userId,
          email,
          full_name: fullName,
          target_year: targetYear,
          optional_subject: optionalSubject,
          updated_at: new Date().toISOString(),
        });

        await supabaseAdmin.from("user_roles").upsert({
          user_id: userId,
          role: "ASPIRANT",
          assigned_at: new Date().toISOString(),
        });
      } catch {}
    }

    const cadet: CadetProfile = {
      id: userId,
      email,
      fullName,
      targetYear,
      optionalSubject,
      role: "USER",
      createdAt: userCreatedAt,
      lastActiveAt: new Date().toISOString(),
    };

    AdminService.registerServerCadet({
      id: userId,
      email,
      fullName,
      role: "ASPIRANT",
      accountStatus: "ACTIVE",
      joinedAt: userCreatedAt.split("T")[0],
      lastActiveAt: "Active Now",
      totalStudyHours: 0,
      pyqsSolved: 0,
      pyqAccuracy: 0,
      testsTaken: 0,
      mainsDraftsCount: 0,
      revisionsPending: 0,
      chillGamesCount: 0,
    });

    const response = NextResponse.json<ApiResponse<{ user: CadetProfile; message: string }>>({
      success: true,
      data: {
        user: cadet,
        message: "Cadet profile registered and activated successfully.",
      },
    });
    setSessionCookie(response, cadet);
    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Registration exception";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SERVER_REG_ERROR",
          message,
        },
      },
      { status: 500 }
    );
  }
}
