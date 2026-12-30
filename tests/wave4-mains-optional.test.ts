import assert from "assert";
import fs from "fs";
import path from "path";
import anthropology from "../data/optional/anthropology.json";
import sociology from "../data/optional/sociology.json";
import { STATIC_MAINS_PYQ_DATASET, getMainsDatasetStats } from "../lib/mains-pyq/static-dataset";
import { DIRECTIVE_GUIDELINES } from "../lib/mains-pyq/diagram-engine";

export function runWave4MainsOptionalTests() {
  console.log("\n  ▶ [Test Suite] Wave 4: Mains Full Answers (77) + Anthropology & Sociology Optional Hub");

  // 1. Mains stats & 12 directive guidelines
  const stats = getMainsDatasetStats();
  assert.strictEqual(stats.total, 100, `Expected 100 Mains Qs, got ${stats.total}`);
  assert.strictEqual(stats.withFullModelAnswer, 100, "Every Mains question must have a fullModelAnswer");
  assert.strictEqual(Object.keys(DIRECTIVE_GUIDELINES).length, 12, "Expected 12 UPSC Mains directives");
  console.log(
    `    ✔ Mains bank verified: ${stats.total} Qs, ${stats.withFullModelAnswer} full written model answers, 12 directives`
  );

  // 2. Anthropology & Sociology strictly validated
  const optionals = [
    { data: anthropology, expectedCode: "ANTH", minP1Units: 12, minP2Units: 9 },
    { data: sociology, expectedCode: "SOC", minP1Units: 10, minP2Units: 13 },
  ];

  for (const { data, expectedCode, minP1Units, minP2Units } of optionals) {
    assert.strictEqual(data.code, expectedCode);
    assert.strictEqual(data.totalMarks, 500);
    assert.ok(data.syllabus.paper1.length >= minP1Units, `${expectedCode}: missing P1 syllabus units`);
    assert.ok(data.syllabus.paper2.length >= minP2Units, `${expectedCode}: missing P2 syllabus units`);

    const validUnits = new Set([
      ...data.syllabus.paper1.map((u) => u.unitCode),
      ...data.syllabus.paper2.map((u) => u.unitCode),
    ]);

    for (const u of [...data.syllabus.paper1, ...data.syllabus.paper2]) {
      assert.ok(u.subtopics.length >= 2, `${expectedCode} ${u.unitCode}: needs >=2 subtopics`);
    }

    assert.strictEqual(data.pyqs.length, 36, `${expectedCode}: expected 36 PYQs`);
    const p1Count = data.pyqs.filter((p) => p.paper === 1).length;
    const p2Count = data.pyqs.filter((p) => p.paper === 2).length;
    assert.strictEqual(p1Count, 18, `${expectedCode}: expected 18 Paper 1 PYQs`);
    assert.strictEqual(p2Count, 18, `${expectedCode}: expected 18 Paper 2 PYQs`);

    const seenIds = new Set<string>();
    for (const p of data.pyqs) {
      assert.ok(!seenIds.has(p.id), `Duplicate optional PYQ id: ${p.id}`);
      seenIds.add(p.id);
      assert.ok(validUnits.has(p.unitCode), `${p.id}: invalid syllabus unitCode ${p.unitCode}`);
      assert.ok(p.fullModelAnswer.trim().length >= 300, `${p.id}: fullModelAnswer too short`);
      assert.ok(p.diagramHint.trim().length > 10, `${p.id}: missing diagramHint`);
      assert.ok(p.thinkersOrCaseStudies.length >= 1, `${p.id}: missing thinkers/case studies`);
    }

    assert.ok(data.thinkers.length >= 15, `${expectedCode}: expected >=15 thinkers`);
    assert.ok(data.booklist.length >= 5, `${expectedCode}: expected >=5 books`);
    assert.ok(data.gsOverlap.length >= 4, `${expectedCode}: expected >=4 GS overlap entries`);
    console.log(
      `    ✔ ${data.name} (${data.code}) verified: ${validUnits.size} syllabus units, 36 unit-mapped PYQs (18 P1 + 18 P2) & ${data.thinkers.length} thinkers`
    );
  }

  // 3. Ensure optional API route restricts strictly to ANTH & SOC only
  const apiSource = fs.readFileSync(
    path.join(process.cwd(), "app/api/optional/subjects/route.ts"),
    "utf8"
  );
  assert.ok(apiSource.includes('"ANTH", "SOC"'), "Optional API must restrict strictly to ANTH & SOC");
  assert.ok(!apiSource.includes("opt-psir") && !apiSource.includes("opt-geography"), "Legacy optional fallbacks must be removed");
  console.log("    ✔ /api/optional/subjects verified: strictly restricted to Anthropology & Sociology");

  // 4. Verify Mains dataset ID uniqueness across combined array
  const allMainsIds = new Set(STATIC_MAINS_PYQ_DATASET.map((q) => q.id));
  assert.strictEqual(allMainsIds.size, STATIC_MAINS_PYQ_DATASET.length, "Duplicate IDs in STATIC_MAINS_PYQ_DATASET");
}
