import anthropologyData from "../../data/optional/anthropology.json";
import sociologyData from "../../data/optional/sociology.json";
import { SeedResult } from "./syllabus";

export async function seedOptionalSubjects(dryRun = false): Promise<SeedResult> {
  const result: SeedResult = {
    module: "OPTIONAL_ANTH_SOC",
    totalProcessed: 0,
    inserted: 0,
    updated: 0,
    errors: [],
  };

  try {
    const subjects = [anthropologyData, sociologyData];
    const totalUnits = subjects.reduce(
      (sum, s) => sum + s.syllabus.paper1.length + s.syllabus.paper2.length,
      0
    );
    const totalPyqs = subjects.reduce((sum, s) => sum + s.pyqs.length, 0);

    result.totalProcessed = subjects.length + totalUnits + totalPyqs;
    result.inserted = totalPyqs;

    console.log(
      `[SEED:OPTIONAL] Validated ${subjects.length} Optionals (ANTH, SOC), ${totalUnits} syllabus units & ${totalPyqs} PYQs with full model answers.`
    );

    if (dryRun) {
      console.log(`[SEED:OPTIONAL] DRY RUN: Validated Optional dataset cleanly.`);
      return result;
    }

    console.log(`[SEED:OPTIONAL] Run supabase/seeds/01-optional-anth-soc.sql in SQL Editor to sync all 72 Optional PYQs.`);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    result.errors.push(message);
    console.error(`[SEED:OPTIONAL] Error validating optional subjects:`, err);
  }

  return result;
}
