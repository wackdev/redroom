import { createHmac, createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { CadetProfile, MASTER_ADMIN_IDENTITY } from "@/lib/core/user-context";
import { verifyAdminSession } from "@/lib/admin/auth";
import { AdminUserSession } from "@/lib/admin/types";

export const SESSION_COOKIE_NAME = "redroom_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface SessionPayload {
  user: CadetProfile;
  exp: number;
}

export type AdminPermissionKey =
  | "canManageUsers"
  | "canManageContent"
  | "canManageGames"
  | "canManageSystem";

/**
 * Constant-time string comparison using SHA-256 digests so input lengths do not leak timing info.
 */
export function safeEqual(a: string, b: string): boolean {
  const digestA = createHash("sha256").update(a, "utf8").digest();
  const digestB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(digestA, digestB);
}

/**
 * Server-only Master Admin configuration sourced strictly from environment variables.
 * Never ships credentials to the client bundle.
 */
export function getMasterAdminConfig() {
  const email = (process.env.ADMIN_EMAIL || MASTER_ADMIN_IDENTITY.email).trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || "").trim();
  return {
    id: MASTER_ADMIN_IDENTITY.id,
    email,
    password,
    fullName: MASTER_ADMIN_IDENTITY.fullName,
    role: MASTER_ADMIN_IDENTITY.role,
  };
}

export function getSessionSecret(): string | null {
  const candidates = [
    process.env.SESSION_SECRET,
    process.env.ADMIN_PASSWORD,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  ];
  for (const raw of candidates) {
    const val = raw?.trim();
    if (val && !val.includes("placeholder") && val.length >= 8) {
      return val;
    }
  }
  return null;
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(encodedPayload, "utf8").digest("base64url");
}

export function createSessionToken(user: CadetProfile): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  const payload: SessionPayload = {
    user,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token?: string | null): CadetProfile | null {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;

  const encodedPayload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = signPayload(encodedPayload, secret);
  if (!safeEqual(providedSig, expectedSig)) return null;

  try {
    const raw = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const payload = JSON.parse(raw) as SessionPayload;
    if (!payload?.user?.id || !payload?.user?.email || typeof payload.exp !== "number") {
      return null;
    }
    if (Date.now() > payload.exp) {
      return null;
    }
    return payload.user;
  } catch {
    return null;
  }
}

export async function getServerSession(request?: NextRequest): Promise<CadetProfile | null> {
  let token: string | undefined;
  if (request) {
    token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  }
  return verifySessionToken(token);
}

export function setSessionCookie(response: NextResponse, user: CadetProfile): boolean {
  const token = createSessionToken(user);
  if (!token) return false;

  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return true;
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
}

/**
 * Verifies the caller holds a valid signed session with admin privileges.
 * Returns a ready-to-return 401/403 NextResponse if unauthorized.
 */
export async function requireAdminSession(
  request: NextRequest,
  requiredPermission?: AdminPermissionKey
): Promise<
  | { session: AdminUserSession; response: null }
  | { session: null; response: NextResponse }
> {
  const user = await getServerSession(request);
  if (!user) {
    return {
      session: null,
      response: NextResponse.json(
        {
          success: false,
          error: { code: "UNAUTHORIZED", message: "Authentication required." },
        },
        { status: 401 }
      ),
    };
  }

  const adminSession = await verifyAdminSession(user.id, user.email);
  if (!adminSession) {
    return {
      session: null,
      response: NextResponse.json(
        {
          success: false,
          error: { code: "FORBIDDEN", message: "Administrator privileges required." },
        },
        { status: 403 }
      ),
    };
  }

  if (requiredPermission && !adminSession[requiredPermission]) {
    return {
      session: null,
      response: NextResponse.json(
        {
          success: false,
          error: { code: "FORBIDDEN", message: `Missing required permission: ${requiredPermission}.` },
        },
        { status: 403 }
      ),
    };
  }

  return { session: adminSession, response: null };
}
