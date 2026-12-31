import { createHmac, timingSafeEqual } from "crypto";
import { getSessionSecret } from "@/lib/auth/server-session";

export const TELEGRAM_COMMANDS = [
  { command: "start", description: "Welcome menu & quick study buttons" },
  { command: "daily_quiz", description: "Today's interactive Prelims quiz poll" },
  { command: "prelims_pyq", description: "Drill PYQ (e.g. /prelims_pyq polity)" },
  { command: "csat_drill", description: "Interactive CSAT Quant/Logic question" },
  { command: "mains_prompt", description: "Mains question & directive blueprint" },
  { command: "today_news", description: "Curated daily UPSC editorial digest" },
  { command: "vocab", description: "Word of the Day with GS context" },
  { command: "quote", description: "High-yield Essay & Ethics quote" },
  { command: "today_plan", description: "Your linked study tasks for today" },
  { command: "due_revision", description: "Overdue SM-2 revision flashcards" },
  { command: "streak", description: "Personal study hours, accuracy & streak" },
  { command: "note", description: "Save quick note (/note <text>)" },
  { command: "add_task", description: "Add task to today's plan (/add_task <text>)" },
  { command: "subscribe", description: "Enable daily brief & revision nudges" },
  { command: "unsubscribe", description: "Stop daily Telegram notifications" },
  { command: "help", description: "Show all bot commands" },
];

export interface InlineKeyboardButton {
  text: string;
  callback_data?: string;
  url?: string;
}

export interface ReplyMarkup {
  inline_keyboard: InlineKeyboardButton[][];
}

export interface TelegramSendResult {
  ok: boolean;
  blocked?: boolean;
  error?: string;
  messageId?: number;
}

export interface UserWeeklyTelemetry {
  userId: string;
  displayName: string;
  email: string;
  streakDays: number;
  dailyGoalHours: number;
  weeklyTargetHours: number;
  totalStudyHours: number;
  pyqAttemptsCount: number;
  pyqCorrectCount: number;
  pyqAccuracy: number;
  dueRevisionsCount: number;
  pendingTasksCount: number;
  completedTasksCount: number;
  mainsAnswersCount: number;
  consistencyScore: number;
  subjectHours: Record<string, number>;
  topDueTopics: string[];
  pendingTaskTitles: string[];
}

export function normalizeBotToken(raw?: string | null): string {
  if (!raw) return "";
  const cleaned = raw.replace(/^:+/, "").trim();
  if (!cleaned || cleaned.includes("placeholder") || cleaned.includes("fake")) {
    return "";
  }
  return cleaned;
}

/**
 * Escapes HTML special characters for Telegram parse_mode: "HTML".
 * Prevents HTTP 400 parse errors caused by dynamic _, *, [, ] in news/PYQs/AI replies.
 */
export function escapeHtml(input: unknown): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Returns YYYY-MM-DD in India Standard Time (Asia/Kolkata, UTC+5:30).
 * Prevents midnight-to-05:30-IST off-by-one date bugs in study plans, revisions & digests.
 */
export function getISTDateKey(offsetDays = 0): string {
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const targetMs = Date.now() + istOffsetMs + offsetDays * 24 * 60 * 60 * 1000;
  return new Date(targetMs).toISOString().slice(0, 10);
}

const tgAiHits = new Map<string, number[]>();
const TG_AI_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const TG_AI_MAX_PER_HOUR = 12;

export function checkTelegramAiRateLimit(chatId: string | number): { allowed: boolean; resetMinutes: number } {
  const key = String(chatId);
  const now = Date.now();
  const recent = (tgAiHits.get(key) || []).filter((ts) => now - ts < TG_AI_WINDOW_MS);
  if (recent.length >= TG_AI_MAX_PER_HOUR) {
    tgAiHits.set(key, recent);
    const oldest = recent[0] || now;
    const resetMinutes = Math.max(1, Math.ceil((TG_AI_WINDOW_MS - (now - oldest)) / 60000));
    return { allowed: false, resetMinutes };
  }
  recent.push(now);
  tgAiHits.set(key, recent);
  return { allowed: true, resetMinutes: 0 };
}

