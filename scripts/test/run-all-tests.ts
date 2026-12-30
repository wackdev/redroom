/**
 * WHYNOTUPSC OS Automated Test Suite Runner
 * Executes all unit and integration tests across core engines
 */

import { runBrainScoringTests } from "../../tests/brain-scoring.test";
import { runSpacedRepetitionTests } from "../../tests/spaced-repetition.test";
import { runFocusTimerTests } from "../../tests/focus-timer.test";
import { runEliminationEngineTests } from "../../tests/elimination-engine.test";
import { runStudyPlanTests } from "../../tests/study-plan.test";
import { testKnowledgeEngine } from "../../tests/knowledge-engine.test";
import { runQuotesEngineTests } from "../../tests/quotes-engine.test";
import { runModernHistoryEngineTests } from "../../tests/modern-history-engine.test";
import { runEconomicsEngineTests } from "../../tests/economics-engine.test";
import { runPrelimsTaxonomyTests } from "../../tests/pyq-taxonomy.test";
import { runServerSessionTests } from "../../tests/server-session.test";
import { runRateLimiterTests } from "../../tests/rate-limiter.test";
import { runTelegramUtilsTests } from "../../tests/telegram-utils.test";
import { runDynamicMocksTests } from "../../tests/dynamic-mocks.test";
import { runContentExpansionTests } from "../../tests/content-expansion.test";
import { runP3UxSeoRetentionTests } from "../../tests/p3-ux-seo-retention.test";
import { runWave1ContentTests } from "../../tests/wave1-content.test";
import { runWave2KnowledgeVaultTests } from "../../tests/wave2-knowledge-vault.test";
import { runWave3ReferenceHubTests } from "../../tests/wave3-reference-hub.test";
import { runWave4MainsOptionalTests } from "../../tests/wave4-mains-optional.test";
import { runWave5HygieneAndCiTests } from "../../tests/wave5-hygiene-and-ci.test";

async function runAllSuites() {
  console.log("=================================================");
  console.log("🚀 STARTING WHYNOTUPSC PRODUCTION TEST RUNNER");
  console.log("=================================================\n");

  const startTime = Date.now();
  let passedSuites = 0;
  let failedSuites = 0;

  const suites = [
    { name: "Brain Readiness & Scoring Engine", fn: runBrainScoringTests },
    { name: "SM-2 Spaced Repetition Engine", fn: runSpacedRepetitionTests },
    { name: "Focus Sanctuary & Timer Accuracy Engine", fn: runFocusTimerTests },
    { name: "Prelims Elimination & Trap Diagnosis Engine", fn: runEliminationEngineTests },
    { name: "Study Plan & Adaptive Task Engine", fn: runStudyPlanTests },
    { name: "Universal UPSC Knowledge Engine & Graph", fn: testKnowledgeEngine },
    { name: "UPSC CSE Mains Quotes & Thinkers Vault Engine", fn: runQuotesEngineTests },
    { name: "Modern Indian History (1498–1947) Master Engine", fn: runModernHistoryEngineTests },
    { name: "Indian Economy & Macroeconomics Master Engine", fn: runEconomicsEngineTests },
    { name: "UPSC Prelims 126-Chapter Taxonomy & PDF Ingestion Engine", fn: runPrelimsTaxonomyTests },
    { name: "Server Session Signing & Timing-Safe Auth Engine", fn: runServerSessionTests },
    { name: "Sliding-Window Rate Limiter & Header Spoofing Guard", fn: runRateLimiterTests },
    { name: "Telegram Bot Utilities, HTML Safety & HMAC Linking", fn: runTelegramUtilsTests },
    { name: "Dynamic Mock Tests & Mistake-Retry Generator", fn: runDynamicMocksTests },
    { name: "Content Expansion: References, Magazine & Mains Prompts", fn: runContentExpansionTests },
    { name: "P3 UX, SEO Catalog, Error Notebook & i18n", fn: runP3UxSeoRetentionTests },
    { name: "Wave 1 Content: CSAT (100), Ethics (15) & Essay (24)", fn: runWave1ContentTests },
    { name: "Wave 2 Knowledge Vault (7 Missing GS Subjects)", fn: runWave2KnowledgeVaultTests },
    { name: "Wave 3 Reference Hub (Schemes, Committees, Constitution, NCERT & Facts)", fn: runWave3ReferenceHubTests },
    { name: "Wave 4 Mains (100 Full Answers) & Anthropology/Sociology Optional Hub", fn: runWave4MainsOptionalTests },
    { name: "Wave 5 Brand Hygiene, Demo Cleanup & CI Pipeline", fn: runWave5HygieneAndCiTests },
  ];

  for (const suite of suites) {
    try {
      await suite.fn();
      passedSuites++;
      console.log(`  ✨ [PASS] ${suite.name}\n`);
    } catch (err) {
      failedSuites++;
      console.error(`  ❌ [FAIL] ${suite.name}:`, err);
      console.log("\n");
    }
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log("=================================================");
  console.log(`🏁 TEST SUITE COMPLETE: ${passedSuites}/${suites.length} SUITES PASSED in ${duration}s`);
  if (failedSuites > 0) {
    console.log(`⚠️  ${failedSuites} SUITES FAILED`);
    process.exit(1);
  } else {
    console.log("🟢 ALL PRODUCTION TEST SUITES PASSED CLEANLY!");
    console.log("=================================================\n");
  }
}

void runAllSuites();
