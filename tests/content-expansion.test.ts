import assert from "assert";
import { getStudyReferencesForSubject } from "../lib/pyq/study-references";
import { generateMonthlyMagazineHtml } from "../lib/current-affairs/magazine-generator";
import { STATIC_MAINS_PYQ_DATASET } from "../lib/mains-pyq/static-dataset";
import type { CurrentAffairsArticle } from "../lib/core/types";

export function runContentExpansionTests() {
  console.log("\n  ▶ [Test Suite] Content Expansion: References, Magazine & Mains Prompts");

  // 1. Official NCERT & government portal reference mapping
  const cases: Array<{ subject: string; topic?: string; expected: string }> = [
    { subject: "Polity", expected: "Indian Polity & Governance" },
    { subject: "Geography", expected: "Geography" },
    { subject: "Environment and Ecology", expected: "Environment and Ecology" },
    { subject: "Science and Technology", expected: "Science and Technology" },
    { subject: "Modern History", expected: "Modern History" },
    { subject: "Indian Economy", expected: "Indian Economy" },
    { subject: "Art and Culture", expected: "Art and Culture" },
    { subject: "Medieval History", expected: "Medieval History" },
    { subject: "Ancient History", expected: "Ancient History" },
    { subject: "International Relations", expected: "International Relations" },
    { subject: "Miscellaneous", topic: "General Knowledge", expected: "General Studies" },
  ];

  for (const tc of cases) {
    const bundle = getStudyReferencesForSubject(tc.subject, tc.topic);
    assert.strictEqual(
      bundle.subject,
      tc.expected,
      `Expected subject "${tc.expected}" for "${tc.subject}", got "${bundle.subject}"`
    );
    assert.ok(bundle.primaryNcerts.length >= 1, `Missing NCERTs for ${tc.subject}`);
    assert.ok(bundle.officialLinks.length >= 1, `Missing official links for ${tc.subject}`);
    assert.ok(bundle.tip.trim().length > 10, `Missing exam tip for ${tc.subject}`);
    for (const link of bundle.officialLinks) {
      assert.ok(
        link.url.startsWith("https://"),
        `Official link must use https:// for ${tc.subject}: ${link.url}`
      );
      assert.ok(link.label.trim().length > 0, `Empty link label for ${tc.subject}`);
    }
    const combined = JSON.stringify(bundle).toLowerCase();
    assert.ok(!combined.includes("pmf"), `Unexpected publisher reference in ${tc.subject}`);
  }
  console.log(`    ✔ Study references verified for all ${cases.length} subject categories & fallback`);

  // 2. Printable Monthly Current Affairs Magazine HTML generator (ordering + A4 print + XSS safety)
  const sampleArticles: CurrentAffairsArticle[] = [
    {
      id: "art-gs3",
      title: "Green Hydrogen <script>alert(1)</script> Mission",
      summary: "Update with <b>HTML</b> & symbols",
      category: "Economy",
      gsPaper: "GS-3",
      date: "2026-12-10",
      source: "PIB",
      sourceUrl: "javascript:alert('xss')",
      prelimsPoints: ["Key fact <script>bad()</script>"],
      tags: ["energy"],
    },
    {
      id: "art-gs1",
      title: "Monsoon Variability Study",
      summary: "IMD seasonal observation notes.",
      category: "Geography",
      gsPaper: "GS-1",
      date: "2026-12-08",
      source: "IMD",
      sourceUrl: "https://mausam.imd.gov.in/",
      prelimsPoints: ["Long-period average baseline"],
      tags: ["monsoon"],
    },
    {
      id: "art-gs2",
      title: "Parliamentary Standing Committee Reforms",
      summary: "Review of legislative scrutiny mechanisms.",
      category: "Polity",
      gsPaper: "GS-2",
      date: "2026-12-09",
      source: "PRS",
      sourceUrl: "https://prsindia.org/",
      prelimsPoints: [],
      tags: ["parliament"],
    },
  ];

  const html = generateMonthlyMagazineHtml(
    "2026-12",
    sampleArticles,
    "Snapshot <img src=x onerror=alert(1)>"
  );
  assert.ok(html.includes("@media print"), "Magazine HTML must include @media print styles");
  assert.ok(html.includes("size: A4"), "Magazine HTML must configure A4 print size");
  assert.ok(html.includes("December 2026"), "Magazine HTML must format month label");
  assert.ok(!html.includes("<script>alert(1)</script>"), "Magazine HTML must escape script tags");
  assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), "Escaped script text expected");
  assert.ok(!html.includes("javascript:alert"), "Magazine HTML must strip javascript: URLs");
  assert.ok(!html.includes("<img src=x onerror=alert(1)>"), "Source note must be HTML-escaped");
  assert.ok(html.includes('href="https://mausam.imd.gov.in/"'), "Safe https link should be preserved");

  const idxGs1 = html.indexOf('id="sec-GS-1"');
  const idxGs2 = html.indexOf('id="sec-GS-2"');
  const idxGs3 = html.indexOf('id="sec-GS-3"');
  assert.ok(idxGs1 > 0 && idxGs2 > idxGs1 && idxGs3 > idxGs2, "Sections must be ordered GS-1 → GS-2 → GS-3");

  const emptyHtml = generateMonthlyMagazineHtml("2026-11", []);
  assert.ok(emptyHtml.includes("No current affairs briefings found for November 2026"));
  console.log("    ✔ Magazine HTML generator verified (GS ordering, A4 print CSS, XSS & URL sanitization)");

  // 3. Expanded Mains PYQ & practice dataset (>=75 Qs across GS-1..GS-4 & Essay, all with full written model answers)
  assert.ok(
    STATIC_MAINS_PYQ_DATASET.length >= 75,
    `Expected >=75 Mains questions, got ${STATIC_MAINS_PYQ_DATASET.length}`
  );
  const paperCounts = new Map<string, number>();
  const seenIds = new Set<string>();

  for (const item of STATIC_MAINS_PYQ_DATASET) {
    assert.ok(!seenIds.has(item.id), `Duplicate Mains prompt id: ${item.id}`);
    seenIds.add(item.id);
    assert.ok(item.year >= 2013 && item.year <= 2026, `Unexpected year ${item.year} for ${item.id}`);
    assert.ok(item.question.trim().length > 25, `Question too short for ${item.id}`);
    assert.ok((item.directiveGuidance || "").trim().length > 10, `Missing directiveGuidance for ${item.id}`);
    assert.ok(item.framework, `Missing framework for ${item.id}`);
    assert.ok(item.framework!.introduction.trim().length > 10, `Missing intro for ${item.id}`);
    assert.ok(item.framework!.conclusion.trim().length > 10, `Missing conclusion for ${item.id}`);
    assert.ok(item.framework!.dimensions.length >= 2, `Need >=2 dimensions for ${item.id}`);
    assert.ok((item.framework!.keywords || []).length >= 3, `Need >=3 keywords for ${item.id}`);
    assert.ok(
      (item.framework!.fullModelAnswer || "").trim().length >= 150,
      `Missing or short fullModelAnswer for ${item.id}`
    );
    paperCounts.set(item.paper, (paperCounts.get(item.paper) || 0) + 1);
  }

  for (const paper of ["GS-1", "GS-2", "GS-3", "GS-4", "Essay"]) {
    assert.ok(
      (paperCounts.get(paper) || 0) >= 5,
      `Expected >=5 prompts for ${paper}, got ${paperCounts.get(paper)}`
    );
  }
  console.log(
    `    ✔ Static Mains dataset verified: ${STATIC_MAINS_PYQ_DATASET.length} Qs with full model answers (GS-1:${paperCounts.get("GS-1")}, GS-2:${paperCounts.get("GS-2")}, GS-3:${paperCounts.get("GS-3")}, GS-4:${paperCounts.get("GS-4")}, Essay:${paperCounts.get("Essay")})`
  );
}