export async function sendTelegramChatAction(
  token: string,
  chatId: string | number,
  action: "typing" | "upload_document" = "typing"
): Promise<void> {
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendChatAction`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, action }),
    });
  } catch {}
}

export const FALLBACK_UPSC_VOCAB: Array<{
  word: string;
  category: string;
  meaning: string;
  upsc_context: string;
  example_sentence: string;
}> = [
  {
    word: "Cooperative Federalism",
    category: "Polity (GS-2)",
    meaning: "A model where Union and State governments interact collaboratively on shared policy goals.",
    upsc_context: "Frequently cited with GST Council, NITI Aayog, and Finance Commission devolution.",
    example_sentence: "India's GST Council exemplifies institutionalised cooperative federalism.",
  },
  {
    word: "Fiscal Consolidation",
    category: "Economy (GS-3)",
    meaning: "Policy measures aimed at reducing government fiscal deficits and debt accumulation.",
    upsc_context: "Anchored in the FRBM Act, 2003 and Union Budget glide paths.",
    example_sentence: "Credible fiscal consolidation lowers sovereign borrowing costs and crowds in private investment.",
  },
  {
    word: "Probity in Governance",
    category: "Ethics (GS-4)",
    meaning: "Strict adherence to integrity, transparency, accountability, and moral uprightness in public office.",
    upsc_context: "Core theme of GS-4 and the Second ARC 4th Report on Ethics in Governance.",
    example_sentence: "Probity requires civil servants to place public interest above personal gain.",
  },
];

/**
 * Splits long text cleanly along newline boundaries to respect Telegram's 4096-char limit.
 */
export function splitTelegramMessage(text: string, maxLen = 3900): string[] {
  if (!text) return [];
  if (text.length <= maxLen) return [text];

  const chunks: string[] = [];
  let remaining = text;

  while (remaining.length > maxLen) {
    let splitAt = remaining.lastIndexOf("\n\n", maxLen);
    if (splitAt < maxLen * 0.4) {
      splitAt = remaining.lastIndexOf("\n", maxLen);
    }
    if (splitAt < maxLen * 0.3) {
      splitAt = maxLen;
    }
    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining.length > 0) {
    chunks.push(remaining);
  }
  return chunks;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function uuidToBytes(uuid: string): Buffer {
  return Buffer.from(uuid.replace(/-/g, ""), "hex");
}

function bytesToUuid(buf: Buffer): string {
  const hex = buf.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

/**
 * Generates a compact HMAC-signed deep-link token (<= 52 chars) for Telegram /start.
 * Format: "lnk_" + base64url(16-byte UUID + 4-byte uint32 expSeconds + 16-byte HMAC-SHA256)
 */
export function createTelegramLinkToken(
  userId: string,
  ttlSeconds = 1800
): string | null {
  if (!UUID_REGEX.test(userId)) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const uuidBuf = uuidToBytes(userId);
  const expBuf = Buffer.alloc(4);
  const expSec = Math.floor(Date.now() / 1000) + ttlSeconds;
  expBuf.writeUInt32BE(expSec, 0);

  const payload = Buffer.concat([uuidBuf, expBuf]);
  const sig = createHmac("sha256", secret).update(payload).digest().subarray(0, 16);
  const full = Buffer.concat([payload, sig]);
  return `lnk_${full.toString("base64url")}`;
}

/**
 * Verifies a Telegram /start link token and returns the canonical UUID userId or null.
 */
export function verifyTelegramLinkToken(rawToken?: string | null): string | null {
  if (!rawToken || !rawToken.startsWith("lnk_")) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  try {
    const buf = Buffer.from(rawToken.slice(4), "base64url");
    if (buf.length !== 36) return null;

    const payload = buf.subarray(0, 20);
    const providedSig = buf.subarray(20, 36);
    const expectedSig = createHmac("sha256", secret)
      .update(payload)
      .digest()
      .subarray(0, 16);

    if (!timingSafeEqual(providedSig, expectedSig)) return null;

    const expSec = payload.readUInt32BE(16);
    if (Math.floor(Date.now() / 1000) > expSec) return null;

    return bytesToUuid(payload.subarray(0, 16));
  } catch {
    return null;
  }
}

export function encodeQuizCallback(
  kind: "p" | "c",
  questionId: string | number,
  choice: "A" | "B" | "C" | "D",
  correct: "A" | "B" | "C" | "D"
): string {
  const safeId = String(questionId).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 36);
  return `q:${kind}:${safeId}:${choice}:${correct}`;
}

export function parseQuizCallback(data?: string | null): {
  kind: "p" | "c";
  id: string;
  choice: "A" | "B" | "C" | "D";
  correct: "A" | "B" | "C" | "D";
} | null {
  if (!data || !data.startsWith("q:")) return null;
  const parts = data.split(":");
  if (parts.length !== 5) return null;
  const [, kind, id, choice, correct] = parts;
  if (kind !== "p" && kind !== "c") return null;
  const validOpts = new Set(["A", "B", "C", "D"]);
  if (!validOpts.has(choice) || !validOpts.has(correct) || !id) return null;
  return {
    kind,
    id,
    choice: choice as "A" | "B" | "C" | "D",
    correct: correct as "A" | "B" | "C" | "D",
  };
}

export function normalizePyqSubjectQuery(raw?: string): string | null {
  const s = (raw || "").trim().toLowerCase();
  if (!s) return null;
  if (s.startsWith("pol") || s.includes("constit")) return "Polity";
  if (s.startsWith("eco")) return "Economy";
  if (s.startsWith("geo")) return "Geography";
  if (s.startsWith("env") || s.startsWith("ecol")) return "Environment";
  if (s.startsWith("sci") || s.includes("tech")) return "Science";
  if (s.startsWith("mod")) return "Modern History";
  if (s.startsWith("anc")) return "Ancient History";
  if (s.startsWith("med")) return "Medieval History";
  if (s.startsWith("art") || s.startsWith("cult")) return "Art";
  if (s.startsWith("hist")) return "History";
  if (s === "ir" || s.includes("internat")) return "International Relations";
  if (s.startsWith("csat")) return "CSAT";
  return raw!.trim();
}

export function detectNoteSubject(text: string): string {
  const t = text.toLowerCase();
  if (/(article|constitution|parliament|supreme court|bill|governor|polity|writ)/.test(t)) return "Polity";
  if (/(rbi|gdp|inflation|repo|fiscal|budget|tax|gst|economy|msp)/.test(t)) return "Economy";
  if (/(monsoon|river|soil|cyclone|plate|earthquake|geography|census)/.test(t)) return "Geography";
  if (/(climate|biodiversity|paris|species|wetland|carbon|environment|iucn|forest)/.test(t)) return "Environment";
  if (/(isro|crispr|ai |quantum|nuclear|missile|satellite|vaccine|tech)/.test(t)) return "Science & Technology";
  if (/(harappa|maurya|mughal|gandhi|bhakti|1857|history|ashoka|quit india)/.test(t)) return "History";
  if (/(ethics|integrity|nolan|kant|rawls|corruption|dilemma|gs-4)/.test(t)) return "Ethics & Integrity";
  if (/(treaty|un |g20|sco|quad|brics|bilateral|china|pakistan|diplomacy)/.test(t)) return "International Relations";
  return "Current Affairs";
}

export async function sendTelegramMessage(
  token: string,
  chatId: string | number,
  htmlText: string,
  options?: {
    replyMarkup?: ReplyMarkup;
    disableWebPagePreview?: boolean;
  }
): Promise<TelegramSendResult> {
  const chunks = splitTelegramMessage(htmlText, 3900);
  if (chunks.length === 0) return { ok: true };

  let lastResult: TelegramSendResult = { ok: true };

  for (let i = 0; i < chunks.length; i++) {
    const isLast = i === chunks.length - 1;
    const payload: Record<string, unknown> = {
      chat_id: chatId,
      text: chunks[i],
      parse_mode: "HTML",
      disable_web_page_preview: options?.disableWebPagePreview ?? true,
    };
    if (isLast && options?.replyMarkup) {
      payload.reply_markup = options.replyMarkup;
    }

    try {
      let res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      let json = await res.json().catch(() => ({}));

      // Automatic plain-text fallback if Telegram rejects HTML entities
      if ((!res.ok || !json.ok) && String(json.description || "").toLowerCase().includes("parse entities")) {
        const plainText = chunks[i]
          .replace(/<[^>]+>/g, "")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, "&");
        const fallbackPayload: Record<string, unknown> = {
          chat_id: chatId,
          text: plainText,
          disable_web_page_preview: options?.disableWebPagePreview ?? true,
        };
        if (isLast && options?.replyMarkup) {
          fallbackPayload.reply_markup = options.replyMarkup;
        }
        res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fallbackPayload),
        });
        json = await res.json().catch(() => ({}));
      }

      if (!res.ok || !json.ok) {
        const desc = String(json.description || `HTTP ${res.status}`);
        const blocked =
          res.status === 403 ||
          desc.toLowerCase().includes("blocked by the user") ||
          desc.toLowerCase().includes("chat not found") ||
          desc.toLowerCase().includes("deactivated");
        return { ok: false, blocked, error: desc };
      }

      lastResult = { ok: true, messageId: json.result?.message_id };
    } catch (err: unknown) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  return lastResult;
}

export async function answerCallbackQuery(
  token: string,
  callbackQueryId: string,
  text: string,
  showAlert = false
): Promise<boolean> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        callback_query_id: callbackQueryId,
        text: text.slice(0, 195),
        show_alert: showAlert,
      }),
    });
    const json = await res.json().catch(() => ({}));
    return Boolean(res.ok && json.ok);
  } catch {
    return false;
  }
}

export async function editTelegramMessageText(
  token: string,
  chatId: string | number,
  messageId: number,
  htmlText: string,
  replyMarkup?: ReplyMarkup
): Promise<boolean> {
  try {
    const payload: Record<string, unknown> = {
      chat_id: chatId,
      message_id: messageId,
      text: htmlText.slice(0, 4050),
      parse_mode: "HTML",
      disable_web_page_preview: true,
    };
    if (replyMarkup) {
      payload.reply_markup = replyMarkup;
    }
    const res = await fetch(`https://api.telegram.org/bot${token}/editMessageText`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.ok) return true;
    if (String(json.description || "").toLowerCase().includes("parse entities")) {
      const plainText = htmlText
        .slice(0, 4050)
        .replace(/<[^>]+>/g, "")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, "&");
      const fallbackPayload: Record<string, unknown> = {
        chat_id: chatId,
        message_id: messageId,
        text: plainText,
        disable_web_page_preview: true,
      };
      if (replyMarkup) fallbackPayload.reply_markup = replyMarkup;
      const retryRes = await fetch(`https://api.telegram.org/bot${token}/editMessageText`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fallbackPayload),
      });
      const retryJson = await retryRes.json().catch(() => ({}));
      return Boolean(retryRes.ok && retryJson.ok);
    }
    return false;
  } catch {
    return false;
  }
}

