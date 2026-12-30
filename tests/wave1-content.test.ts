import assert from "assert";
import csatQuestions from "../data/csat-questions.json";
import ethicsCases from "../data/ethics-case-studies.json";
import ethicsGlossary from "../data/ethics-glossary-thinkers.json";
import essayBlueprints from "../data/essay-blueprints.json";
import { CSAT_FORMULA_HANDBOOK, getCompleteCSATQuestionBank } from "../lib/csat/csat-bank";

export function runWave1ContentTests() {
  console.log("\n  ▶ [Test Suite] Wave 1 Content: CSAT (100), Ethics (15) & Essay (24)");

  // 1. CSAT 100 distinct verified questions + formula handbook
  assert.strictEqual(csatQuestions.length, 100, `Expected 100 CSAT Qs, got ${csatQuestions.length}`);
  assert.strictEqual(getCompleteCSATQuestionBank().length, 100);
  const csatIds = new Set<string>();
  const csatCats: Record<string, number> = {};
  for (const q of csatQuestions) {
    assert.ok(!csatIds.has(q.id), `Duplicate CSAT id: ${q.id}`);
    csatIds.add(q.id);
    csatCats[q.category] = (csatCats[q.category] || 0) + 1;
    assert.strictEqual(q.options.length, 4, `${q.id}: must have 4 options`);
    const optTexts = new Set(q.options.map((o) => o.text.trim().toLowerCase()));
    assert.strictEqual(optTexts.size, 4, `${q.id}: duplicate option text`);
    assert.ok(["A", "B", "C", "D"].includes(q.correctAnswer), `${q.id}: invalid key`);
    assert.ok(q.explanation.trim().length > 15, `${q.id}: missing explanation`);
    if (q.category === "Comprehension") {
      assert.ok((q.passage || "").trim().length > 60, `${q.id}: missing RC passage`);
    }
  }
  assert.strictEqual(csatCats.Quant, 50);
  assert.strictEqual(csatCats.Reasoning, 30);
  assert.strictEqual(csatCats.Comprehension, 20);
  assert.strictEqual(CSAT_FORMULA_HANDBOOK.length, 10);
  console.log("    ✔ CSAT bank verified: 100 unique Qs (50 Quant, 30 Reasoning, 20 RC) & 10 formula sections");

  // 2. Ethics 15 case studies + Nolan 7 + Gandhi 7 + Glossary
  assert.strictEqual(ethicsCases.length, 15, `Expected 15 Ethics cases, got ${ethicsCases.length}`);
  const caseIds = new Set<string>();
  for (const cs of ethicsCases) {
    assert.ok(!caseIds.has(cs.id), `Duplicate Ethics case id: ${cs.id}`);
    caseIds.add(cs.id);
    assert.ok(cs.scenario.length > 50, `${cs.id}: short scenario`);
    assert.ok(cs.options.length >= 2, `${cs.id}: need >=2 options`);
    assert.ok(cs.stakeholders.primary.length >= 1 && cs.stakeholders.vulnerable.length >= 1);
    assert.ok(cs.recommendedResolution.length > 40, `${cs.id}: missing resolution`);
  }
  assert.strictEqual(ethicsGlossary.nolanPrinciples.length, 7);
  assert.strictEqual(ethicsGlossary.gandhiSevenSins.length, 7);
  assert.ok(ethicsGlossary.glossary.length >= 12);
  console.log("    ✔ Ethics verified: 15 case studies, 7 Nolan principles, 7 Sins, 12 glossary terms");

  // 3. Essay 24 structured blueprints (12 Philosophical + 12 GS/theme-based)
  assert.strictEqual(essayBlueprints.length, 24, `Expected 24 Essay blueprints, got ${essayBlueprints.length}`);
  const essayIds = new Set<string>();
  let philoCount = 0;
  for (const e of essayBlueprints) {
    assert.ok(!essayIds.has(e.id), `Duplicate Essay id: ${e.id}`);
    essayIds.add(e.id);
    if (e.themeCategory === "Philosophical") philoCount++;
    assert.ok(e.dimensions360.length >= 4, `${e.id}: need >=4 dimensions`);
    assert.ok(e.anecdoteHook.narrative.length > 30, `${e.id}: missing anecdote`);
    assert.ok(e.counterNuance.reconciliation.length > 20, `${e.id}: missing reconciliation`);
    assert.ok(e.forwardLookingConclusion.constitutionalAndGlobalAnchors.length > 10);
  }
  assert.strictEqual(philoCount, 12, `Expected 12 Philosophical blueprints, got ${philoCount}`);
  console.log("    ✔ Essay Studio verified: 24 unique blueprints (12 Philosophical + 12 GS-themed)");
}
