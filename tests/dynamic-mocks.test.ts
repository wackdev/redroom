import assert from "assert";
import { STATIC_PYQ_DATASET } from "../lib/study/pyq-engine";
import {
  buildDynamicMockTest,
  detectQuestionPattern,
  getDynamicMockCatalog,
} from "../lib/mock-tests/dynamic-generator";

export function runDynamicMocksTests() {
  console.log("\n  ▶ [Test Suite] Dynamic Mock Tests & Mistake-Retry Generator");

  // 1. Catalog metadata integrity
  const catalog = getDynamicMockCatalog(STATIC_PYQ_DATASET);
  assert.strictEqual(
    catalog.totalQuestions,
    STATIC_PYQ_DATASET.length,
    "Catalog total must match static dataset length"
  );
  assert.ok(catalog.subjects.length >= 1, "At least one subject should exist in catalog");
  assert.ok(catalog.years.length >= 1, "At least one year should exist in catalog");
  const subjectSum = catalog.subjects.reduce((acc, s) => acc + s.count, 0);
  assert.strictEqual(subjectSum, catalog.totalQuestions, "Subject counts must sum to totalQuestions");
  console.log(
    `    ✔ Catalog verified: ${catalog.totalQuestions} Qs across ${catalog.subjects.length} subjects & ${catalog.years.length} years`
  );

  // 2. Full GS-1 balanced mock generation (100 Qs)
  const fullMock = buildDynamicMockTest(STATIC_PYQ_DATASET, {
    mode: "full_mock",
    count: 100,
  });
  assert.ok(fullMock, "Full mock should be generated");
  assert.strictEqual(fullMock!.questions, Math.min(100, STATIC_PYQ_DATASET.length));
  assert.strictEqual(fullMock!.questionList.length, fullMock!.questions);
  assert.strictEqual(fullMock!.duration, 120);
  assert.strictEqual(fullMock!.marksPerQuestion, 2);
  assert.strictEqual(fullMock!.negativeMarking, 0.66);

  // Confirm option IDs and answer keys are uppercase A-D so scoring always matches
  const uniqueIds = new Set<string>();
  for (const q of fullMock!.questionList) {
    assert.ok(!uniqueIds.has(String(q.id)), `Duplicate question in mock: ${q.id}`);
    uniqueIds.add(String(q.id));
    assert.ok(["A", "B", "C", "D"].includes(String(q.answer)), `Bad answer key: ${q.answer}`);
    for (const opt of q.options) {
      assert.ok(
        ["A", "B", "C", "D"].includes(String(opt.id)),
        `Option ID must be uppercase A-D, got ${opt.id}`
      );
    }
  }
  console.log(
    `    ✔ Full GS-1 simulation verified: ${fullMock!.questions} unique Qs, uppercase A-D scoring keys`
  );

  // 3. Year-wise paper mode
  const topYear = catalog.years[0];
  const yearMock = buildDynamicMockTest(STATIC_PYQ_DATASET, {
    mode: "year",
    year: topYear.year,
    shuffle: false,
  });
  assert.ok(yearMock, `Year mock for ${topYear.year} should be generated`);
  assert.strictEqual(yearMock!.questions, topYear.count);
  console.log(`    ✔ Year-wise paper verified: ${topYear.year} (${yearMock!.questions} Qs)`);

  // 4. Subject sectional mode
  const topSubject = catalog.subjects[0];
  const subjMock = buildDynamicMockTest(STATIC_PYQ_DATASET, {
    mode: "subject",
    subject: topSubject.subject,
    count: 15,
  });
  assert.ok(subjMock, "Subject mock should be generated");
  assert.strictEqual(subjMock!.questions, Math.min(15, topSubject.count));
  assert.ok(subjMock!.questionList.every((q) => q.subject === topSubject.subject));
  console.log(`    ✔ Subject sectional verified: ${topSubject.subject} (${subjMock!.questions} Qs)`);

  // 5. Mistake-Retry mode (strict ID filtering + empty-guard)
  const sampleIds = STATIC_PYQ_DATASET.slice(0, 7).map((q) => q.id);
  const retryMock = buildDynamicMockTest(STATIC_PYQ_DATASET, {
    mode: "retry",
    questionIds: sampleIds,
  });
  assert.ok(retryMock, "Retry mock should be generated for valid mistake IDs");
  assert.strictEqual(retryMock!.questions, 7);
  const emptyRetry = buildDynamicMockTest(STATIC_PYQ_DATASET, {
    mode: "retry",
    questionIds: ["non-existent-id-123"],
  });
  assert.strictEqual(emptyRetry, null, "Retry mock must return null when no IDs match");
  console.log("    ✔ Mistake-Retry drill verified (exact ID match + empty guard)");

  // 6. Pattern detection
  assert.strictEqual(
    detectQuestionPattern("How many of the statements given above are correct?"),
    "Pair / Count Matching"
  );
  assert.strictEqual(
    detectQuestionPattern("Statement-I: ...\nStatement-II: ..."),
    "Statement I & II"
  );
  assert.strictEqual(
    detectQuestionPattern("Consider the following statements:\n1. A\n2. B"),
    "Multi-Statement Analysis"
  );
  console.log("    ✔ Question pattern detection verified");
}
