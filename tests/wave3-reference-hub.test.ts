import assert from "assert";
import governmentSchemes from "../data/reference/government-schemes.json";
import committees from "../data/reference/committees-commissions.json";
import constitution from "../data/reference/constitution-quick-ref.json";
import ncertTracker from "../data/reference/ncert-tracker.json";
import staticFactSheet from "../data/reference/static-fact-sheet.json";
import { APP_ROUTES } from "../lib/core/constants";
import sitemap from "../app/sitemap";

export function runWave3ReferenceHubTests() {
  console.log("\n  ▶ [Test Suite] Wave 3 Reference Hub: Schemes, Committees, Constitution, NCERT & Static Facts");

  // 1. Government Schemes (45)
  assert.strictEqual(governmentSchemes.length, 45, `Expected 45 schemes, got ${governmentSchemes.length}`);
  const schemeNames = new Set<string>();
  for (const s of governmentSchemes) {
    assert.ok(!schemeNames.has(s.name), `Duplicate scheme: ${s.name}`);
    schemeNames.add(s.name);
    assert.ok(s.ministry.trim().length > 3, `${s.name}: missing ministry`);
    assert.ok(s.year >= 1947 && s.year <= 2026, `${s.name}: invalid year ${s.year}`);
    assert.ok(s.sector.trim().length > 2, `${s.name}: missing sector`);
    assert.ok(s.target.trim().length > 2, `${s.name}: missing target`);
    assert.ok(s.fundingType.trim().length > 2, `${s.name}: missing fundingType`);
    assert.ok(s.keyHighlight.trim().length > 15, `${s.name}: short keyHighlight`);
    assert.ok(s.prelimsTrap.trim().length > 15, `${s.name}: missing prelimsTrap`);
  }
  console.log("    ✔ Government schemes verified: 45 unique entries with prelims traps");

  // 2. Committees & Commissions (35)
  assert.strictEqual(committees.length, 35, `Expected 35 committees, got ${committees.length}`);
  const committeeNames = new Set<string>();
  for (const c of committees) {
    assert.ok(!committeeNames.has(c.name), `Duplicate committee: ${c.name}`);
    committeeNames.add(c.name);
    assert.ok(c.year >= 1947 && c.year <= 2026, `${c.name}: invalid year ${c.year}`);
    assert.ok(c.domain.trim().length > 2, `${c.name}: missing domain`);
    assert.ok(c.chair.trim().length > 2, `${c.name}: missing chair`);
    assert.ok(c.keyRecommendations.trim().length > 15, `${c.name}: short keyRecommendations`);
    assert.ok(c.statusOrImpact.trim().length > 5, `${c.name}: missing statusOrImpact`);
  }
  console.log("    ✔ Committees & commissions verified: 35 unique entries");

  // 3. Constitution Quick-Ref (12 schedules, >=36 articles, 21 amendments, 16 judgments)
  assert.strictEqual(constitution.schedules.length, 12, "Expected 12 schedules");
  assert.ok(constitution.articles.length >= 36, `Expected >=36 articles, got ${constitution.articles.length}`);
  assert.strictEqual(constitution.amendments.length, 21, "Expected 21 amendments");
  assert.strictEqual(constitution.judgments.length, 16, "Expected 16 judgments");
  for (const s of constitution.schedules) {
    assert.ok(s.num.trim().length > 0 && s.subject.trim().length > 5);
  }
  const articleNums = new Set<string>();
  for (const a of constitution.articles) {
    assert.ok(!articleNums.has(a.art), `Duplicate article: ${a.art}`);
    articleNums.add(a.art);
    assert.ok(a.group.trim().length > 0 && a.title.trim().length > 5);
  }
  for (const am of constitution.amendments) {
    assert.ok(am.num.trim().length > 0 && am.change.trim().length > 5);
  }
  for (const j of constitution.judgments) {
    assert.ok(j.case.trim().length > 0 && j.principle.trim().length > 10);
  }
  console.log(
    `    ✔ Constitution ref verified: ${constitution.schedules.length} schedules, ${constitution.articles.length} articles, ${constitution.amendments.length} amendments, ${constitution.judgments.length} judgments`
  );

  // 4. NCERT Tracker (28)
  assert.strictEqual(ncertTracker.length, 28, `Expected 28 NCERT books, got ${ncertTracker.length}`);
  const ncertIds = new Set<string>();
  for (const b of ncertTracker) {
    assert.ok(!ncertIds.has(b.id), `Duplicate NCERT id: ${b.id}`);
    ncertIds.add(b.id);
    assert.ok(b.subject.trim().length > 2 && b.classLevel.trim().length > 4);
    assert.ok(b.title.trim().length > 3 && b.stage.trim().length > 2);
    assert.ok(b.priority.trim().length > 2 && b.keyChapters.trim().length > 10);
  }
  console.log("    ✔ NCERT tracker verified: 28 unique core textbooks");

  // 5. Static Fact Sheet (15 passes, 12 straits, 12 biosphere reserves, 12 confusion pairs)
  assert.strictEqual(staticFactSheet.mountainPasses.length, 15, "Expected 15 mountain passes");
  assert.strictEqual(staticFactSheet.worldStraits.length, 12, "Expected 12 world straits");
  assert.strictEqual(staticFactSheet.biosphereReserves.length, 12, "Expected 12 biosphere reserves");
  assert.strictEqual(staticFactSheet.confusionPairs.length, 12, "Expected 12 confusion pairs");
  console.log("    ✔ Static fact sheet verified: 15 passes, 12 straits, 12 reserves, 12 confusion pairs");

  // 6. Routing & Sitemap wiring
  assert.ok(APP_ROUTES.some((r) => r.path === "/reference"), "APP_ROUTES must include /reference");
  const sitemapEntries = sitemap();
  assert.ok(
    sitemapEntries.some((entry) => entry.url.endsWith("/reference")),
    "Sitemap must include /reference"
  );
  console.log("    ✔ /reference route registered in APP_ROUTES and sitemap");
}
