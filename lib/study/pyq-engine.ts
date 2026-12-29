import { PYQQuestion } from "../core/types";
import {
  getStoredPYQs as getCustomStoredPYQs,
  mergePYQLists,
} from "./pyq-client";

import prelims2025Json from "../../data/pyqs/prelims/prelims-2025.json";
import ancientHistoryJson from "../../data/pyqs/prelims/ancient-history.json";
import medievalHistoryJson from "../../data/pyqs/prelims/medieval-history.json";
import artCultureJson from "../../data/pyqs/prelims/art-and-culture.json";
import modernHistoryJson from "../../data/pyqs/prelims/modern-history.json";
import polityJson from "../../data/pyqs/prelims/polity.json";
import indianEconomyJson from "../../data/pyqs/prelims/indian-economy.json";
import geographyJson from "../../data/pyqs/prelims/geography.json";
import environmentEcologyJson from "../../data/pyqs/prelims/environment-and-ecology.json";
import scienceTechJson from "../../data/pyqs/prelims/science-and-technology.json";
import internationalRelationsJson from "../../data/pyqs/prelims/international-relations.json";
import generalKnowledgeJson from "../../data/pyqs/prelims/general-knowledge.json";

// Re-export all lightweight client helpers so server routes, scripts, and tests keep existing imports intact
export * from "./pyq-client";

/**
 * Prelims PYQ bank loaded purely from subject-wise JSON files under data/pyqs/prelims/.
 * Server/CLI consumers should import from this module; client components must use ./pyq-client
 * and fetch questions via GET /api/pyq to avoid bundling 2.3 MB of JSON into client JS.
 */
const BASELINE_VAULT_QUESTIONS: PYQQuestion[] = [
  ...(prelims2025Json as PYQQuestion[]),
  ...(ancientHistoryJson as PYQQuestion[]),
  ...(medievalHistoryJson as PYQQuestion[]),
  ...(artCultureJson as PYQQuestion[]),
  ...(modernHistoryJson as PYQQuestion[]),
  ...(polityJson as PYQQuestion[]),
  ...(indianEconomyJson as PYQQuestion[]),
  ...(geographyJson as PYQQuestion[]),
  ...(environmentEcologyJson as PYQQuestion[]),
  ...(scienceTechJson as PYQQuestion[]),
  ...(internationalRelationsJson as PYQQuestion[]),
  ...(generalKnowledgeJson as PYQQuestion[]),
];

export const STATIC_PYQ_DATASET: PYQQuestion[] = [...BASELINE_VAULT_QUESTIONS];

export const STATIC_PYQS = STATIC_PYQ_DATASET;

export async function getStoredPYQs(): Promise<PYQQuestion[]> {
  if (typeof window === "undefined") return STATIC_PYQ_DATASET;
  const custom = await getCustomStoredPYQs();
  return mergePYQLists(STATIC_PYQ_DATASET, custom);
}

export async function getAllPYQs(): Promise<PYQQuestion[]> {
  return getStoredPYQs();
}
