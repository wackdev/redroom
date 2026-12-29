import assert from "assert";
import { NextRequest } from "next/server";
import { checkRateLimit } from "../lib/ai/rate-limiter";

export async function runRateLimiterTests() {
  console.log("  ▶ [Test Suite] Sliding-Window Rate Limiter & Header Spoofing Guard");

  const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;

  try {
    const ip = `203.0.113.${Math.floor(Math.random() * 200) + 1}`;
    const mkReq = (cadetHeader: string) =>
      new NextRequest("https://example.com/api/assistant", {
        headers: {
          "x-forwarded-for": ip,
          "x-cadet-id": cadetHeader,
        },
      });

    // 1. Allows up to maxRequests and rejects the next call even when x-cadet-id changes
    const r1 = await checkRateLimit(mkReq("spoof-1"), { maxRequests: 2, windowSeconds: 60 });
    const r2 = await checkRateLimit(mkReq("spoof-2"), { maxRequests: 2, windowSeconds: 60 });
    const r3 = await checkRateLimit(mkReq("spoof-3"), { maxRequests: 2, windowSeconds: 60 });

    assert.strictEqual(r1.allowed, true);
    assert.strictEqual(r1.remaining, 1);
    assert.strictEqual(r2.allowed, true);
    assert.strictEqual(r2.remaining, 0);
    assert.strictEqual(r3.allowed, false);
    assert.ok(r3.resetSeconds > 0, "Expected positive resetSeconds when rate limited");
    console.log("    ✔ Sliding-window quota & spoofed x-cadet-id rejection verified");
  } finally {
    if (prevUrl !== undefined) process.env.UPSTASH_REDIS_REST_URL = prevUrl;
    if (prevToken !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = prevToken;
  }
}