export async function sendTelegramPoll(
  token: string,
  chatId: string | number,
  question: string,
  options: string[],
  correctOptionIndex: number,
  explanation?: string
): Promise<TelegramSendResult> {
  const safeQuestion = question.replace(/\s+/g, " ").trim().slice(0, 295);
  const safeOptions = options
    .slice(0, 4)
    .map((o) => (o || "—").replace(/\s+/g, " ").trim().slice(0, 95));

  if (safeOptions.length < 2) {
    return { ok: false, error: "Poll requires at least 2 options" };
  }

  const safeCorrectIdx = Math.max(0, Math.min(safeOptions.length - 1, correctOptionIndex));

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendPoll`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        question: safeQuestion,
        options: safeOptions,
        type: "quiz",
        correct_option_id: safeCorrectIdx,
        explanation: explanation ? explanation.replace(/\s+/g, " ").trim().slice(0, 195) : undefined,
        is_anonymous: false,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.description || `HTTP ${res.status}` };
    }
    return { ok: true, messageId: json.result?.message_id };
  } catch (err: unknown) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function sendTelegramDocument(
  token: string,
  chatId: string | number,
  content: string,
  fileName: string,
  mimeType: string,
  captionHtml: string
): Promise<TelegramSendResult> {
  try {
    const formData = new FormData();
    formData.append("chat_id", String(chatId));
    formData.append("caption", captionHtml.slice(0, 1000));
    formData.append("parse_mode", "HTML");

    const blob = new Blob([content], { type: mimeType });
    formData.append("document", blob, fileName);

    const res = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, {
      method: "POST",
      body: formData,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.description || `HTTP ${res.status}` };
    }
    return { ok: true, messageId: json.result?.message_id };
  } catch (err: unknown) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function registerTelegramCommands(token: string): Promise<boolean> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/setMyCommands`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commands: TELEGRAM_COMMANDS }),
    });
    const json = await res.json().catch(() => ({}));
    return Boolean(res.ok && json.ok);
  } catch {
    return false;
  }
}

