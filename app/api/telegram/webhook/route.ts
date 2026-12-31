import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { queryAI } from "@/lib/ai/client";
import { UPSC_MENTOR_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { getDailyCurrentAffairs } from "@/lib/current-affairs/cache";
import { STATIC_PYQ_DATASET } from "@/lib/study/pyq-engine";
import { STATIC_MAINS_PYQ_DATASET } from "@/lib/mains-pyq/static-dataset";
import { createAdminClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { addBroadcastToStore, AdminBroadcastMessage } from "@/lib/admin/broadcast-store";
import { safeEqual } from "@/lib/auth/server-session";
import csatQuestionsData from "@/data/csat-questions.json";
import quotesData from "@/data/upsc-quotes.json";
import {
  FALLBACK_UPSC_VOCAB,
  ReplyMarkup,
  answerCallbackQuery,
  checkTelegramAiRateLimit,
  deliverToRecipients,
  detectNoteSubject,
  editTelegramMessageText,
  encodeQuizCallback,
  escapeHtml,
  fetchUserWeeklyTelemetry,
  getISTDateKey,
  normalizeBotToken,
  normalizePyqSubjectQuery,
  parseQuizCallback,
  registerTelegramCommands,
  sendTelegramChatAction,
  sendTelegramMessage,
  sendTelegramPoll,
  verifyTelegramLinkToken,
} from "@/lib/telegram/bot-utils";

interface CsatQuestionItem {
  id: string;
  year: number;
  category: string;
  subtopic?: string;
  difficulty?: string;
  passage?: string;
  question: string;
  options: Array<{ id: string; text: string }>;
  correctAnswer: string;
  explanation?: string;
  trapInsight?: string;
  formulaTrick?: string;
}

interface QuoteItem {
  id: string;
  theme?: string;
  quote: string;
  author?: string;
  coreConcept?: string;
  applicablePapers?: string[];
  placement?: string;
}

interface NormalizedQuizItem {
  kind: "p" | "c";
  id: string;
  numericDbId?: number;
  year: number;
  subject: string;
  topic?: string;
  passage?: string;
  question: string;
  options: Array<{ key: "A" | "B" | "C" | "D"; text: string }>;
  correctAnswer: "A" | "B" | "C" | "D";
  explanation: string;
  extraTip?: string;
}

const CSAT_BANK = csatQuestionsData as CsatQuestionItem[];
const QUOTES_BANK = quotesData as QuoteItem[];

function isAuthorizedAdmin(chatId: string | number, username?: string): boolean {
  const adminChatId = process.env.ADMIN_TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID;
  const adminUsername = process.env.ADMIN_TELEGRAM_USERNAME;

  if (!adminChatId && !adminUsername) return false;
  if (adminChatId && String(chatId) === String(adminChatId)) return true;
  if (adminUsername && username && username.toLowerCase() === adminUsername.toLowerCase()) return true;
  return false;
}

function getMainMenuKeyboard(): ReplyMarkup {
  return {
    inline_keyboard: [
      [
        { text: "🎯 Daily Quiz", callback_data: "menu:daily_quiz" },
        { text: "📝 Prelims PYQ", callback_data: "menu:pyq" },
      ],
      [
        { text: "📐 CSAT Drill", callback_data: "menu:csat" },
        { text: "📰 Today's News", callback_data: "menu:news" },
      ],
      [
        { text: "📖 Word of Day", callback_data: "menu:vocab" },
        { text: "💡 Mains Quote", callback_data: "menu:quote" },
      ],
      [
        { text: "📊 My Progress", callback_data: "menu:streak" },
        { text: "🔄 Due Revision", callback_data: "menu:due_revision" },
      ],
    ],
  };
}

function pickLetter(raw: unknown): "A" | "B" | "C" | "D" {
  const s = String(raw || "A").trim().toUpperCase();
  if (s === "B" || s === "C" || s === "D") return s;
  return "A";
}

function normalizeStaticPyq(q: (typeof STATIC_PYQ_DATASET)[number]): NormalizedQuizItem {
  const letters: Array<"A" | "B" | "C" | "D"> = ["A", "B", "C", "D"];
  const options = letters.map((letter, idx) => {
    const match = (q.options || []).find(
      (o) => String(o.key || o.id || "").trim().toUpperCase() === letter
    );
    return {
      key: letter,
      text: match?.text || q.options?.[idx]?.text || `Option ${letter}`,
    };
  });

  const numId = Number(q.id);
  return {
    kind: "p",
    id: String(q.id),
    numericDbId: Number.isInteger(numId) && numId > 0 ? numId : undefined,
    year: q.year,
    subject: q.subject || "General Studies",
    topic: q.topic,
    question: q.question,
    options,
    correctAnswer: pickLetter(q.correctAnswer),
    explanation: q.explanation || "Review the corresponding static chapter for full conceptual clarity.",
  };
}

async function fetchRandomPyq(subjectQuery?: string | null): Promise<NormalizedQuizItem | null> {
  const normalizedSubject = normalizePyqSubjectQuery(subjectQuery || "");

  // Sample directly across all 2,223 bundled PYQs (zero empty-DB round-trips & true uniform sampling)
  let pool = STATIC_PYQ_DATASET;
  if (normalizedSubject) {
    const filtered = pool.filter(
      (q) =>
        q.subject.toLowerCase().includes(normalizedSubject.toLowerCase()) ||
        (q.topic || "").toLowerCase().includes(normalizedSubject.toLowerCase())
    );
    if (filtered.length > 0) pool = filtered;
  }

  if (pool.length > 0) {
    return normalizeStaticPyq(pool[Math.floor(Math.random() * pool.length)]);
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      let query = supabase
        .from("pyqs")
        .select("id, year, subject, topic, question, option_a, option_b, option_c, option_d, correct_answer, explanation")
        .limit(100);

      if (normalizedSubject) {
        query = query.ilike("subject", `%${normalizedSubject}%`);
      }

      const { data } = await query;
      if (data && data.length > 0) {
        const row = data[Math.floor(Math.random() * data.length)];
        return {
          kind: "p",
          id: String(row.id),
          numericDbId: Number(row.id),
          year: Number(row.year) || 2024,
          subject: String(row.subject || "General Studies"),
          topic: row.topic || undefined,
          question: String(row.question || ""),
          options: [
            { key: "A", text: String(row.option_a || "Option A") },
            { key: "B", text: String(row.option_b || "Option B") },
            { key: "C", text: String(row.option_c || "Option C") },
            { key: "D", text: String(row.option_d || "Option D") },
          ],
          correctAnswer: pickLetter(row.correct_answer),
          explanation: String(row.explanation || "Review the static concept notes in WHYNOTUPSC."),
        };
      }
    } catch {}
  }

  return null;
}

function pickCsatQuestion(categoryQuery?: string | null): NormalizedQuizItem | null {
  let pool = CSAT_BANK;
  if (categoryQuery) {
    const c = categoryQuery.trim().toLowerCase();
    const filtered = pool.filter(
      (q) =>
        q.category.toLowerCase().includes(c) ||
        (q.subtopic || "").toLowerCase().includes(c)
    );
    if (filtered.length > 0) pool = filtered;
  }
  if (pool.length === 0) return null;

  const q = pool[Math.floor(Math.random() * pool.length)];
  return {
    kind: "c",
    id: q.id,
    year: q.year,
    subject: `CSAT • ${q.category}`,
    topic: q.subtopic,
    passage: q.passage,
    question: q.question,
    options: (["A", "B", "C", "D"] as const).map((letter, idx) => {
      const m = q.options.find((o) => o.id.toUpperCase() === letter);
      return { key: letter, text: m?.text || q.options[idx]?.text || `Option ${letter}` };
    }),
    correctAnswer: pickLetter(q.correctAnswer),
    explanation: q.explanation || "Practice similar problems in the CSAT Lab.",
    extraTip: q.formulaTrick || q.trapInsight,
  };
}

function formatInteractiveQuizHtml(item: NormalizedQuizItem, heading: string): {
  html: string;
  markup: ReplyMarkup;
} {
  let html = `<b>${escapeHtml(heading)}</b>\n`;
  html += `<i>${escapeHtml(item.year)} &middot; ${escapeHtml(item.subject)}${item.topic ? ` — ${escapeHtml(item.topic)}` : ""}</i>\n\n`;
  if (item.passage) {
    html += `<blockquote>${escapeHtml(item.passage.slice(0, 700))}</blockquote>\n\n`;
  }
  html += `<b>Q:</b> ${escapeHtml(item.question)}\n\n`;
  html += item.options
    .map((o) => `<b>${o.key}.</b> ${escapeHtml(o.text)}`)
    .join("\n");
  html += `\n\n<i>Tap an option below to check your answer:</i>`;

  const markup: ReplyMarkup = {
    inline_keyboard: [
      [
        { text: "A", callback_data: encodeQuizCallback(item.kind, item.id, "A", item.correctAnswer) },
        { text: "B", callback_data: encodeQuizCallback(item.kind, item.id, "B", item.correctAnswer) },
        { text: "C", callback_data: encodeQuizCallback(item.kind, item.id, "C", item.correctAnswer) },
        { text: "D", callback_data: encodeQuizCallback(item.kind, item.id, "D", item.correctAnswer) },
      ],
    ],
  };

  return { html, markup };
}

async function lookupLinkedUserId(chatId: string | number): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("profiles")
      .select("id")
      .eq("telegram_chat_id", String(chatId))
      .maybeSingle();
    return data?.id || null;
  } catch {
    return null;
  }
}

