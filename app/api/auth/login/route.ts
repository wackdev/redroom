import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { CadetProfile } from "@/lib/core/user-context";
import { AdminService } from "@/lib/admin/admin-service";
import { ApiResponse } from "@/lib/core/types";
import {
  getMasterAdminConfig,
  safeEqual,
  setSessionCookie,
} from "@/lib/auth/server-session";
import { checkRateLimit } from "@/lib/ai/rate-limiter";

interface LoginRequestBody {
  email?: string;
  password?: string;
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<{ user: CadetProfile }>>> {
  const rl = await checkRateLimit(request, { maxRequests: 15, windowSeconds: 900 });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: `Too many login attempts. Try again in ${rl.resetSeconds}s.`,
        },
      },
      { status: 429 }
    );
  }

  try {
    const body: LoginRequestBody = await request.json();
    const email = body.email?.trim().toLowerCase();
    const password = body.password?.trim();

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_CREDENTIALS",
            message: "Please provide both email and password.",
          },
        },
        { status: 400 }
      );
    }

    // 1. Server-only Master Admin Check (disabled if ADMIN_PASSWORD is not configured)
    const masterAdmin = getMasterAdminConfig();
    if (email === masterAdmin.email) {
      if (!masterAdmin.password) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "ADMIN_AUTH_UNCONFIGURED",
              message: "Administrator login is not configured on the server.",
            },
          },
          { status: 503 }
        );
      }

      if (!safeEqual(password, masterAdmin.password)) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "AUTH_FAILED",
              message: "Invalid credentials.",
            },
          },
          { status: 401 }
        );
      }

      const adminProfile: CadetProfile = {
        id: masterAdmin.id,
        email: masterAdmin.email,
        fullName: masterAdmin.fullName,
        targetYear: 2026,
        optionalSubject: "Administration & Public Policy",
        role: masterAdmin.role,
        createdAt: "2026-01-01T00:00:00.000Z",
        lastActiveAt: new Date().toISOString(),
      };

      const response = NextResponse.json<ApiResponse<{ user: CadetProfile }>>({
        success: true,
        data: { user: adminProfile },
      });
      if (!setSessionCookie(response, adminProfile)) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "SESSION_CONFIG_ERROR",
              message: "Server session signing secret is not configured.",
            },
          },
          { status: 503 }
        );
      }
      return response;
    }

    // 2. Authenticate against Supabase Auth (no listUsers 50-user cap; role strictly from user_roles)
    if (isSupabaseConfigured()) {
      try {
        const supabasePublic = createClient();
        const { data: signInData, error: signInError } =
          await supabasePublic.auth.signInWithPassword({
            email,
            password,
          });

        if (!signInError && signInData.user) {
          const userMeta = signInData.user.user_metadata || {};
          let resolvedRole: CadetProfile["role"] = "USER";

          try {
            const supabaseAdmin = createAdminClient();
            const { data: roleRow } = await supabaseAdmin
              .from("user_roles")
              .select("role")
              .eq("user_id", signInData.user.id)
              .single();
            if (roleRow?.role && roleRow.role !== "ASPIRANT") {
              resolvedRole = roleRow.role as CadetProfile["role"];
            }
          } catch {}

          const cadet: CadetProfile = {
            id: signInData.user.id,
            email: signInData.user.email || email,
            fullName: userMeta.full_name || userMeta.fullName || "Cadet Aspirant",
            targetYear: Number(userMeta.target_year || userMeta.targetYear) || 2026,
            optionalSubject: userMeta.optional_subject || userMeta.optionalSubject || "General Studies",
            role: resolvedRole,
            createdAt: signInData.user.created_at || new Date().toISOString(),
            lastActiveAt: new Date().toISOString(),
          };

          AdminService.registerServerCadet({
            id: signInData.user.id,
            email: signInData.user.email || email,
            fullName: cadet.fullName,
            role: resolvedRole === "USER" ? "ASPIRANT" : resolvedRole,
            accountStatus: "ACTIVE",
            joinedAt: cadet.createdAt.split("T")[0],
            lastActiveAt: "Active Now",
            totalStudyHours: 0,
            pyqsSolved: 0,
            pyqAccuracy: 0,
            testsTaken: 0,
            mainsDraftsCount: 0,
            revisionsPending: 0,
            chillGamesCount: 0,
          });

          const response = NextResponse.json<ApiResponse<{ user: CadetProfile }>>({
            success: true,
            data: { user: cadet },
          });
          if (!setSessionCookie(response, cadet)) {
            return NextResponse.json(
              {
                success: false,
                error: {
                  code: "SESSION_CONFIG_ERROR",
                  message: "Server session signing secret is not configured.",
                },
              },
              { status: 503 }
            );
          }
          return response;
        }

        if (signInError) {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: "AUTH_FAILED",
                message: "Invalid email or password.",
              },
            },
            { status: 401 }
          );
        }
      } catch (dbErr) {
        console.warn("[AuthLogin] Supabase sign in exception:", dbErr);
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "AUTH_SERVICE_ERROR",
              message: "Authentication service is temporarily unavailable. Please try again.",
            },
          },
          { status: 503 }
        );
      }
    }

    // 3. Supabase not configured
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "AUTH_UNCONFIGURED",
          message: "Authentication service is not configured on the server.",
        },
      },
      { status: 503 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Authentication exception";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SERVER_AUTH_ERROR",
          message,
        },
      },
      { status: 500 }
    );
  }
}
