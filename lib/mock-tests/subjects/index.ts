import { HISTORY_MODULES } from "./history";
import { CSAT_MOCK_MODULES } from "./csat";
import { PRELIMS_YEARLY_MOCK_TESTS } from "./prelims-yearly";
import { UPSC_SUBJECT_TAXONOMY, normalizeSubjectKey } from "../taxonomy";
import { MockTest } from "@/lib/core/types";

export {
  HISTORY_MODULES,
  CSAT_MOCK_MODULES,
  PRELIMS_YEARLY_MOCK_TESTS,
  UPSC_SUBJECT_TAXONOMY,
  normalizeSubjectKey,
};

export const ALL_MOCK_MODULES: MockTest[] = [
  ...PRELIMS_YEARLY_MOCK_TESTS,
  ...HISTORY_MODULES,
  ...CSAT_MOCK_MODULES,
];
