import { NextRequest, NextResponse } from "next/server";
import { ApiResponse } from "@/lib/core/types";
import { requireAdminSession } from "@/lib/auth/server-session";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { normalizeBotToken, registerTelegramCommands } from "@/lib/telegram/bot-utils";

interface StatusData {
  botName?: string;
  username?: string;
  isOnline: boolean;
  configured: boolean;
  channelConfigured?: boolean;
  subscriberCount?: number;
  webhookInfo?: unknown;
}

export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<StatusData>>> {
  const auth = await requireAdminSession(request, "canManageSystem");
  if (auth.response) {
    return auth.response as NextResponse<ApiResponse<StatusData>>;
  }

  const token = normalizeBotToken(process.env.TELEGRAM_BOT_TOKEN);
  const channelConfigured = Boolean(process.env.TELEGRAM_CHANNEL_ID?.trim());

  let subscriberCount = 0;
  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const { count } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .not("telegram_chat_id", "is", null);
      subscriberCount = Number(count) || 0;
    } catch {}
  }

  if (!token) {
    return NextResponse.json({
      success: true,
      data: {
        isOnline: false,
        configured: false,
        channelConfigured,
        subscriberCount,
      },
    });
  }

  try {
    const [meRes, webhookRes] = await Promise.allSettled([
      fetch(`https://api.telegram.org/bot${token}/getMe`, { cache: "no-store" }),
      fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`, { cache: "no-store" }),
    ]);

    let botName = "";
    let username = "";
    let isOnline = false;
    let webhookInfo: unknown = null;

    if (meRes.status === "fulfilled") {
      const data = await meRes.value.json().catch(() => ({}));
      if (data.ok && data.result) {
        botName = data.result.first_name;
        username = data.result.username;
        isOnline = true;
      }
    }

    if (webhookRes.status === "fulfilled") {
      const data = await webhookRes.value.json().catch(() => ({}));
      if (data.ok && data.result) {
        webhookInfo = data.result;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        botName,
        username,
        isOnline,
        configured: true,
        channelConfigured,
        subscriberCount,
        webhookInfo,
      },
    });
  } catch {
    return NextResponse.json({
      success: true,
      data: {
        isOnline: false,
        configured: true,
        channelConfigured,
        subscriberCount,
      },
    });
  }
}

/**
 * POST: Registers webhook (with callback_query support + secret_token) AND syncs Telegram /commands menu.
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<{ registered: boolean; commandsSynced: boolean; webhookUrl: string; telegramResult: unknown }>>> {
  const auth = await requireAdminSession(request, "canManageSystem");
  if (auth.response) {
    return auth.response as NextResponse<
      ApiResponse<{ registered: boolean; commandsSynced: boolean; webhookUrl: string; telegramResult: unknown }>
    >;
  }

  const token = normalizeBotToken(process.env.TELEGRAM_BOT_TOKEN);
  const publicUrl = process.env.TELEGRAM_PUBLIC_URL?.trim();
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();

  if (!token) {
    return NextResponse.json(
      { success: false, error: { code: "NO_TOKEN", message: "TELEGRAM_BOT_TOKEN is not configured." } },
      { status: 400 }
    );
  }

  if (!publicUrl || !webhookSecret) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "MISSING_CONFIG",
          message: "TELEGRAM_PUBLIC_URL and TELEGRAM_WEBHOOK_SECRET must be configured before registering webhook.",
        },
      },
      { status: 400 }
    );
  }

  const webhookUrl = `${publicUrl.replace(/\/+$/, "")}/api/telegram/webhook`;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: webhookUrl,
        secret_token: webhookSecret,
        allowed_updates: ["message", "callback_query"],
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (data.ok) {
      const commandsSynced = await registerTelegramCommands(token);
      return NextResponse.json({
        success: true,
        data: {
          registered: true,
          commandsSynced,
          webhookUrl,
          telegramResult: data,
        },
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: "TELEGRAM_API_ERROR",
          message: data.description || "Failed to register webhook with Telegram API",
        },
      },
      { status: 400 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Webhook registration failed";
    return NextResponse.json(
      { success: false, error: { code: "WEBHOOK_REGISTRATION_FAILED", message: msg } },
      { status: 500 }
    );
  }
}