async function lookupQuizExplanation(
  kind: "p" | "c",
  id: string
): Promise<{ explanation: string; subject: string; topic: string; question: string; tip?: string } | null> {
  if (kind === "c") {
    const q = CSAT_BANK.find((item) => item.id === id);
    if (!q) return null;
    return {
      explanation: q.explanation || "",
      subject: `CSAT • ${q.category}`,
      topic: q.subtopic || q.category,
      question: q.question,
      tip: q.formulaTrick || q.trapInsight,
    };
  }

  const numId = Number(id);
  if (isSupabaseConfigured() && Number.isInteger(numId) && numId > 0) {
    try {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("pyqs")
        .select("subject, topic, question, explanation")
        .eq("id", numId)
        .maybeSingle();
      if (data) {
        return {
          explanation: String(data.explanation || ""),
          subject: String(data.subject || "General Studies"),
          topic: String(data.topic || "General"),
          question: String(data.question || ""),
        };
      }
    } catch {}
  }

  const staticQ = STATIC_PYQ_DATASET.find((item) => String(item.id) === id);
  if (!staticQ) return null;
  return {
    explanation: staticQ.explanation || "",
    subject: staticQ.subject,
    topic: staticQ.topic,
    question: staticQ.question,
  };
}

async function handleSendDailyQuiz(token: string, chatId: string | number) {
  if (STATIC_PYQ_DATASET.length === 0) {
    await sendTelegramMessage(token, chatId, "🎯 No quiz questions are currently loaded.");
    return;
  }
  const dayIndex = Math.floor(Date.now() / (24 * 60 * 60 * 1000)) % STATIC_PYQ_DATASET.length;
  const item = normalizeStaticPyq(STATIC_PYQ_DATASET[dayIndex]);
  const fitsNativePoll =
    item.question.length <= 290 &&
    item.options.every((o) => o.text.length <= 95);

  if (fitsNativePoll) {
    const correctIdx = ["A", "B", "C", "D"].indexOf(item.correctAnswer);
    const pollRes = await sendTelegramPoll(
      token,
      chatId,
      `[${item.year} ${item.subject}] ${item.question}`,
      item.options.map((o) => `${o.key}. ${o.text}`),
      correctIdx,
      item.explanation
    );
    if (pollRes.ok) return;
  }

  const { html, markup } = formatInteractiveQuizHtml(item, "🎯 DAILY QUIZ");
  await sendTelegramMessage(token, chatId, html, { replyMarkup: markup });
}

