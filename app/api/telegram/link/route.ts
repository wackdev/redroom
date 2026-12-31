import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/server-session";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import {
  createTelegramLinkToken,
  normalizeBotToken,
  sendTelegramMessage,
} from "@/lib/telegram/bot-utils";
import { checkRateLimit } from "@/lib/ai/rate-limiter";

const SCHEDULE_META = {
  dailyBriefIst: "07:00 AM IST",
  dailyQuizIst: "09:00 AM IST",
  revisionNudgeIst: "08:00 PM IST",
  weeklyAuditIst: "Sun 07:00 AM IST",
};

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
          preferences: {
            dailyBrief: true,
            revisionNudge: true,
            weeklyAudit: true,
            preferredHour: 7,
          },
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const supabase = createAdminClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select(
        "telegram_chat_id, telegram_daily_brief, telegram_revision_nudge, telegram_weekly_audit, telegram_preferred_hour"
      )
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
          preferences: {
            dailyBrief: profile?.telegram_daily_brief ?? true,
            revisionNudge: profile?.telegram_revision_nudge ?? true,
            weeklyAudit: profile?.telegram_weekly_audit ?? true,
            preferredHour:
              typeof profile?.telegram_preferred_hour === "number"
                ? profile.telegram_preferred_hour
                : 7,
          },
          schedule: SCHEDULE_META,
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

/**
 * POST: Self-service test notification sent strictly to the signed-in user's own linked chat.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const sessionUser = await getServerSession(request);
  if (!sessionUser) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } },
      { status: 401 }
    );
  }

  const rl = await checkRateLimit(request);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "RATE_LIMITED", message: `Please wait ${rl.resetSeconds}s before testing again.` },
      },
      { status: 429 }
    );
  }

  const token = normalizeBotToken(process.env.TELEGRAM_BOT_TOKEN);
  if (!token || !isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_CONFIGURED", message: "Telegram bot is not configured yet." } },
      { status: 503 }
    );
  }

  try {
    const supabase = createAdminClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("telegram_chat_id")
      .eq("id", sessionUser.id)
      .maybeSingle();

    const chatId = profile?.telegram_chat_id ? String(profile.telegram_chat_id) : "";
    if (!chatId) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_LINKED", message: "Connect your Telegram account first." } },
        { status: 400 }
      );
    }

    const res = await sendTelegramMessage(
      token,
      chatId,
      `<b>✅ WHYNOTUPSC Telegram Connected!</b>\n\n` +
        `This test alert confirms your daily coach is working.\n\n` +
        `<b>Schedule (IST):</b>\n` +
        `• ${SCHEDULE_META.dailyBriefIst} — Daily Editorial Brief\n` +
        `• ${SCHEDULE_META.dailyQuizIst} — Daily Prelims Quiz\n` +
        `• ${SCHEDULE_META.revisionNudgeIst} — Evening Revision Nudge\n` +
        `• ${SCHEDULE_META.weeklyAuditIst} — Weekly Audit Digest\n\n` +
        `<i>Try /daily_quiz or /prelims_pyq polity anytime!</i>`
    );

    if (!res.ok) {
      if (res.blocked) {
        await supabase
          .from("profiles")
          .update({ telegram_chat_id: null, updated_at: new Date().toISOString() })
          .eq("id", sessionUser.id);
      }
      return NextResponse.json(
        {
          success: false,
          error: {
            code: res.blocked ? "BOT_BLOCKED" : "SEND_FAILED",
            message: res.blocked
              ? "It looks like the bot was blocked in Telegram. Reconnect to resume alerts."
              : res.error || "Telegram delivery failed.",
          },
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data: { sent: true } });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "TELEGRAM_TEST_ERROR",
          message: err instanceof Error ? err.message : "Failed to send test message.",
        },
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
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
    const body = await request.json();
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if (typeof body.dailyBrief === "boolean") {
      updates.telegram_daily_brief = body.dailyBrief;
    }
    if (typeof body.revisionNudge === "boolean") {
      updates.telegram_revision_nudge = body.revisionNudge;
    }
    if (typeof body.weeklyAudit === "boolean") {
      updates.telegram_weekly_audit = body.weeklyAudit;
    }
    if (typeof body.preferredHour === "number" && Number.isInteger(body.preferredHour)) {
      updates.telegram_preferred_hour = Math.min(23, Math.max(0, body.preferredHour));
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", sessionUser.id)
      .select(
        "telegram_daily_brief, telegram_revision_nudge, telegram_weekly_audit, telegram_preferred_hour"
      )
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { success: false, error: { code: "TELEGRAM_PREF_ERROR", message: error.message } },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        preferences: {
          dailyBrief: data?.telegram_daily_brief ?? true,
          revisionNudge: data?.telegram_revision_nudge ?? true,
          weeklyAudit: data?.telegram_weekly_audit ?? true,
          preferredHour:
            typeof data?.telegram_preferred_hour === "number" ? data.telegram_preferred_hour : 7,
        },
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "TELEGRAM_PREF_ERROR",
          message: err instanceof Error ? err.message : "Failed to save Telegram preferences.",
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
