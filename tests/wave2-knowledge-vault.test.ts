import assert from "assert";
import {
  getAllRelationships,
  getAllTopics,
  getKnowledgeSubjects,
  getTopicRevisionCards,
  getTopicUnifiedView,
  searchKnowledgeEngine,
} from "../lib/knowledge/knowledge-engine";

export function runWave2KnowledgeVaultTests() {
  console.log("\n  ▶ [Test Suite] Wave 2 Knowledge Vault (7 Missing GS Subjects)");

  const subjects = getKnowledgeSubjects();
  const validSubjectIds = new Set(subjects.map((s) => s.id));
  const topics = getAllTopics();

  // 1. Check total volume jumped (46 prior + 50 new = 96)
  assert.ok(topics.length >= 96, `Expected >=96 topics after Wave 2, got ${topics.length}`);

  const topicIds = new Set<string>();
  const topicSlugs = new Set<string>();
  const coveredSubjects = new Set<string>();

  for (const t of topics) {
    assert.ok(!topicIds.has(t.id), `Duplicate topic id: ${t.id}`);
    assert.ok(!topicSlugs.has(t.slug), `Duplicate topic slug: ${t.slug}`);
    assert.ok(validSubjectIds.has(t.subjectId), `Invalid subjectId "${t.subjectId}" on ${t.id}`);
    topicIds.add(t.id);
    topicSlugs.add(t.slug);
    coveredSubjects.add(t.subjectId);
  }

  // 2. Verify every Wave 2 subject area is populated
  const requiredSubjects = [
    "indian_polity",
    "modern_history",
    "indian_economy",
    "environment_ecology",
    "climate_change",
    "physical_geography",
    "indian_geography",
    "world_geography",
    "science_technology",
    "ancient_history",
    "medieval_history",
    "indian_heritage_culture",
    "governance",
    "social_justice",
    "international_relations",
    "indian_society",
    "internal_security",
    "disaster_management",
  ];
  for (const s of requiredSubjects) {
    assert.ok(coveredSubjects.has(s), `Missing Knowledge Vault topics for subject: ${s}`);
  }
  console.log(`    ✔ Verified ${topics.length} unique topics across ${coveredSubjects.size} GS subjects`);

  // 3. Verify graph relationship endpoints (strict topicIds on Wave 2 edges; legacy edges may link subjectIds)
  const rels = getAllRelationships();
  const wave2Prefixes = ["rel-env-", "rel-geo-", "rel-st-", "rel-am-", "rel-art-", "rel-govir-", "rel-ssd-"];
  for (const r of rels) {
    const isWave2 = wave2Prefixes.some((p) => (r.id || "").startsWith(p));
    if (isWave2) {
      assert.ok(topicIds.has(r.fromTopicId), `Wave 2 dangling fromTopicId: ${r.fromTopicId}`);
      assert.ok(topicIds.has(r.toTopicId), `Wave 2 dangling toTopicId: ${r.toTopicId}`);
    } else {
      assert.ok(
        topicIds.has(r.fromTopicId) || validSubjectIds.has(r.fromTopicId),
        `Dangling fromTopicId: ${r.fromTopicId}`
      );
      assert.ok(
        topicIds.has(r.toTopicId) || validSubjectIds.has(r.toTopicId),
        `Dangling toTopicId: ${r.toTopicId}`
      );
    }
  }
  console.log(`    ✔ Verified ${rels.length} knowledge graph edges (all Wave 2 edges strictly link valid topics)`);

  // 4. Verify unified views & cross-linked flashcards / PYQs on new subjects
  const sampleSlugs = [
    "ramsar-convention-wetlands-montreux-record",
    "indian-monsoon-itcz-jet-streams-enso-iod",
    "biotechnology-crispr-mrna-gm-crops-stem-cells",
    "buddhist-jain-caves-stupas-gandhara-mathura-amaravati",
    "global-treaties-india-signatory-status",
    "disaster-management-ndma-sendai-urban-climate",
  ];
  for (const slug of sampleSlugs) {
    const view = getTopicUnifiedView(slug);
    assert.ok(view, `Unified view failed for slug: ${slug}`);
    assert.ok(
      getTopicRevisionCards(view!.topic.id).length >= 1,
      `Expected >=1 revision card for ${slug}`
    );
  }
  console.log(`    ✔ Unified Topic Views & SM-2 flashcards verified across all new GS branches`);

  // 5. Verify hybrid search hits Wave 2 subjects
  for (const q of ["Ramsar", "Monsoon", "CRISPR", "Dholavira", "Nagara", "UNCLOS", "NDMA"]) {
    const res = searchKnowledgeEngine(q);
    assert.ok(res.totalResults >= 1, `Expected search hit for "${q}"`);
  }
  console.log("    ✔ Hybrid search verified for Ramsar, Monsoon, CRISPR, Dholavira, Nagara, UNCLOS & NDMA");
}