async function handleSendTodayNews(token: string, chatId: string | number) {
  const news = await getDailyCurrentAffairs();
  const top = news.slice(0, 4);
  if (top.length === 0) {
    await sendTelegramMessage(token, chatId, "📰 Today's editorial digest is being refreshed. Try again shortly.");
    return;
  }

  let html = `<b>📰 DAILY EDITORIAL DIGEST</b>\n<i>${escapeHtml(getISTDateKey(0))} (IST)</i>\n\n`;
  top.forEach((n, idx) => {
    html += `<b>${idx + 1}. [${escapeHtml(n.gsPaper || "GS-2")}] ${escapeHtml(n.title)}</b>\n`;
    html += `${escapeHtml((n.summary || "").slice(0, 220))}\n`;
    if (n.sourceUrl) {
      html += `<a href="${escapeHtml(n.sourceUrl)}">Read full editorial →</a>\n`;
    }
    html += `\n`;
  });
  await sendTelegramMessage(token, chatId, html, {
    replyMarkup: {
      inline_keyboard: [
        [
          { text: "🎯 Daily Quiz", callback_data: "menu:daily_quiz" },
          { text: "📖 Word of Day", callback_data: "menu:vocab" },
        ],
      ],
    },
  });
}

async function handleSendVocab(token: string, chatId: string | number) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("daily_vocabulary")
        .select("word, meaning, upsc_context, example_sentence, category")
        .limit(50);

      if (data && data.length > 0) {
        const idx = Math.floor(Date.now() / (24 * 60 * 60 * 1000)) % data.length;
        const v = data[idx];
        const html =
          `<b>📖 UPSC WORD OF THE DAY</b>\n\n` +
          `<b>${escapeHtml(v.word)}</b> <i>(${escapeHtml(v.category || "Governance")})</i>\n\n` +
          `<b>Meaning:</b> ${escapeHtml(v.meaning)}\n\n` +
          (v.upsc_context ? `<b>GS Context:</b> ${escapeHtml(v.upsc_context)}\n\n` : "") +
          (v.example_sentence ? `<i>"${escapeHtml(v.example_sentence)}"</i>` : "");
        await sendTelegramMessage(token, chatId, html);
        return;
      }
    } catch {}
  }

  const idx = Math.floor(Date.now() / (24 * 60 * 60 * 1000)) % FALLBACK_UPSC_VOCAB.length;
  const v = FALLBACK_UPSC_VOCAB[idx];
  const html =
    `<b>📖 UPSC WORD OF THE DAY</b>\n\n` +
    `<b>${escapeHtml(v.word)}</b> <i>(${escapeHtml(v.category)})</i>\n\n` +
    `<b>Meaning:</b> ${escapeHtml(v.meaning)}\n\n` +
    `<b>GS Context:</b> ${escapeHtml(v.upsc_context)}\n\n` +
    `<i>"${escapeHtml(v.example_sentence)}"</i>`;
  await sendTelegramMessage(token, chatId, html);
}

async function handleSendQuote(token: string, chatId: string | number) {
  if (QUOTES_BANK.length === 0) {
    await sendTelegramMessage(token, chatId, "💡 Quotes vault is empty.");
    return;
  }
  const q = QUOTES_BANK[Math.floor(Math.random() * QUOTES_BANK.length)];
  const papers = (q.applicablePapers || []).join(", ");
  const html =
    `<b>💡 MAINS &amp; ESSAY QUOTE</b>\n\n` +
    `<blockquote>"${escapeHtml(q.quote)}"</blockquote>\n` +
    `— <b>${escapeHtml(q.author || "Thinker")}</b>\n\n` +
    (q.theme ? `<b>Theme:</b> ${escapeHtml(q.theme)}\n` : "") +
    (papers ? `<b>Papers:</b> ${escapeHtml(papers)}\n` : "") +
    (q.placement ? `<b>Usage Tip:</b> ${escapeHtml(q.placement)}` : "");
  await sendTelegramMessage(token, chatId, html, {
    replyMarkup: {
      inline_keyboard: [[{ text: "💡 Another Quote →", callback_data: "menu:quote" }]],
    },
  });
}

async function handleSendUserStreak(token: string, chatId: string | number) {
  const userId = await lookupLinkedUserId(chatId);
  if (!userId || !isSupabaseConfigured()) {
    await sendTelegramMessage(
      token,
      chatId,
      `🔗 <b>Link your WHYNOTUPSC account first!</b>\nOpen <b>Settings → Telegram Daily Coach</b> on the web app and tap <b>Connect Telegram</b> to view your live streak, accuracy, tasks, and due revisions.`
    );
    return;
  }

  const supabase = createAdminClient();
  const t = await fetchUserWeeklyTelemetry(supabase, userId);
  const html =
    `<b>📊 PERSONAL 7-DAY TELEMETRY</b>\n` +
    `<i>Cadet: ${escapeHtml(t.displayName)}</i>\n\n` +
    `🔥 <b>Streak:</b> ${t.streakDays} days\n` +
    `⏱️ <b>Focus Hours:</b> ${t.totalStudyHours.toFixed(1)}h / ${t.weeklyTargetHours}h target\n` +
    `⚡ <b>Consistency Score:</b> ${t.consistencyScore}/100\n` +
    `🎯 <b>PYQ Accuracy:</b> ${t.pyqAccuracy}% (${t.pyqCorrectCount}/${t.pyqAttemptsCount})\n` +
    `✍️ <b>Mains Answers:</b> ${t.mainsAnswersCount}\n` +
    `🔄 <b>Due SM-2 Revisions:</b> ${t.dueRevisionsCount}\n` +
    `📋 <b>Pending Tasks:</b> ${t.pendingTasksCount} (Done: ${t.completedTasksCount})`;

  await sendTelegramMessage(token, chatId, html, {
    replyMarkup: {
      inline_keyboard: [
        [
          { text: "📋 Today's Plan", callback_data: "menu:today_plan" },
          { text: "🔄 Due Revision", callback_data: "menu:due_revision" },
        ],
      ],
    },
  });
}

async function handleSendTodayPlan(token: string, chatId: string | number) {
  const userId = await lookupLinkedUserId(chatId);
  if (!userId || !isSupabaseConfigured()) {
    await sendTelegramMessage(token, chatId, "🔗 Link your account via <b>Settings → Telegram Daily Coach</b> to view today's study plan.");
    return;
  }

  const today = getISTDateKey(0);
  const supabase = createAdminClient();
  const { data: tasks } = await supabase
    .from("study_tasks")
    .select("title, subject, hours, completed, priority")
    .eq("user_id", userId)
    .eq("plan_date", today)
    .order("completed", { ascending: true })
    .limit(15);

  if (!tasks || tasks.length === 0) {
    await sendTelegramMessage(
      token,
      chatId,
      `📋 <b>No tasks scheduled for ${escapeHtml(today)} (IST).</b>\nAdd one right here:\n<code>/add_task Revise Polity Fundamental Rights</code>`
    );
    return;
  }

  const lines = tasks.map(
    (t) =>
      `${t.completed ? "✅" : "⬜"} <b>${escapeHtml(t.title)}</b> <i>(${escapeHtml(t.subject)} &middot; ${Number(t.hours || 1)}h)</i>`
  );
  await sendTelegramMessage(
    token,
    chatId,
    `<b>📋 TODAY'S STUDY PLAN (${escapeHtml(today)} IST)</b>\n\n${lines.join("\n")}\n\n<i>Tip: Use /add_task &lt;title&gt; to add more.</i>`
  );
}

