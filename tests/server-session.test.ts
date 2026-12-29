import assert from "assert";
import {
  createSessionToken,
  verifySessionToken,
  safeEqual,
} from "../lib/auth/server-session";
import { CadetProfile } from "../lib/core/user-context";

export async function runServerSessionTests() {
  console.log("  ▶ [Test Suite] Server Session Signing & Timing-Safe Auth");

  const prevSecret = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = "test_only_ephemeral_signing_secret_32bytes";

  try {
    const sampleUser: CadetProfile = {
      id: "cadet_test_123",
      email: "cadet@example.com",
      fullName: "Test Cadet",
      targetYear: 2027,
      role: "USER",
      createdAt: "2026-01-01T00:00:00.000Z",
      lastActiveAt: "2026-01-01T00:00:00.000Z",
    };

    // 1. Constant-time equality
    assert.strictEqual(safeEqual("abc123", "abc123"), true);
    assert.strictEqual(safeEqual("abc123", "abc124"), false);
    assert.strictEqual(safeEqual("short", "much_longer_value"), false);
    console.log("    ✔ Timing-safe comparison verified");

    // 2. Round-trip sign & verify
    const token = createSessionToken(sampleUser);
    assert.ok(token && token.includes("."), "Expected signed token");
    const verified = verifySessionToken(token);
    assert.strictEqual(verified?.id, sampleUser.id);
    assert.strictEqual(verified?.email, sampleUser.email);
    assert.strictEqual(verified?.role, "USER");
    console.log("    ✔ Signed session round-trip verified");

    // 3. Tampered payload rejected
    const [payloadPart, sigPart] = token!.split(".");
    const tamperedPayload = Buffer.from(
      JSON.stringify({
        user: { ...sampleUser, role: "SUPER_ADMIN" },
        exp: Date.now() + 60_000,
      }),
      "utf8"
    ).toString("base64url");
    assert.strictEqual(verifySessionToken(`${tamperedPayload}.${sigPart}`), null);
    assert.strictEqual(verifySessionToken(`${payloadPart}.invalid_sig`), null);
    assert.strictEqual(verifySessionToken("malformed-token"), null);
    console.log("    ✔ Tampered and malformed tokens rejected");

    // 4. Secret change invalidates existing token
    process.env.SESSION_SECRET = "different_signing_secret_value_32bytes";
    assert.strictEqual(verifySessionToken(token), null);
    console.log("    ✔ Secret rotation invalidates prior tokens");

    // 5. Missing secret fails closed
    delete process.env.SESSION_SECRET;
    const prevAdminPw = process.env.ADMIN_PASSWORD;
    const prevSvc = process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.ADMIN_PASSWORD;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    assert.strictEqual(createSessionToken(sampleUser), null);
    assert.strictEqual(verifySessionToken(token), null);
    if (prevAdminPw !== undefined) process.env.ADMIN_PASSWORD = prevAdminPw;
    if (prevSvc !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = prevSvc;
    console.log("    ✔ Missing secret fails closed");
  } finally {
    if (prevSecret !== undefined) {
      process.env.SESSION_SECRET = prevSecret;
    } else {
      delete process.env.SESSION_SECRET;
    }
  }
}
