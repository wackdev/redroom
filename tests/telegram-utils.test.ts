import assert from "assert";
import {
  createTelegramLinkToken,
  detectNoteSubject,
  encodeQuizCallback,
  escapeHtml,
  generateWeeklyDigestHtml,
  normalizePyqSubjectQuery,
  parseQuizCallback,
  splitTelegramMessage,
  verifyTelegramLinkToken,
} from "../lib/telegram/bot-utils";

export function runTelegramUtilsTests() {
  console.log("  ▶ [Test Suite] Telegram Bot Utilities, HTML Safety & HMAC Linking");

  const prevSecret = process.env.SESSION_SECRET;
  try {
    process.env.SESSION_SECRET = "test-telegram-hmac-secret-32-chars-minimum!!";

    // 1. HTML escaping
    const escaped = escapeHtml(`<script>alert("x") & 'y'</script>`);
    assert.strictEqual(escaped, "&lt;script&gt;alert(&quot;x&quot;) &amp; 'y'&lt;/script&gt;");
    assert.ok(!escapeHtml("a_b*c[d]").includes("<"));
    console.log("    ✔ HTML escaping verified");

    // 2. Message chunking respects maxLen
    const longMsg = Array.from({ length: 120 }, (_, i) => `Line ${i}: UPSC Polity revision point`).join("\n");
    const chunks = splitTelegramMessage(longMsg, 500);
    assert.ok(chunks.length > 3);
    assert.ok(chunks.every((c) => c.length <= 500));
    console.log("    ✔ Long message splitting verified");

    // 3. HMAC Telegram deep-link token round-trip (fits Telegram 64-char start payload limit)
    const userId = "123e4567-e89b-12d3-a456-426614174000";
    const token = createTelegramLinkToken(userId, 600);
    assert.ok(token && token.startsWith("lnk_"));
    assert.ok(token!.length <= 64, `Token too long for Telegram deep-link: ${token!.length}`);
    assert.strictEqual(verifyTelegramLinkToken(token), userId);

    // Tampered token rejected
    const tampered = `${token!.slice(0, -2)}AA`;
    assert.strictEqual(verifyTelegramLinkToken(tampered), null);

    // Non-UUID rejected
    assert.strictEqual(createTelegramLinkToken("not-a-uuid"), null);

    // Secret rotation invalidates token
    process.env.SESSION_SECRET = "rotated-secret-value-different-32-chars-min";
    assert.strictEqual(verifyTelegramLinkToken(token), null);

    // Expired token rejected
    const expiredToken = createTelegramLinkToken(userId, -10);
    assert.strictEqual(verifyTelegramLinkToken(expiredToken), null);
    console.log("    ✔ HMAC deep-link token round-trip, tamper, rotation & expiry verified");

    // 4. Quiz callback encode/parse
    const cb = encodeQuizCallback("p", 12345, "B", "C");
    assert.ok(cb.length <= 64);
    assert.deepStrictEqual(parseQuizCallback(cb), {
      kind: "p",
      id: "12345",
      choice: "B",
      correct: "C",
    });
    assert.strictEqual(parseQuizCallback("invalid"), null);
    assert.strictEqual(parseQuizCallback("q:p:1:Z:A"), null);
    console.log("    ✔ Quiz callback encoding/parsing verified");

    // 5. Subject normalization & note auto-tagging
    assert.strictEqual(normalizePyqSubjectQuery("pol"), "Polity");
    assert.strictEqual(normalizePyqSubjectQuery("eco"), "Economy");
    assert.strictEqual(normalizePyqSubjectQuery("ir"), "International Relations");
    assert.strictEqual(detectNoteSubject("RBI raised repo rate to control inflation"), "Economy");
    assert.strictEqual(detectNoteSubject("Supreme Court invoked Article 142"), "Polity");
    console.log("    ✔ Subject normalization & quick-note auto-tagging verified");

    // 6. Printable HTML digest escapes untrusted fields
    const html = generateWeeklyDigestHtml(
      {
        userId,
        displayName: `Cadet <script>xss</script>`,
        email: "cadet@example.com",
        streakDays: 7,
        dailyGoalHours: 6,
        weeklyTargetHours: 42,
        totalStudyHours: 31.5,
        pyqAttemptsCount: 40,
        pyqCorrectCount: 30,
        pyqAccuracy: 75,
        dueRevisionsCount: 2,
        pendingTasksCount: 1,
        completedTasksCount: 10,
        mainsAnswersCount: 3,
        consistencyScore: 81,
        subjectHours: { Polity: 12.5, Economy: 8.0 },
        topDueTopics: ["Article 32 & Writs"],
        pendingTaskTitles: ["Revise Monetary Policy"],
      },
      "2026-12-22",
      "2026-12-29"
    );
    assert.ok(html.includes("<!DOCTYPE html>"));
    assert.ok(html.includes("&lt;script&gt;xss&lt;/script&gt;"));
    assert.ok(!html.includes("<script>xss</script>"));
    assert.ok(html.includes("31.5h"));
    console.log("    ✔ Printable HTML digest generation & XSS escaping verified");
  } finally {
    if (prevSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = prevSecret;
  }
}
