import assert from "assert";
import {
  getQuestionsBySubjectSlug,
  getQuestionsByYear,
  getSeoSubjects,
  getSeoYears,
  slugifySubject,
} from "../lib/pyq/seo-catalog";
import { generateErrorNotebookHtml } from "../lib/pyq/error-notebook";
import { UI_DICTIONARIES } from "../lib/i18n/locale";

export function runP3UxSeoRetentionTests() {
  console.log("\n  ▶ [Test Suite] P3 UX, SEO Catalog, Error Notebook & i18n");

  // 1. Dynamic SEO Subject & Year catalog
  assert.strictEqual(slugifySubject("Science and Technology"), "science-and-technology");
  assert.strictEqual(slugifySubject("Art & Culture"), "art-and-culture");

  const subjects = getSeoSubjects();
  const years = getSeoYears();
  assert.ok(subjects.length >= 9, `Expected >=9 SEO subjects, got ${subjects.length}`);
  assert.ok(years.length >= 25, `Expected >=25 SEO years, got ${years.length}`);

  const totalBySubject = subjects.reduce((acc, s) => acc + s.count, 0);
  const totalByYear = years.reduce((acc, y) => acc + y.count, 0);
  assert.strictEqual(totalBySubject, 2223, `Expected 2223 PYQs across subjects, got ${totalBySubject}`);
  assert.strictEqual(totalByYear, 2223, `Expected 2223 PYQs across years, got ${totalByYear}`);

  const polity = getQuestionsBySubjectSlug("polity");
  assert.ok(polity.summary && polity.questions.length === polity.summary.count);
  const y2024 = getQuestionsByYear(2024);
  assert.ok(y2024.summary && y2024.questions.length === y2024.summary.count);
  console.log(`    ✔ SEO catalog verified: ${subjects.length} subjects & ${years.length} years (2,223 PYQs)`);

  // 2. Printable Error Notebook HTML exporter + XSS safety
  const html = generateErrorNotebookHtml([
    {
      question: polity.questions[0],
      reason: "Incorrect Attempt",
      selectedOption: "b",
      personalNote: "Check Art 21 <script>alert(1)</script> scope",
      reviseBeforePrelims: true,
    },
  ]);
  assert.ok(html.includes("@media print"), "Notebook must include print CSS");
  assert.ok(html.includes("size: A4"), "Notebook must set A4 page size");
  assert.ok(html.includes("Revise before Prelims"), "Notebook must render Revise before Prelims badge");
  assert.ok(!html.includes("<script>alert(1)</script>"), "Notebook must escape script payloads");
  assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), "Escaped note content expected");

  const emptyHtml = generateErrorNotebookHtml([]);
  assert.ok(emptyHtml.includes("No bookmarked, wrong, or"));
  console.log("    ✔ Error Notebook HTML exporter verified (A4 print, badge, XSS escaping)");

  // 3. English / Hindi UI dictionary parity
  const enNavKeys = Object.keys(UI_DICTIONARIES.en.nav).sort();
  const hiNavKeys = Object.keys(UI_DICTIONARIES.hi.nav).sort();
  assert.deepStrictEqual(enNavKeys, hiNavKeys, "EN and HI nav dictionaries must share identical keys");
  const enPyqKeys = Object.keys(UI_DICTIONARIES.en.pyq).sort();
  const hiPyqKeys = Object.keys(UI_DICTIONARIES.hi.pyq).sort();
  assert.deepStrictEqual(enPyqKeys, hiPyqKeys, "EN and HI pyq dictionaries must share identical keys");
  for (const val of [...Object.values(UI_DICTIONARIES.hi.nav), ...Object.values(UI_DICTIONARIES.hi.pyq)]) {
    assert.ok(val.trim().length > 0, "Hindi dictionary value must be non-empty");
  }
  console.log("    ✔ Bilingual EN/HI UI dictionary parity verified");
}
