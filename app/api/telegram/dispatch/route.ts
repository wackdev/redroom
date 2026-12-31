import { NextRequest, NextResponse } from "next/server";
import { getDailyCurrentAffairs } from "@/lib/current-affairs/cache";
import { ApiResponse } from "@/lib/core/types";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { addBroadcastToStore } from "@/lib/admin/broadcast-store";
import { requireAdminSession, safeEqual } from "@/lib/auth/server-session";
import { STATIC_PYQ_DATASET } from "@/lib/study/pyq-engine";
import {
  deliverToRecipients,
  encodeQuizCallback,
  escapeHtml,
  fetchUserWeeklyTelemetry,
  generateWeeklyDigestHtml,
  getISTDateKey,
  normalizeBotToken,
  sendTelegramDocument,
  sendTelegramMessage,
  sendTelegramPoll,
} from "@/lib/telegram/bot-utils";

interface LinkedSubscriber {
  id: string;
  telegram_chat_id: string;
  telegram_daily_brief: boolean;
  telegram_revision_nudge: boolean;
  telegram_weekly_audit: boolean;
}

async function fetchLinkedSubscribers(): Promise<LinkedSubscriber[]> {
  if (!isSupabaseConfigured()) return [];
  const PAGE_SIZE = 500;
  const collected: LinkedSubscriber[] = [];
  try {
    const supabase = createAdminClient();
    let from = 0;
    while (true) {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, telegram_chat_id, telegram_daily_brief, telegram_revision_nudge, telegram_weekly_audit"
        )
        .not("telegram_chat_id", "is", null)
        .order("id", { ascending: true })
        .range(from, from + PAGE_SIZE - 1);

      if (error || !data || data.length === 0) break;

      for (const r of data as Array<{
        id: string;
        telegram_chat_id: string | null;
        telegram_daily_brief?: boolean | null;
        telegram_revision_nudge?: boolean | null;
        telegram_weekly_audit?: boolean | null;
      }>) {
        if (r.id && r.telegram_chat_id) {
          collected.push({
            id: r.id,
            telegram_chat_id: String(r.telegram_chat_id),
            telegram_daily_brief: r.telegram_daily_brief ?? true,
            telegram_revision_nudge: r.telegram_revision_nudge ?? true,
            telegram_weekly_audit: r.telegram_weekly_audit ?? true,
          });
        }
      }

      if (data.length < PAGE_SIZE) break;
      from += PAGE_SIZE;
    }
    return collected;
  } catch {
    return collected;
  }
}

async function clearBlockedChatIds(blockedChatIds: string[]): Promise<void> {
  if (blockedChatIds.length === 0 || !isSupabaseConfigured()) return;
  try {
    const supabase = createAdminClient();
    await supabase
      .from("profiles")
      .update({ telegram_chat_id: null, updated_at: new Date().toISOString() })
      .in("telegram_chat_id", blockedChatIds);
  } catch {}
}

function getDefaultRecipients(
  explicitChatId?: string | number,
  subscribers: LinkedSubscriber[] = []
): string[] {
  const targets: string[] = [];
  if (explicitChatId) {
    targets.push(String(explicitChatId));
    return targets;
  }

  const channelId = process.env.TELEGRAM_CHANNEL_ID?.trim();
  const adminChatId = (process.env.ADMIN_TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID)?.trim();
  if (channelId) targets.push(channelId);
  if (adminChatId) targets.push(adminChatId);
  for (const s of subscribers) targets.push(s.telegram_chat_id);
  return Array.from(new Set(targets.filter(Boolean)));
}

/**
 * Core Dispatch Execution Engine
 * Supports: daily_brief, daily_quiz, weekly_audit, evening_revision, admin_alert / alert / broadcast
 */