async function handleSendDueRevision(token: string, chatId: string | number) {
  const userId = await lookupLinkedUserId(chatId);
  if (!userId || !isSupabaseConfigured()) {
    await sendTelegramMessage(token, chatId, "🔗 Link your account via <b>Settings → Telegram Daily Coach</b> to check due SM-2 flashcards.");
    return;
  }

  const today = getISTDateKey(0);
  const supabase = createAdminClient();
  const { data: items } = await supabase
    .from("revision_items")
    .select("topic_name, subject, next_review_date, upsc_importance")
    .eq("user_id", userId)
    .lte("next_review_date", today)
    .order("next_review_date", { ascending: true })
    .limit(8);

  if (!items || items.length === 0) {
    await sendTelegramMessage(token, chatId, "🔄 <b>Zero overdue SM-2 flashcards!</b> You're completely caught up.");
    return;
  }

  const lines = items.map(
    (i, idx) =>
      `${idx + 1}. <b>${escapeHtml(i.topic_name)}</b> — <i>${escapeHtml(i.subject)}</i> (due ${escapeHtml(i.next_review_date)})`
  );
  await sendTelegramMessage(
    token,
    chatId,
    `<b>🔄 DUE SM-2 REVISIONS (${items.length})</b>\n\n${lines.join("\n")}\n\n<i>Open /revision in WHYNOTUPSC to review and update intervals.</i>`
  );
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const token = normalizeBotToken(process.env.TELEGRAM_BOT_TOKEN);
  if (!token) {
    return NextResponse.json({ ok: false, error: "Bot token not configured" }, { status: 400 });
  }

  // Verify Telegram webhook secret token header (fail closed in production if unset)
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (expectedSecret) {
    const providedSecret = request.headers.get("x-telegram-bot-api-secret-token") || "";
    if (!providedSecret || !safeEqual(providedSecret, expectedSecret)) {
      return NextResponse.json({ ok: false, error: "Unauthorized webhook request" }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ ok: false, error: "Webhook secret not configured" }, { status: 503 });
  }

  try {
    const update = await request.json().catch(() => ({}));

    // ------------------------------------------------------------------------
    // 1. INTERACTIVE INLINE BUTTON CALLBACKS (callback_query)
    // ------------------------------------------------------------------------
    if (update?.callback_query) {
      const cq = update.callback_query;
      const cqId = String(cq.id || "");
      const chatId = cq.message?.chat?.id;
      const messageId = cq.message?.message_id as number | undefined;
      const data = String(cq.data || "");

      if (!chatId) {
        await answerCallbackQuery(token, cqId, "Chat context missing.");
        return NextResponse.json({ ok: true });
      }

      // Quick Menu callbacks
      if (data === "menu:daily_quiz") {
        await answerCallbackQuery(token, cqId, "Loading daily quiz...");
        await handleSendDailyQuiz(token, chatId);
        return NextResponse.json({ ok: true });
      }
      if (data === "menu:pyq") {
        await answerCallbackQuery(token, cqId, "Picking a Prelims PYQ...");
        const item = await fetchRandomPyq(null);
        if (item) {
          const { html, markup } = formatInteractiveQuizHtml(item, "📝 UPSC PRELIMS PYQ");
          await sendTelegramMessage(token, chatId, html, { replyMarkup: markup });
        }
        return NextResponse.json({ ok: true });
      }
      if (data === "menu:csat") {
        await answerCallbackQuery(token, cqId, "Picking a CSAT drill...");
        const item = pickCsatQuestion(null);
        if (item) {
          const { html, markup } = formatInteractiveQuizHtml(item, "📐 CSAT DRILL");
          await sendTelegramMessage(token, chatId, html, { replyMarkup: markup });
        }
        return NextResponse.json({ ok: true });
      }
      if (data === "menu:news") {
        await answerCallbackQuery(token, cqId, "Fetching editorial digest...");
        await handleSendTodayNews(token, chatId);
        return NextResponse.json({ ok: true });
      }
      if (data === "menu:vocab") {
        await answerCallbackQuery(token, cqId, "Fetching Word of the Day...");
        await handleSendVocab(token, chatId);
        return NextResponse.json({ ok: true });
      }
      if (data === "menu:quote") {
        await answerCallbackQuery(token, cqId, "Picking a Mains quote...");
        await handleSendQuote(token, chatId);
        return NextResponse.json({ ok: true });
      }
      if (data === "menu:streak") {
        await answerCallbackQuery(token, cqId, "Loading your telemetry...");
        await handleSendUserStreak(token, chatId);
        return NextResponse.json({ ok: true });
      }
      if (data === "menu:due_revision") {
        await answerCallbackQuery(token, cqId, "Checking SM-2 queue...");
        await handleSendDueRevision(token, chatId);
        return NextResponse.json({ ok: true });
      }
      if (data === "menu:today_plan") {
        await answerCallbackQuery(token, cqId, "Loading today's plan...");
        await handleSendTodayPlan(token, chatId);
        return NextResponse.json({ ok: true });
      }

      // Interactive Quiz Answer callback
      const parsed = parseQuizCallback(data);
      if (parsed) {
        const isCorrect = parsed.choice === parsed.correct;
        await answerCallbackQuery(
          token,
          cqId,
          isCorrect ? "✅ Correct!" : `❌ Incorrect — Answer is ${parsed.correct}`
        );

        const details = await lookupQuizExplanation(parsed.kind, parsed.id);
        let resultHtml = isCorrect
          ? `✅ <b>CORRECT!</b> You picked <b>${parsed.choice}</b>.`
          : `❌ <b>INCORRECT.</b> You picked <b>${parsed.choice}</b> &middot; Correct Answer: <b>${parsed.correct}</b>.`;

        if (details) {
          resultHtml += `\n<i>${escapeHtml(details.subject)}${details.topic ? ` — ${escapeHtml(details.topic)}` : ""}</i>\n\n`;
          resultHtml += `<b>Explanation:</b> ${escapeHtml(details.explanation)}`;
          if (details.tip) {
            resultHtml += `\n\n<b>Trick / Trap Insight:</b> ${escapeHtml(details.tip)}`;
          }
        }

        // Persist attempt/mistake honestly (check DB errors — public.pyqs may be empty when served from static JSON)
        let loggedMsg = "";
        if (parsed.kind === "p" && isSupabaseConfigured()) {
          const userId = await lookupLinkedUserId(chatId);
          const numId = Number(parsed.id);
          if (userId) {
            try {
              const supabase = createAdminClient();
              let attemptSaved = false;
              let mistakeSaved = false;

              if (Number.isInteger(numId) && numId > 0) {
                const { error: attemptErr } = await supabase.from("pyq_attempts").insert({
                  user_id: userId,
                  pyq_id: numId,
                  selected_option: parsed.choice,
                  is_correct: isCorrect,
                  time_spent_seconds: 0,
                  mistake_type: isCorrect ? null : "conceptual_error",
                  notes: "Attempted via Telegram Coach",
                });
                attemptSaved = !attemptErr;
              }

              if (!isCorrect && details) {
                const { error: mistakeErr } = await supabase.from("pyq_mistakes").insert({
                  user_id: userId,
                  pyq_id: Number.isInteger(numId) && numId > 0 ? numId : null,
                  question: details.question.slice(0, 500),
                  subject: details.subject,
                  topic: details.topic,
                  selected_option: parsed.choice,
                  correct_answer: parsed.correct,
                  mistake_type: "conceptual_error",
                  explanation: details.explanation,
                });
                mistakeSaved = !mistakeErr;
              }

              if (mistakeSaved) {
                loggedMsg = "\n\n<i>Added to your Mistake Notebook.</i>";
              } else if (attemptSaved) {
                loggedMsg = "\n\n<i>Logged to your WHYNOTUPSC stats.</i>";
              }
            } catch {}
          }
        }

        const nextMarkup: ReplyMarkup = {
          inline_keyboard: [
            [
              {
                text: parsed.kind === "c" ? "Next CSAT →" : "Next Prelims PYQ →",
                callback_data: parsed.kind === "c" ? "menu:csat" : "menu:pyq",
              },
              { text: "📊 My Progress", callback_data: "menu:streak" },
            ],
          ],
        };

        if (messageId) {
          const edited = await editTelegramMessageText(token, chatId, messageId, resultHtml + loggedMsg, nextMarkup);
          if (!edited) {
            await sendTelegramMessage(token, chatId, resultHtml + loggedMsg, { replyMarkup: nextMarkup });
          }
        } else {
          await sendTelegramMessage(token, chatId, resultHtml + loggedMsg, { replyMarkup: nextMarkup });
        }
        return NextResponse.json({ ok: true });
      }

      await answerCallbackQuery(token, cqId, "Action received.");
      return NextResponse.json({ ok: true });
    }

    // ------------------------------------------------------------------------
    // 2. TEXT MESSAGE COMMANDS
    // ------------------------------------------------------------------------
    const message = update?.message;
    if (!message || !message.chat || !message.text) {
      return NextResponse.json({ ok: true });
    }

    const chatId = message.chat.id;
    const rawText = String(message.text).trim();
    const firstName = String(message.from?.first_name || "Cadet");
    const username = message.from?.username as string | undefined;

    // Normalize command token (strips @BotUsername suffix for group chats & supports short aliases)
    const spaceIdx = rawText.indexOf(" ");
    const rawCmd = spaceIdx === -1 ? rawText : rawText.slice(0, spaceIdx);
    const parsedCmd = rawCmd.startsWith("/") ? rawCmd.split("@")[0].toLowerCase() : "";
    const COMMAND_ALIASES: Record<string, string> = {
      "/pyq": "/prelims_pyq",
      "/quiz": "/daily_quiz",
      "/news": "/today_news",
      "/plan": "/today_plan",
      "/revision": "/due_revision",
      "/mains": "/mains_prompt",
      "/csat": "/csat_drill",
      "/stats": "/streak",
      "/my_stats": "/streak",
    };
    const cmd = COMMAND_ALIASES[parsedCmd] || parsedCmd;
    const args = spaceIdx === -1 ? "" : rawText.slice(spaceIdx + 1).trim();

    // ADMIN: /broadcast, /notice, /alert, /directive
    if (cmd === "/broadcast" || cmd === "/notice" || cmd === "/alert" || cmd === "/directive") {
      if (!isAuthorizedAdmin(chatId, username)) {
        await sendTelegramMessage(token, chatId, "⛔ <b>UNAUTHORIZED:</b> Only the configured administrator can publish broadcasts.");
        return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 403 });
      }

      let rawContent = args;
      let title = "📢 OFFICIAL CADET DIRECTIVE";
      let priority: "Urgent" | "High" | "Normal" = "High";
      let type: "directive" | "announcement" | "alert" | "system" = "directive";

      if (cmd === "/alert") {
        type = "alert";
        priority = "Urgent";
        title = "⚠️ URGENT ADVISORY";
      }

      if (rawContent.includes("|")) {
        const parts = rawContent.split("|");
        title = parts[0].trim();
        rawContent = parts.slice(1).join("|").trim();
      }

      if (!rawContent) {
        await sendTelegramMessage(
          token,
          chatId,
          `ℹ️ <b>FORMAT:</b>\n<code>/broadcast Your message</code>\n<code>/notice Title | Body</code>\n<code>/alert Urgent warning</code>`
        );
        return NextResponse.json({ ok: true });
      }

      const newBroadcast: AdminBroadcastMessage = {
        id: `bc-tg-${Date.now()}`,
        title,
        message: rawContent,
        type,
        priority,
        actionLink: "/dashboard",
        actionLabel: "View Notice Board →",
        createdAt: new Date().toISOString(),
        author: `Admin (${firstName})`,
        isActive: true,
      };

      addBroadcastToStore(newBroadcast);

      let dbSaved = false;
      if (isSupabaseConfigured()) {
        try {
          const supabaseAdmin = createAdminClient();
          const { error } = await supabaseAdmin.from("admin_broadcasts").insert({
            id: newBroadcast.id,
            title: newBroadcast.title,
            message: newBroadcast.message,
            type: newBroadcast.type,
            priority: newBroadcast.priority,
            action_link: newBroadcast.actionLink || null,
            action_label: newBroadcast.actionLabel || null,
            author: newBroadcast.author,
            is_active: true,
            created_at: newBroadcast.createdAt,
          });
          dbSaved = !error;
        } catch {}
      }

      await sendTelegramMessage(
        token,
        chatId,
        `✅ <b>DIRECTIVE PUBLISHED</b>\n\n<b>Title:</b> ${escapeHtml(title)}\n<b>Priority:</b> ${escapeHtml(priority)}\n<b>Database Sync:</b> ${dbSaved ? "Saved to Supabase" : "In-memory only (check DB config)"}`
      );
      return NextResponse.json({ ok: true });
    }

    // ADMIN: /setcommands
    if (cmd === "/setcommands") {
      if (!isAuthorizedAdmin(chatId, username)) {
        await sendTelegramMessage(token, chatId, "⛔ Unauthorized.");
        return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 403 });
      }
      const ok = await registerTelegramCommands(token);
      await sendTelegramMessage(token, chatId, ok ? "✅ Bot command menu registered with Telegram." : "❌ Failed to register command menu.");
      return NextResponse.json({ ok: true });
    }

    // ADMIN: /poll (broadcast native Quiz Poll to channel & subscribers)
    if (cmd === "/poll") {
      if (!isAuthorizedAdmin(chatId, username)) {
        await sendTelegramMessage(token, chatId, "⛔ Unauthorized.");
        return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 403 });
      }
      const item = await fetchRandomPyq(args || null);
      if (!item) {
        await sendTelegramMessage(token, chatId, "No PYQs available to broadcast.");
        return NextResponse.json({ ok: true });
      }

      const targets: string[] = [];
      if (process.env.TELEGRAM_CHANNEL_ID?.trim()) targets.push(process.env.TELEGRAM_CHANNEL_ID.trim());
      if (isSupabaseConfigured()) {
        try {
          const supabase = createAdminClient();
          const { data } = await supabase
            .from("profiles")
            .select("telegram_chat_id")
            .not("telegram_chat_id", "is", null);
          for (const row of data || []) {
            if (row.telegram_chat_id) targets.push(String(row.telegram_chat_id));
          }
        } catch {}
      }
      if (targets.length === 0) targets.push(String(chatId));

      const correctIdx = ["A", "B", "C", "D"].indexOf(item.correctAnswer);
      const summary = await deliverToRecipients(targets, (id) =>
        sendTelegramPoll(
          token,
          id,
          `[${item.year} ${item.subject}] ${item.question}`,
          item.options.map((o) => `${o.key}. ${o.text}`),
          correctIdx,
          item.explanation
        )
      );
      await sendTelegramMessage(
        token,
        chatId,
        `📊 <b>Quiz Poll Dispatched</b>\nSent: ${summary.sent} &middot; Failed: ${summary.failed}`
      );
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /start [link_<token>] or /help
    if (cmd === "/start" || cmd === "/help") {
      if (cmd === "/start" && args.startsWith("lnk_")) {
        const verifiedUserId = verifyTelegramLinkToken(args);
        if (!verifiedUserId) {
          await sendTelegramMessage(
            token,
            chatId,
            "⚠️ <b>Link token invalid or expired.</b>\nGenerate a fresh link from <b>WHYNOTUPSC → Settings → Telegram Daily Coach</b>."
          );
          return NextResponse.json({ ok: true });
        }

        if (!isSupabaseConfigured()) {
          await sendTelegramMessage(token, chatId, "⚠️ Supabase is not configured on the server yet.");
          return NextResponse.json({ ok: true });
        }

        const supabase = createAdminClient();
        // Enforce strict 1-to-1 chat link: detach this chatId from any prior account before reassigning
        await supabase
          .from("profiles")
          .update({ telegram_chat_id: null, updated_at: new Date().toISOString() })
          .eq("telegram_chat_id", String(chatId))
          .neq("id", verifiedUserId);

        const { error } = await supabase
          .from("profiles")
          .update({
            telegram_chat_id: String(chatId),
            telegram_daily_brief: true,
            telegram_revision_nudge: true,
            telegram_weekly_audit: true,
            updated_at: new Date().toISOString(),
          })
          .eq("id", verifiedUserId);

        if (error) {
          await sendTelegramMessage(token, chatId, "❌ Could not link account. Please try again from Settings.");
          return NextResponse.json({ ok: true });
        }

        await sendTelegramMessage(
          token,
          chatId,
          `✅ <b>Telegram Connected!</b>\n\nWelcome <b>${escapeHtml(firstName)}</b>! Your account is now linked for:\n• Daily 7 AM editorial brief &amp; quiz poll\n• Personal /streak, /today_plan &amp; /due_revision\n• Interactive PYQs synced to your Mistake Notebook\n• Quick note capture via <code>/note &lt;text&gt;</code>`,
          { replyMarkup: getMainMenuKeyboard() }
        );
        return NextResponse.json({ ok: true });
      }

      const welcome =
        `<b>🏛️ WHYNOTUPSC DAILY COACH</b>\n\n` +
        `Welcome <b>${escapeHtml(firstName)}</b>! Practice UPSC right inside Telegram:\n\n` +
        `• /daily_quiz — Today's native quiz poll\n` +
        `• /prelims_pyq <i>[subject]</i> — Interactive MCQ (e.g. polity, eco, geo)\n` +
        `• /csat_drill <i>[quant|reasoning|rc]</i> — Paper II practice\n` +
        `• /mains_prompt — Mains question &amp; blueprint\n` +
        `• /today_news — Daily editorial digest\n` +
        `• /vocab &middot; /quote — Daily term &amp; Essay quote\n` +
        `• /streak &middot; /today_plan &middot; /due_revision — Live stats\n` +
        `• /note <i>&lt;text&gt;</i> — Save directly to Notes Vault\n` +
        `• /add_task <i>&lt;task&gt;</i> — Add to today's Study Plan\n` +
        `• /subscribe &middot; /unsubscribe — Manage daily alerts\n\n` +
        `<i>Or send any UPSC question to chat with your AI Strategic Mentor.</i>`;

      await sendTelegramMessage(token, chatId, welcome, { replyMarkup: getMainMenuKeyboard() });
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /subscribe
    if (cmd === "/subscribe") {
      const userId = await lookupLinkedUserId(chatId);
      if (userId) {
        if (isSupabaseConfigured()) {
          try {
            const supabase = createAdminClient();
            await supabase
              .from("profiles")
              .update({
                telegram_daily_brief: true,
                telegram_revision_nudge: true,
                telegram_weekly_audit: true,
                updated_at: new Date().toISOString(),
              })
              .eq("id", userId);
          } catch {}
        }
        await sendTelegramMessage(token, chatId, "✅ Subscribed! Daily briefs, quiz polls, revision nudges, and weekly audits are enabled.");
      } else {
        await sendTelegramMessage(
          token,
          chatId,
          `🔗 To receive personalized briefs &amp; sync your PYQ progress, open <b>WHYNOTUPSC → Settings → Telegram Daily Coach</b> and tap <b>Connect Telegram</b>.`
        );
      }
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /unsubscribe
    if (cmd === "/unsubscribe") {
      if (isSupabaseConfigured()) {
        try {
          const supabase = createAdminClient();
          await supabase
            .from("profiles")
            .update({
              telegram_chat_id: null,
              telegram_daily_brief: false,
              telegram_revision_nudge: false,
              telegram_weekly_audit: false,
              updated_at: new Date().toISOString(),
            })
            .eq("telegram_chat_id", String(chatId));
        } catch {}
      }
      await sendTelegramMessage(token, chatId, "🔕 Unsubscribed and unlinked from daily Telegram notifications. You can reconnect anytime in Settings.");
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /status (public counts for everyone; internal telemetry admin-only)
    if (cmd === "/status") {
      const admin = isAuthorizedAdmin(chatId, username);
      let extraAdminLines = "";
      if (admin) {
        const dbConnected = isSupabaseConfigured();
        let subscriberCount = 0;
        let dbPyqCount = 0;
        if (dbConnected) {
          try {
            const supabase = createAdminClient();
            const [{ count: subCount }, { count: pyqCount }] = await Promise.all([
              supabase.from("profiles").select("id", { count: "exact", head: true }).not("telegram_chat_id", "is", null),
              supabase.from("pyqs").select("id", { count: "exact", head: true }),
            ]);
            subscriberCount = Number(subCount) || 0;
            dbPyqCount = Number(pyqCount) || 0;
          } catch {}
        }
        const aiKeysCount = [
          process.env.GROQ_API_KEY,
          process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
          process.env.OPENROUTER_API_KEY,
          process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY,
        ].filter((k) => Boolean(k && !k.includes("placeholder") && !k.includes("fake"))).length;

        extraAdminLines =
          `\n<b>Admin Telemetry:</b>\n` +
          `• <b>Linked Users:</b> ${subscriberCount}\n` +
          `• <b>DB PYQ Rows:</b> ${dbPyqCount}\n` +
          `• <b>Database:</b> ${dbConnected ? "Supabase Connected" : "Local Fallback"}\n` +
          `• <b>AI Providers:</b> ${aiKeysCount} configured`;
      }

      await sendTelegramMessage(
        token,
        chatId,
        `<b>⚡ WHYNOTUPSC CONTENT ARCHIVE</b>\n\n` +
          `• <b>Prelims PYQs:</b> ${STATIC_PYQ_DATASET.length}\n` +
          `• <b>Mains PYQs:</b> ${STATIC_MAINS_PYQ_DATASET.length}\n` +
          `• <b>CSAT Bank:</b> ${CSAT_BANK.length} questions\n` +
          `• <b>Quotes Vault:</b> ${QUOTES_BANK.length} quotes` +
          extraAdminLines
      );
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /daily_quiz
    if (cmd === "/daily_quiz") {
      await handleSendDailyQuiz(token, chatId);
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /prelims_pyq [subject]
    if (cmd === "/prelims_pyq") {
      const item = await fetchRandomPyq(args || null);
      if (!item) {
        await sendTelegramMessage(token, chatId, "📝 No matching PYQs found.");
        return NextResponse.json({ ok: true });
      }
      const { html, markup } = formatInteractiveQuizHtml(item, "📝 UPSC PRELIMS PYQ");
      await sendTelegramMessage(token, chatId, html, { replyMarkup: markup });
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /csat_drill [category]
    if (cmd === "/csat_drill") {
      const item = pickCsatQuestion(args || null);
      if (!item) {
        await sendTelegramMessage(token, chatId, "📐 No CSAT questions found.");
        return NextResponse.json({ ok: true });
      }
      const { html, markup } = formatInteractiveQuizHtml(item, "📐 CSAT DRILL");
      await sendTelegramMessage(token, chatId, html, { replyMarkup: markup });
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /mains_prompt (samples uniformly across all 100 bundled Mains PYQs)
    if (cmd === "/mains_prompt") {
      if (STATIC_MAINS_PYQ_DATASET.length > 0) {
        const randomMains = STATIC_MAINS_PYQ_DATASET[Math.floor(Math.random() * STATIC_MAINS_PYQ_DATASET.length)];
        const rawOutline = (randomMains as { modelAnswerOutline?: unknown; modelAnswer?: unknown }).modelAnswerOutline
          ?? (randomMains as { modelAnswer?: unknown }).modelAnswer;
        const outlineText = Array.isArray(rawOutline)
          ? rawOutline.slice(0, 6).map((o) => `• ${escapeHtml(o)}`).join("\n")
          : typeof rawOutline === "string" && rawOutline.trim()
          ? escapeHtml(rawOutline.trim().slice(0, 900))
          : "• Structure into Introduction context, 3 balanced dimensions, and a constitutional conclusion.";
        await sendTelegramMessage(
          token,
          chatId,
          `<b>✍️ UPSC MAINS DRILL (${escapeHtml(randomMains.paper)} — ${randomMains.marks}M)</b>\n\n<b>Question:</b>\n${escapeHtml(randomMains.question)}\n\n<b>Blueprint / Model Answer Excerpt:</b>\n${outlineText}`
        );
        return NextResponse.json({ ok: true });
      }

      if (isSupabaseConfigured()) {
        try {
          const supabase = createAdminClient();
          const { data } = await supabase
            .from("mains_pyqs")
            .select("year, paper, marks, word_limit, question, dimensions, framework")
            .limit(100);

          if (data && data.length > 0) {
            const q = data[Math.floor(Math.random() * data.length)];
            const dims = Array.isArray(q.dimensions) ? q.dimensions.map((d: string) => `• ${escapeHtml(d)}`).join("\n") : "";
            const html =
              `<b>✍️ UPSC MAINS DRILL</b>\n` +
              `<i>${escapeHtml(q.year)} &middot; ${escapeHtml(q.paper)} &middot; ${q.marks || 15}M / ${q.word_limit || 250}w</i>\n\n` +
              `<b>Question:</b>\n${escapeHtml(q.question)}\n\n` +
              (dims ? `<b>Key Dimensions:</b>\n${dims}\n\n` : "") +
              (q.framework ? `<b>Framework:</b> ${escapeHtml(q.framework)}` : "");
            await sendTelegramMessage(token, chatId, html);
            return NextResponse.json({ ok: true });
          }
        } catch {}
      }

      await sendTelegramMessage(
        token,
        chatId,
        "✍️ <b>Mains Question Bank is currently unavailable.</b> Try again shortly or open /mains-pyqs on the web app."
      );
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /today_news
    if (cmd === "/today_news") {
      await handleSendTodayNews(token, chatId);
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /vocab
    if (cmd === "/vocab") {
      await handleSendVocab(token, chatId);
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /quote
    if (cmd === "/quote") {
      await handleSendQuote(token, chatId);
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /streak
    if (cmd === "/streak") {
      await handleSendUserStreak(token, chatId);
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /today_plan
    if (cmd === "/today_plan") {
      await handleSendTodayPlan(token, chatId);
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /due_revision
    if (cmd === "/due_revision") {
      await handleSendDueRevision(token, chatId);
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /note <text> — Quick-capture directly into Notes Vault
    if (cmd === "/note") {
      if (!args) {
        await sendTelegramMessage(token, chatId, "ℹ️ Format: <code>/note Article 32 is the heart and soul of the Constitution</code>");
        return NextResponse.json({ ok: true });
      }
      const userId = await lookupLinkedUserId(chatId);
      if (!userId || !isSupabaseConfigured()) {
        await sendTelegramMessage(token, chatId, "🔗 Link your account via <b>Settings → Telegram Daily Coach</b> to save notes to your Vault.");
        return NextResponse.json({ ok: true });
      }
      const subject = detectNoteSubject(args);
      const title = args.length > 60 ? `${args.slice(0, 57)}...` : args;
      const supabase = createAdminClient();
      const { error } = await supabase.from("notes").insert({
        user_id: userId,
        subject,
        topic: "Telegram Quick Capture",
        title,
        content: args,
        tags: ["telegram", subject.toLowerCase()],
      });
      await sendTelegramMessage(
        token,
        chatId,
        error
          ? "❌ Failed to save note."
          : `✅ <b>Saved to Notes Vault</b>\nSubject: <i>${escapeHtml(subject)}</i>\n“${escapeHtml(title)}”`
      );
      return NextResponse.json({ ok: true });
    }

    // COMMAND: /add_task <title> — Add task to today's Study Plan (IST date + collision-free UUID)
    if (cmd === "/add_task") {
      if (!args) {
        await sendTelegramMessage(token, chatId, "ℹ️ Format: <code>/add_task Complete 20 Polity PYQs</code>");
        return NextResponse.json({ ok: true });
      }
      const userId = await lookupLinkedUserId(chatId);
      if (!userId || !isSupabaseConfigured()) {
        await sendTelegramMessage(token, chatId, "🔗 Link your account via <b>Settings → Telegram Daily Coach</b> to add study tasks.");
        return NextResponse.json({ ok: true });
      }
      const today = getISTDateKey(0);
      const subject = detectNoteSubject(args);
      const supabase = createAdminClient();
      const { error } = await supabase.from("study_tasks").insert({
        id: `tg-task-${randomUUID()}`,
        user_id: userId,
        plan_date: today,
        subject,
        title: args.slice(0, 160),
        hours: 1.0,
        completed: false,
        task_type: "Study",
        priority: "Medium",
      });
      await sendTelegramMessage(
        token,
        chatId,
        error
          ? "❌ Failed to add task."
          : `✅ <b>Added to Today's Plan (${escapeHtml(today)} IST)</b>\n${escapeHtml(args)} <i>(${escapeHtml(subject)} &middot; 1h)</i>`
      );
      return NextResponse.json({ ok: true });
    }

    // Guard unknown slash commands so typos don't burn AI quota
    if (cmd && cmd !== "/ask") {
      await sendTelegramMessage(
        token,
        chatId,
        `❓ Unknown command: <code>${escapeHtml(cmd)}</code>\nTap /help to see all commands, or send a normal question to chat with the AI Mentor.`
      );
      return NextResponse.json({ ok: true });
    }

    // DEFAULT / /ask: AI Strategic Mentor Query (typing indicator + per-chat rate limit)
    const prompt = cmd === "/ask" ? args : rawText;
    if (!prompt) {
      await sendTelegramMessage(token, chatId, "ℹ️ Format: <code>/ask Explain Basic Structure doctrine in 5 bullets</code>");
      return NextResponse.json({ ok: true });
    }

    const aiRl = checkTelegramAiRateLimit(chatId);
    if (!aiRl.allowed) {
      await sendTelegramMessage(
        token,
        chatId,
        `⏳ Hourly AI mentor limit reached for this chat. Please wait ~${aiRl.resetMinutes} min (all quiz, PYQ, news, and note commands remain unlimited!).`
      );
      return NextResponse.json({ ok: true });
    }

    await sendTelegramChatAction(token, chatId, "typing");

    const aiResponse = await queryAI({
      systemPrompt: UPSC_MENTOR_SYSTEM_PROMPT,
      prompt,
      maxTokens: 600,
    });

    const reply =
      aiResponse.success && aiResponse.data?.text
        ? aiResponse.data.text
        : "I am ready to assist with your civil services preparation strategy.";

    await sendTelegramMessage(
      token,
      chatId,
      `<b>🤖 WHYNOTUPSC STRATEGIC MENTOR</b>\n\n${escapeHtml(reply)}`
    );
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Webhook processing error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
