import assert from "assert";
import fs from "fs";
import path from "path";

export function runWave5HygieneAndCiTests() {
  console.log("\n  ▶ [Test Suite] Wave 5: Brand Hygiene, Demo Cleanup & CI Pipeline");

  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf8");

  // 1. User-facing runtime strings must use WHYNOTUPSC (no stale REDROOM prompts/alerts/headers)
  const runtimeChecks: Array<{ file: string; forbidden: string[] }> = [
    { file: "lib/ai/models.ts", forbidden: ["WHYNOTUPSC REDROOM"] },
    { file: "lib/ai/prompts/index.ts", forbidden: ["You are REDROOM"] },
    { file: "lib/study/study-plan-engine.ts", forbidden: ["in REDROOM Revision queue"] },
    { file: "components/PushNotificationManager.tsx", forbidden: ["REDROOM Notifications Activated"] },
    { file: "lib/sync/dispatcher.ts", forbidden: ["REDROOM SYNC OUTBOX ALERT"] },
    { file: "app/api/telegram/dispatch/route.ts", forbidden: ["REDROOM CADET ALERT"] },
    { file: "app/api/assistant/route.ts", forbidden: ["https://redroom.upsc", "REDROOM UPSC OS"] },
  ];

  for (const check of runtimeChecks) {
    const content = read(check.file);
    for (const bad of check.forbidden) {
      assert.ok(!content.includes(bad), `Stale string "${bad}" found in ${check.file}`);
    }
  }
  console.log(`    ✔ Brand hygiene verified across ${runtimeChecks.length} runtime files`);

  // 2. Leaderboard & Battle Arena must not display fabricated human profiles
  const leaderboard = read("app/leaderboard/page.tsx");
  assert.ok(!leaderboard.includes("Aarav Sharma"), "Leaderboard must not hardcode Aarav Sharma");
  assert.ok(!leaderboard.includes("Pooja Verma"), "Leaderboard must not hardcode Pooja Verma");
  assert.ok(!leaderboard.includes("totalXP: 6450"), "Leaderboard must not fabricate user XP");
  assert.ok(leaderboard.includes("/api/leaderboard"), "Leaderboard must fetch live /api/leaderboard");

  const battleArena = read("components/chill-zone/MultiplayerBattleArena.tsx");
  assert.ok(!battleArena.includes("Rohan Verma"), "Battle arena must not impersonate real peer Rohan Verma");
  assert.ok(!battleArena.includes("Aarav K."), "Battle arena must not impersonate real peer Aarav K.");
  assert.ok(!battleArena.includes("1,420 Aspirants"), "Battle arena must not hardcode fake online user count");
  assert.ok(battleArena.includes("AI Bot"), "Battle arena must label simulated rivals transparently as AI Bots");

  const studyPlanEngine = read("lib/study/study-plan-engine.ts");
  assert.ok(!/NextIAS/i.test(studyPlanEngine), "Study plan engine must not leak coaching brand names");

  const adminUserDetail = read("app/admin/users/[id]/page.tsx");
  assert.ok(!adminUserDetail.includes("184 Days"), "Admin user detail must not hardcode account age");
  assert.ok(!adminUserDetail.includes("1,420 pts"), "Admin user detail must not hardcode game score");
  assert.ok(!adminUserDetail.includes("94.2%"), "Admin user detail must not hardcode retention index");
  console.log("    ✔ Demo cleanup verified: live leaderboard, honest admin detail & transparent AI bots");

  // 3. Extracted Mains components exist and are wired into app/mains-pyqs/page.tsx
  assert.ok(fs.existsSync(path.join(root, "components/mains/MainsModelAnswerBox.tsx")));
  assert.ok(fs.existsSync(path.join(root, "components/mains/MainsDirectiveGuideDrawer.tsx")));
  const mainsPage = read("app/mains-pyqs/page.tsx");
  assert.ok(mainsPage.includes("MainsModelAnswerBox"), "Mains page must use extracted MainsModelAnswerBox");
  assert.ok(mainsPage.includes("MainsDirectiveGuideDrawer"), "Mains page must use extracted MainsDirectiveGuideDrawer");
  console.log("    ✔ Extracted Mains components verified");

  // 4. CI workflow verifies typecheck, lint, test, seed, and build
  const ci = read(".github/workflows/ci.yml");
  for (const cmd of ["tsc --noEmit", "npm run lint", "npm run test", "npm run seed", "npm run build"]) {
    assert.ok(ci.includes(cmd), `CI workflow must run "${cmd}"`);
  }
  console.log("    ✔ GitHub Actions CI pipeline verified (typecheck, lint, test, seed, build)");
}
