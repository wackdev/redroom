/**
 * Strict multi-user browser isolation helper.
 * Clears user-specific cached study data from localStorage and Dexie IndexedDB
 * on logout or account switch on a shared device, while preserving non-PII
 * device preferences (reading theme, mute toggle, UI locale).
 */
export const USER_SCOPED_STORAGE_KEYS = [
  "redroom_study_plan",
  "redroom_study_plans",
  "redroom_notes_data",
  "redroom_test_results",
  "redroom_syllabus_progress",
  "redroom_revision_items",
  "redroom_pyq_progress",
  "redroom_focus_sessions",
  "redroom_mains_drafts",
  "redroom_last_cloud_sync",
  "whynotupsc_daf_profile",
  "whynotupsc_telegram_chat_id",
  "whynotupsc_study_room_timer",
  "whynotupsc_pomodoro_state",
  "whynotupsc_optional_progress",
] as const;

export const LAST_OWNER_STORAGE_KEY = "whynotupsc_last_owner_id";

const USER_SCOPED_DEXIE_TABLES = [
  "profiles",
  "study_plans",
  "study_tasks",
  "notes",
  "test_results",
  "syllabus_progress",
  "revision_items",
  "pyq_progress",
  "pyq_attempts",
  "sync_outbox",
  "student_topic_progress",
] as const;

export function clearUserScopedBrowserData(): void {
  if (typeof window === "undefined") return;

  try {
    for (const key of USER_SCOPED_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }

    // Clear dynamic daily focus keys (redroom_focus_mins_YYYY-MM-DD)
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("redroom_focus_mins_")) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }
  } catch {}

  // Lazily clear user-scoped Dexie tables (keeps public catalog tables intact)
  void import("@/lib/db/dexie")
    .then(async ({ dexieDb }) => {
      for (const tableName of USER_SCOPED_DEXIE_TABLES) {
        try {
          await dexieDb.table(tableName).clear();
        } catch {}
      }
    })
    .catch(() => {});
}