/**
 * Generates a real, printable standalone HTML Weekly Revision Digest (honest MIME text/html).
 * Opens directly on phones/browsers and prints cleanly to a 1-page PDF.
 */
export function generateWeeklyDigestHtml(
  telemetry: UserWeeklyTelemetry,
  startDate: string,
  endDate: string
): string {
  const subjectRows = Object.entries(telemetry.subjectHours)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([subj, hrs]) =>
        `<tr><td>${escapeHtml(subj)}</td><td style="text-align:right;font-weight:600">${hrs.toFixed(1)}h</td></tr>`
    )
    .join("");

  const dueHtml = telemetry.topDueTopics.length
    ? telemetry.topDueTopics.map((t) => `<li>${escapeHtml(t)}</li>`).join("")
    : "<li>No overdue revision topics. Great consistency!</li>";

  const tasksHtml = telemetry.pendingTaskTitles.length
    ? telemetry.pendingTaskTitles.map((t) => `<li>${escapeHtml(t)}</li>`).join("")
    : "<li>All scheduled tasks completed.</li>";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>WHYNOTUPSC Weekly Digest — ${escapeHtml(startDate)} to ${escapeHtml(endDate)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #111; max-width: 720px; margin: 24px auto; padding: 24px; line-height: 1.5; }
  h1 { font-size: 20px; margin: 0 0 4px; border-bottom: 3px solid #D8A63A; padding-bottom: 8px; }
  .meta { color: #555; font-size: 13px; margin-bottom: 20px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
  .card { border: 1px solid #ddd; border-radius: 8px; padding: 12px; background: #fafafa; }
  .val { font-size: 22px; font-weight: 800; }
  .lbl { font-size: 11px; text-transform: uppercase; color: #666; }
  h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; margin: 20px 0 8px; color: #333; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  td { padding: 6px 8px; border-bottom: 1px solid #eee; }
  ul { margin: 4px 0 0; padding-left: 18px; font-size: 13px; }
  .foot { margin-top: 28px; font-size: 11px; color: #777; text-align: center; border-top: 1px solid #ddd; padding-top: 10px; }
  @media print { body { margin: 0; padding: 12px; } }
</style>
</head>
<body>
  <h1>WHYNOTUPSC — Weekly Revision &amp; Telemetry Digest</h1>
  <div class="meta">Cadet: <strong>${escapeHtml(telemetry.displayName)}</strong> &middot; Period: ${escapeHtml(startDate)} to ${escapeHtml(endDate)}</div>
  <div class="grid">
    <div class="card"><div class="val">${telemetry.totalStudyHours.toFixed(1)}h</div><div class="lbl">Study / ${telemetry.weeklyTargetHours}h</div></div>
    <div class="card"><div class="val">${telemetry.pyqAccuracy}%</div><div class="lbl">PYQ (${telemetry.pyqAttemptsCount})</div></div>
    <div class="card"><div class="val">${telemetry.consistencyScore}</div><div class="lbl">Consistency</div></div>
    <div class="card"><div class="val">${telemetry.streakDays}d</div><div class="lbl">Streak</div></div>
  </div>
  <h2>Subject-Wise Focus Hours</h2>
  <table>${subjectRows || "<tr><td>No focus sessions logged this week.</td><td>—</td></tr>"}</table>
  <h2>Due SM-2 Revision Topics (${telemetry.dueRevisionsCount})</h2>
  <ul>${dueHtml}</ul>
  <h2>Pending Study Tasks (${telemetry.pendingTasksCount})</h2>
  <ul>${tasksHtml}</ul>
  <div class="meta" style="margin-top:14px">Mains Answers Written: <strong>${telemetry.mainsAnswersCount}</strong> &middot; Tasks Completed: <strong>${telemetry.completedTasksCount}</strong></div>
  <div class="foot">Generated by WHYNOTUPSC Preparation OS &middot; Open in browser &amp; Print to save as 1-page PDF.</div>
</body>
</html>`;
}

/**
 * Fetches real 7-day telemetry for a single user from Supabase (zero hardcoded mock stats).
 */
export async function fetchUserWeeklyTelemetry(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  userId: string
): Promise<UserWeeklyTelemetry> {
  const weekAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const todayStr = getISTDateKey(0);
  const weekAgoDate = getISTDateKey(-7);

  const [
    profileRes,
    focusRes,
    attemptsRes,
    revisionRes,
    tasksRes,
    mainsRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, streak_days, daily_goal_hours")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("focus_sessions")
      .select("duration_minutes, subject")
      .eq("user_id", userId)
      .gte("created_at", weekAgoIso),
    supabase
      .from("pyq_attempts")
      .select("is_correct")
      .eq("user_id", userId)
      .gte("attempted_at", weekAgoIso),
    supabase
      .from("revision_items")
      .select("topic_name, next_review_date")
      .eq("user_id", userId)
      .lte("next_review_date", todayStr)
      .order("next_review_date", { ascending: true }),
    supabase
      .from("study_tasks")
      .select("title, completed, plan_date")
      .eq("user_id", userId)
      .gte("plan_date", weekAgoDate),
    supabase
      .from("mains_answers")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", weekAgoIso),
  ]);

  const profile = profileRes?.data;
  const focusRows = (focusRes?.data || []) as Array<{ duration_minutes?: number; subject?: string }>;
  const attemptRows = (attemptsRes?.data || []) as Array<{ is_correct?: boolean }>;
  const revisionRows = (revisionRes?.data || []) as Array<{ topic_name?: string }>;
  const taskRows = (tasksRes?.data || []) as Array<{ title?: string; completed?: boolean; plan_date?: string }>;

  const subjectHours: Record<string, number> = {};
  let totalMinutes = 0;
  for (const row of focusRows) {
    const mins = Number(row.duration_minutes) || 0;
    totalMinutes += mins;
    const subj = row.subject || "General Studies";
    subjectHours[subj] = (subjectHours[subj] || 0) + mins / 60;
  }

  const totalStudyHours = Math.round((totalMinutes / 60) * 10) / 10;
  const dailyGoalHours = Number(profile?.daily_goal_hours) || 6;
  const weeklyTargetHours = Math.round(dailyGoalHours * 7);

  const pyqAttemptsCount = attemptRows.length;
  const pyqCorrectCount = attemptRows.filter((a) => a.is_correct).length;
  const pyqAccuracy =
    pyqAttemptsCount > 0 ? Math.round((pyqCorrectCount / pyqAttemptsCount) * 100) : 0;

  const completedTasksCount = taskRows.filter((t) => t.completed).length;
  const pendingTasks = taskRows.filter((t) => !t.completed);

  const hoursRatio = weeklyTargetHours > 0 ? Math.min(1, totalStudyHours / weeklyTargetHours) : 0;
  const tasksRatio = taskRows.length > 0 ? completedTasksCount / taskRows.length : 0;
  const consistencyScore = Math.round((hoursRatio * 0.6 + tasksRatio * 0.4) * 100);
  const firstName = profile?.full_name ? String(profile.full_name).trim().split(/\s+/)[0] : "";

  return {
    userId,
    displayName: firstName || "Aspirant",
    email: "",
    streakDays: Number(profile?.streak_days) || 0,
    dailyGoalHours,
    weeklyTargetHours,
    totalStudyHours,
    pyqAttemptsCount,
    pyqCorrectCount,
    pyqAccuracy,
    dueRevisionsCount: revisionRows.length,
    pendingTasksCount: pendingTasks.length,
    completedTasksCount,
    mainsAnswersCount: Number(mainsRes?.count) || 0,
    consistencyScore,
    subjectHours,
    topDueTopics: revisionRows.slice(0, 5).map((r) => r.topic_name || "Revision Topic"),
    pendingTaskTitles: pendingTasks.slice(0, 5).map((t) => t.title || "Study Task"),
  };
}

/**
 * Throttled delivery fan-out (~22 msg/s) to respect Telegram Bot API rate limits on serverless.
 */
export async function deliverToRecipients(
  chatIds: string[],
  sender: (chatId: string) => Promise<TelegramSendResult>,
  delayMs = 45
): Promise<{ sent: number; failed: number; blockedChatIds: string[] }> {
  const uniqueIds = Array.from(new Set(chatIds.map((c) => c.trim()).filter(Boolean)));
  let sent = 0;
  let failed = 0;
  const blockedChatIds: string[] = [];

  for (let i = 0; i < uniqueIds.length; i++) {
    const id = uniqueIds[i];
    const res = await sender(id);
    if (res.ok) {
      sent++;
    } else {
      failed++;
      if (res.blocked) blockedChatIds.push(id);
    }
    if (delayMs > 0 && i < uniqueIds.length - 1) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }

  return { sent, failed, blockedChatIds };
}