async function executeDispatch(params: {
  type?: string;
  chatId?: string | number;
  title?: string;
  message?: string;
  priority?: string;
}) {
  const dispatchType = params.type || "daily_brief";
  const token = normalizeBotToken(process.env.TELEGRAM_BOT_TOKEN);
  const subscribers = await fetchLinkedSubscribers();

  let deliveredCount = 0;
  let failedCount = 0;
  let previewHtml = "";
  let broadcastTitle = params.title || "📰 Daily GS Editorial Brief";

  // 1. ADMIN / TELEMETRY ALERT OR CUSTOM BROADCAST
  if (
    params.title ||
    params.message ||
    dispatchType === "admin_alert" ||
    dispatchType === "alert" ||
    dispatchType === "emergency_alert" ||
    dispatchType === "broadcast"
  ) {
    const alertTitle = params.title || "⚠️ WHYNOTUPSC ASPIRANT ALERT";
    const alertMsg = params.message || "System notification triggered.";
    const alertPri = params.priority || "NORMAL";
    broadcastTitle = alertTitle;

    previewHtml =
      `<b>🚨 ${escapeHtml(alertTitle)}</b>\n` +
      `<b>Priority:</b> ${escapeHtml(alertPri)} &middot; <i>${escapeHtml(new Date().toLocaleString("en-IN"))}</i>\n\n` +
      `${escapeHtml(alertMsg)}\n\n` +
      `<i>WHYNOTUPSC OS Dispatcher</i>`;

    if (token) {
      const targets = getDefaultRecipients(params.chatId, subscribers);
      const summary = await deliverToRecipients(targets, (id) =>
        sendTelegramMessage(token, id, previewHtml)
      );
      deliveredCount = summary.sent;
      failedCount = summary.failed;
      await clearBlockedChatIds(summary.blockedChatIds);
    }
  }
  // 2. WEEKLY REAL TELEMETRY AUDIT + PRINTABLE HTML DIGEST (NO FAKE STATS, NO FAKE PDF MIME)
  else if (dispatchType === "weekly_audit") {
    broadcastTitle = "📊 Sunday Performance Audit";
    const endDate = getISTDateKey(0);
    const startDate = getISTDateKey(-7);

    if (isSupabaseConfigured()) {
      const supabase = createAdminClient();
      const targetSubscribers = params.chatId
        ? subscribers.filter((s) => s.telegram_chat_id === String(params.chatId))
        : subscribers.filter((s) => s.telegram_weekly_audit);

      if (token && targetSubscribers.length > 0) {
        const blocked: string[] = [];
        for (let i = 0; i < targetSubscribers.length; i++) {
          const sub = targetSubscribers[i];
          const t = await fetchUserWeeklyTelemetry(supabase, sub.id);
          const digestHtml = generateWeeklyDigestHtml(t, startDate, endDate);
          const msgHtml =
            `<b>📊 WHYNOTUPSC WEEKLY AUDIT</b>\n` +
            `<i>${escapeHtml(startDate)} → ${escapeHtml(endDate)}</i>\n\n` +
            `👤 <b>${escapeHtml(t.displayName)}</b>\n` +
            `🔥 <b>Streak:</b> ${t.streakDays}d &middot; ⚡ <b>Consistency:</b> ${t.consistencyScore}/100\n` +
            `⏱️ <b>Study Hours:</b> ${t.totalStudyHours.toFixed(1)}h / ${t.weeklyTargetHours}h target\n` +
            `🎯 <b>PYQ Accuracy:</b> ${t.pyqAccuracy}% (${t.pyqCorrectCount}/${t.pyqAttemptsCount})\n` +
            `✍️ <b>Mains Answers:</b> ${t.mainsAnswersCount}\n` +
            `🔄 <b>Due SM-2 Revisions:</b> ${t.dueRevisionsCount}\n` +
            `📋 <b>Pending Tasks:</b> ${t.pendingTasksCount} (Completed: ${t.completedTasksCount})\n\n` +
            `<i>Attached: Printable HTML digest — open &amp; Print to save as a 1-page PDF.</i>`;

          const textRes = await sendTelegramMessage(token, sub.telegram_chat_id, msgHtml);
          if (textRes.ok) {
            deliveredCount++;
            await sendTelegramDocument(
              token,
              sub.telegram_chat_id,
              digestHtml,
              `WHYNOTUPSC_Weekly_Digest_${endDate}.html`,
              "text/html; charset=utf-8",
              `📄 Printable Weekly Revision Digest (${escapeHtml(startDate)} to ${escapeHtml(endDate)})`
            );
          } else {
            failedCount++;
            if (textRes.blocked) blocked.push(sub.telegram_chat_id);
          }
          if (i < targetSubscribers.length - 1) {
            await new Promise((r) => setTimeout(r, 60));
          }
        }
        await clearBlockedChatIds(blocked);
        previewHtml = `Weekly audit dispatched to ${deliveredCount} linked user(s).`;
      } else {
        previewHtml =
          `<b>📊 WEEKLY AUDIT READY</b>\n` +
          `<i>${escapeHtml(startDate)} → ${escapeHtml(endDate)}</i>\n\n` +
          `No linked Telegram subscribers found yet. Students can connect via <b>Settings → Telegram Daily Coach</b>.`;
        const adminChatId = (process.env.ADMIN_TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID)?.trim();
        if (token && adminChatId) {
          const res = await sendTelegramMessage(token, adminChatId, previewHtml);
          deliveredCount = res.ok ? 1 : 0;
          failedCount = res.ok ? 0 : 1;
        }
      }

      // Weekly DB retention cleanup to stay well inside Supabase Free 500 MB quota
      try {
        await supabase.rpc("prune_ephemeral_telemetry");
      } catch {}
    } else {
      previewHtml = "Weekly audit skipped: Supabase is not configured.";
    }
  }
  // 3. EVENING REVISION & TASK NUDGE (Personalized per linked user)
  else if (dispatchType === "evening_revision") {
    broadcastTitle = "🔄 Evening Revision Check-In";
    const revisionSubs = params.chatId
      ? subscribers.filter((s) => s.telegram_chat_id === String(params.chatId))
      : subscribers.filter((s) => s.telegram_revision_nudge);
    if (token && isSupabaseConfigured() && revisionSubs.length > 0) {
      const supabase = createAdminClient();
      const blocked: string[] = [];
      for (let i = 0; i < revisionSubs.length; i++) {
        const sub = revisionSubs[i];
        const t = await fetchUserWeeklyTelemetry(supabase, sub.id);
        if (t.dueRevisionsCount === 0 && t.pendingTasksCount === 0) continue;

        const msgHtml =
          `<b>🌙 EVENING REVISION CHECK-IN</b>\n\n` +
          `Hey <b>${escapeHtml(t.displayName)}</b> — quick reminder before you wrap up:\n` +
          (t.dueRevisionsCount > 0 ? `• <b>${t.dueRevisionsCount}</b> SM-2 flashcards due today\n` : "") +
          (t.pendingTasksCount > 0 ? `• <b>${t.pendingTasksCount}</b> study task(s) still open\n` : "") +
          `\nUse /due_revision or /today_plan to see the list right here.`;

        const res = await sendTelegramMessage(token, sub.telegram_chat_id, msgHtml);
        if (res.ok) deliveredCount++;
        else {
          failedCount++;
          if (res.blocked) blocked.push(sub.telegram_chat_id);
        }
        if (i < revisionSubs.length - 1) {
          await new Promise((r) => setTimeout(r, 45));
        }
      }
      await clearBlockedChatIds(blocked);
      previewHtml = `Evening revision nudges sent to ${deliveredCount} user(s).`;
    } else {
      previewHtml = "Evening revision nudge skipped (no linked users or bot token).";
    }
  }
  // 4. DAILY QUIZ POLL FAN-OUT (falls back to interactive A/B/C/D buttons when PYQ exceeds poll limits)
  else if (dispatchType === "daily_quiz") {
    broadcastTitle = "🎯 Daily Prelims Quiz Poll";
    if (STATIC_PYQ_DATASET.length > 0) {
      const dayIndex = Math.floor(Date.now() / (24 * 60 * 60 * 1000)) % STATIC_PYQ_DATASET.length;
      const q = STATIC_PYQ_DATASET[dayIndex];
      const letters = ["A", "B", "C", "D"] as const;
      const opts = letters.map((l, idx) => {
        const m = (q.options || []).find((o) => String(o.key || o.id || "").toUpperCase() === l);
        return `${l}. ${m?.text || q.options?.[idx]?.text || `Option ${l}`}`;
      });
      const rawAns = String(q.correctAnswer || "A").toUpperCase();
      const correctLetter: "A" | "B" | "C" | "D" =
        rawAns === "B" || rawAns === "C" || rawAns === "D" ? rawAns : "A";
      const correctIdx = Math.max(0, letters.indexOf(correctLetter));
      const fitsNativePoll =
        q.question.length <= 275 && opts.every((o) => o.length <= 95);

      previewHtml =
        `<b>🎯 DAILY PRELIMS QUIZ</b>\n` +
        `<i>${escapeHtml(q.year)} &middot; ${escapeHtml(q.subject)}</i>\n\n` +
        `<b>Q:</b> ${escapeHtml(q.question)}\n\n` +
        opts.map((o) => escapeHtml(o)).join("\n") +
        `\n\n<i>Tap an option below to check your answer:</i>`;

      if (token) {
        const dailySubs = subscribers.filter((s) => s.telegram_daily_brief);
        const targets = getDefaultRecipients(params.chatId, dailySubs);
        const quizMarkup = {
          inline_keyboard: [
            letters.map((l) => ({
              text: l,
              callback_data: encodeQuizCallback("p", String(q.id), l, correctLetter),
            })),
          ],
        };
        const summary = await deliverToRecipients(targets, async (id) => {
          if (fitsNativePoll) {
            const pollRes = await sendTelegramPoll(
              token,
              id,
              `[${q.year} ${q.subject}] ${q.question}`,
              opts,
              correctIdx,
              q.explanation
            );
            if (pollRes.ok) return pollRes;
          }
          return sendTelegramMessage(token, id, previewHtml, { replyMarkup: quizMarkup });
        });
        deliveredCount = summary.sent;
        failedCount = summary.failed;
        await clearBlockedChatIds(summary.blockedChatIds);
      }
    } else {
      previewHtml = "No quiz questions available.";
    }
  }
  // 5. DAILY CURRENT AFFAIRS BRIEF (DEFAULT)
  else {
    const articles = await getDailyCurrentAffairs();
    const topArticles = articles.slice(0, 4);
    const todayIst = getISTDateKey(0);

    previewHtml =
      `<b>🏛️ WHYNOTUPSC DAILY INTELLIGENCE BRIEF</b>\n` +
      `<i>${escapeHtml(todayIst)} (IST)</i>\n\n`;

    if (topArticles.length === 0) {
      previewHtml +=
        `Today's editorial feed is still refreshing. Check back soon or tap /daily_quiz, /prelims_pyq polity, or /vocab to keep your momentum going!`;
    } else {
      topArticles.forEach((art, i) => {
        previewHtml += `<b>${i + 1}. [${escapeHtml(art.gsPaper || "GS-2")}] ${escapeHtml(art.title)}</b>\n`;
        previewHtml += `<i>Source: ${escapeHtml(art.source)}</i>\n`;
        previewHtml += `${escapeHtml((art.summary || "").slice(0, 180))}...\n`;
        if (art.prelimsPoints && art.prelimsPoints.length > 0) {
          previewHtml += `🎯 <b>Prelims Pointer:</b> ${escapeHtml(art.prelimsPoints[0])}\n`;
        }
        if (art.sourceUrl) {
          previewHtml += `<a href="${escapeHtml(art.sourceUrl)}">Read full article →</a>\n`;
        }
        previewHtml += `\n`;
      });
    }

    previewHtml += `\n<i>Reply /daily_quiz for today's Prelims MCQ or /vocab for Word of the Day.</i>`;

    if (token) {
      const dailySubs = subscribers.filter((s) => s.telegram_daily_brief);
      const targets = getDefaultRecipients(params.chatId, dailySubs);
      const summary = await deliverToRecipients(targets, (id) =>
        sendTelegramMessage(token, id, previewHtml)
      );
      deliveredCount = summary.sent;
      failedCount = summary.failed;
      await clearBlockedChatIds(summary.blockedChatIds);
    }
  }

  // Save as active portal broadcast so it also appears on the web dashboard
  const isAlert = dispatchType === "alert" || dispatchType === "emergency_alert";
  const bcId = `dispatch-${Date.now()}`;
  const plainSummary = previewHtml.replace(/<[^>]+>/g, "").slice(0, 300);

  const broadcastRecord = {
    id: bcId,
    title: broadcastTitle,
    message: params.message || plainSummary,
    type: (isAlert ? "alert" : "directive") as "alert" | "directive",
    priority: (params.priority === "URGENT" || isAlert ? "Urgent" : "High") as "Urgent" | "High",
    actionLink: "/dashboard",
    actionLabel: "View Dashboard →",
    author: "Telegram Dispatcher",
    createdAt: new Date().toISOString(),
    isActive: true,
  };

  addBroadcastToStore(broadcastRecord);

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      await supabase.from("admin_broadcasts").insert({
        id: broadcastRecord.id,
        title: broadcastRecord.title,
        message: broadcastRecord.message,
        type: broadcastRecord.type,
        priority: broadcastRecord.priority,
        author: broadcastRecord.author,
        is_active: true,
        created_at: broadcastRecord.createdAt,
      });
    } catch {}
  }

  return {
    message: token
      ? `Dispatched (${dispatchType}): ${deliveredCount} sent, ${failedCount} failed.`
      : "Generated digest successfully (No bot token configured).",
    delivered: deliveredCount,
    failed: failedCount,
    formattedText: previewHtml,
  };
}

function isValidCronRequest(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) return false;
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return false;
  return safeEqual(authHeader.slice(7).trim(), cronSecret);
}

export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse<unknown>>> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { success: false, error: { code: "CRON_SECRET_MISSING", message: "CRON_SECRET must be configured." } },
        { status: 503 }
      );
    }
  } else if (!isValidCronRequest(request)) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Invalid cron authorization." } },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "daily_brief";
    const result = await executeDispatch({ type });
    return NextResponse.json({ success: true, data: result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Cron dispatch exception";
    return NextResponse.json(
      { success: false, error: { code: "CRON_DISPATCH_FAILED", message: msg } },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<{ message: string; delivered: number; failed: number; formattedText?: string }>>> {
  if (!isValidCronRequest(request)) {
    const auth = await requireAdminSession(request);
    if (auth.response) {
      return auth.response as NextResponse<
        ApiResponse<{ message: string; delivered: number; failed: number; formattedText?: string }>
      >;
    }
  }

  try {
    const body = await request.json().catch(() => ({}));
    const result = await executeDispatch(body);
    return NextResponse.json({ success: true, data: result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Telegram broadcast exception";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "DISPATCH_FAILED",
          message: msg,
        },
      },
      { status: 500 }
    );
  }
}
