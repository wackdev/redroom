import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { CadetProfile } from "@/lib/core/user-context";
import { setSessionCookie } from "@/lib/auth/server-session";

function sanitizeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/dashboard";
  return raw;
}

/**
 * GET /auth/callback
 * Handles Supabase Auth PKCE redirects (Google OAuth & Password Recovery emails).
 * Exchanges code for a Supabase session, ensures profile/role exist, and sets our signed HttpOnly cookie.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextPath = sanitizeNextPath(searchParams.get("next"));

  if (!code || !isSupabaseConfigured()) {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "";

  const response = NextResponse.redirect(`${origin}${nextPath}`);

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data?.user) {
    return NextResponse.redirect(`${origin}/login?error=oauth_exchange_failed`);
  }

  const user = data.user;
  const meta = user.user_metadata || {};
  const email = (user.email || "").toLowerCase();
  const fullName =
    meta.full_name || meta.fullName || meta.name || email.split("@")[0] || "Aspirant";
  const targetYear = Number(meta.target_year || meta.targetYear) || 2027;
  const optionalSubject = meta.optional_subject || meta.optionalSubject || "";
  let resolvedRole: CadetProfile["role"] = "USER";

  try {
    const supabaseAdmin = createAdminClient();
    await supabaseAdmin.from("profiles").upsert(
      {
        id: user.id,
        email,
        full_name: fullName,
        avatar_url: meta.avatar_url || meta.picture || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    const { data: roleRow } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (roleRow?.role && roleRow.role !== "ASPIRANT") {
      resolvedRole = roleRow.role as CadetProfile["role"];
    } else if (!roleRow) {
      await supabaseAdmin.from("user_roles").upsert(
        {
          user_id: user.id,
          role: "ASPIRANT",
          assigned_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );
    }
  } catch (err) {
    console.warn("[AuthCallback] Profile/role sync warning:", err);
  }

  const cadet: CadetProfile = {
    id: user.id,
    email,
    fullName,
    targetYear,
    optionalSubject: optionalSubject || undefined,
    avatarUrl: meta.avatar_url || meta.picture || undefined,
    role: resolvedRole,
    createdAt: user.created_at || new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
  };

  setSessionCookie(response, cadet);
  return response;
}
