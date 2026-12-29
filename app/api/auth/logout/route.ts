import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth/server-session";

export async function POST(): Promise<NextResponse> {
  const response = NextResponse.json({
    success: true,
    data: { loggedOut: true },
  });
  clearSessionCookie(response);
  return response;
}
