import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/server-session";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { createTelegramLinkToken, normalizeBotToken } from "@/lib/telegram/bot-utils";

function maskChatId(chatId: string): string {
  if (chatId.length <= 4) return "••••";
  return `${"•".repeat(Math.max(2, chatId.length - 4))}${chatId.slice(-4)}`;
}

async function resolveBotUsername(token: string): Promise<string | null> {
  const fromEnv = process.env.TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, "");
  if (fromEnv) return fromEnv;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getMe`, {
      next: { revalidate: 3600 },
    });
    const json = await res.json().catch(() => ({}));
    if (json.ok && json.result?.username) {
      return String(json.result.username);
    }
  } catch {}
  return null;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const sessionUser = await getServerSession(request);
  if (!sessionUser) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } },
      { status: 401 }
    );
  }

  const token = normalizeBotToken(process.env.TELEGRAM_BOT_TOKEN);
  if (!token || !isSupabaseConfigured()) {
    return NextResponse.json(
      {
        success: true,
        data: {
          configured: false,
          linked: false,
          botUsername: null,
          deepLink: null,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const supabase = createAdminClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("telegram_chat_id")
      .eq("id", sessionUser.id)
      .maybeSingle();

    const chatId = profile?.telegram_chat_id ? String(profile.telegram_chat_id) : null;
    const botUsername = await resolveBotUsername(token);
    const linkToken = createTelegramLinkToken(sessionUser.id);
    const deepLink =
      botUsername && linkToken ? `https://t.me/${botUsername}?start=${linkToken}` : null;

    return NextResponse.json(
      {
        success: true,
        data: {
          configured: true,
          linked: Boolean(chatId),
          chatIdMasked: chatId ? maskChatId(chatId) : null,
          botUsername,
          deepLink,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "TELEGRAM_LINK_ERROR",
          message: err instanceof Error ? err.message : "Failed to load Telegram link status.",
        },
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  const sessionUser = await getServerSession(request);
  if (!sessionUser) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } },
      { status: 401 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_CONFIGURED", message: "Supabase not configured." } },
      { status: 503 }
    );
  }

  try {
    const supabase = createAdminClient();
    await supabase
      .from("profiles")
      .update({ telegram_chat_id: null, updated_at: new Date().toISOString() })
      .eq("id", sessionUser.id);

    return NextResponse.json({ success: true, data: { linked: false } });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "TELEGRAM_UNLINK_ERROR",
          message: err instanceof Error ? err.message : "Failed to unlink Telegram.",
        },
      },
      { status: 500 }
    );
  }
}
