"use client";

import { useEffect, useState, useCallback } from "react";
import { UserSessionManager } from "../core/user-context";

export const STORAGE_KEYS = {
  STUDY_PLAN: "redroom_study_plan",
  NOTES: "redroom_notes_data",
  TEST_RESULTS: "redroom_test_results",
  SYLLABUS: "redroom_syllabus_progress",
  REVISION: "redroom_revision_items",
  PYQ: "redroom_pyq_progress",
  LAST_SYNC: "redroom_last_cloud_sync",
} as const;

export type SyncEntityType = "study_plan" | "notes" | "test_results" | "syllabus" | "revision" | "pyq" | "all";

interface SyncEventPayload {
  type: SyncEntityType;
  timestamp: string;
  sourceTabId: string;
}

let syncBroadcastChannel: BroadcastChannel | null = null;
const currentTabId = typeof window !== "undefined" ? `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` : "server";

function getBroadcastChannel(): BroadcastChannel | null {
  if (typeof window === "undefined") return null;
  if (!syncBroadcastChannel) {
    try {
      syncBroadcastChannel = new BroadcastChannel("redroom_cross_tab_sync");
    } catch {
      syncBroadcastChannel = null;
    }
  }
  return syncBroadcastChannel;
}

/**
 * Broadcasts a change to all other open tabs in the browser.
 */
export function broadcastSyncChange(type: SyncEntityType): void {
  if (typeof window === "undefined") return;

  const payload: SyncEventPayload = {
    type,
    timestamp: new Date().toISOString(),
    sourceTabId: currentTabId,
  };

  // 1. BroadcastChannel (fast cross-tab communication)
  const channel = getBroadcastChannel();
  if (channel) {
    try {
      channel.postMessage(payload);
    } catch {}
  }

  // 2. Custom In-Window Event
  try {
    window.dispatchEvent(new CustomEvent("redroom_local_sync", { detail: payload }));
  } catch {}
}

/**
 * Subscribes to sync events across all open tabs and inside the window.
 */
export function subscribeToSyncChanges(callback: (type: SyncEntityType) => void): () => void {
  if (typeof window === "undefined") return () => {};

  const channel = getBroadcastChannel();
  const channelHandler = (event: MessageEvent<SyncEventPayload>) => {
    if (event.data?.sourceTabId !== currentTabId) {
      callback(event.data.type);
    }
  };

  if (channel) {
    channel.addEventListener("message", channelHandler);
  }

  const localEventHandler = (e: Event) => {
    const customEvent = e as CustomEvent<SyncEventPayload>;
    if (customEvent.detail?.type) {
      callback(customEvent.detail.type);
    }
  };
  window.addEventListener("redroom_local_sync", localEventHandler);

  const storageHandler = (e: StorageEvent) => {
    if (
      e.key === STORAGE_KEYS.STUDY_PLAN ||
      e.key === STORAGE_KEYS.NOTES ||
      e.key === STORAGE_KEYS.TEST_RESULTS ||
      e.key === STORAGE_KEYS.SYLLABUS
    ) {
      callback("all");
    }
  };
  window.addEventListener("storage", storageHandler);

  return () => {
    if (channel) {
      channel.removeEventListener("message", channelHandler);
    }
    window.removeEventListener("redroom_local_sync", localEventHandler);
    window.removeEventListener("storage", storageHandler);
  };
}

function hasSignedInUser(): boolean {
  const activeUser = UserSessionManager.getActiveUser();
  return Boolean(activeUser?.id && activeUser.id !== "local-user");
}

/**
 * Pushes all current local state to the cloud (Supabase backend).
 */
export async function pushStateToCloud(): Promise<boolean> {
  if (typeof window === "undefined" || !hasSignedInUser()) return false;

  try {
    const plansRaw = localStorage.getItem(STORAGE_KEYS.STUDY_PLAN);
    const notesRaw = localStorage.getItem(STORAGE_KEYS.NOTES);
    const testsRaw = localStorage.getItem(STORAGE_KEYS.TEST_RESULTS);
    const syllabusRaw = localStorage.getItem(STORAGE_KEYS.SYLLABUS);
    const revisionRaw = localStorage.getItem(STORAGE_KEYS.REVISION);
    const pyqRaw = localStorage.getItem(STORAGE_KEYS.PYQ);

    const plans = plansRaw ? JSON.parse(plansRaw) : {};
    const notes = notesRaw ? JSON.parse(notesRaw) : [];
    const testResults = testsRaw ? JSON.parse(testsRaw) : [];
    const syllabusProgress = syllabusRaw ? JSON.parse(syllabusRaw) : [];
    const revisionItems = revisionRaw ? JSON.parse(revisionRaw) : [];
    const pyqProgress = pyqRaw ? JSON.parse(pyqRaw) : [];

    const res = await fetch("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({
        plans,
        notes,
        testResults,
        syllabusProgress,
        revisionItems,
        pyqProgress,
      }),
    });

    if (!res.ok) return false;
    const json = await res.json();
    if (json.success) {
      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
      return true;
    }
    return false;
  } catch (err) {
    console.warn("[SyncEngine] Background push failed:", err);
    return false;
  }
}

/**
 * Pulls latest state from the cloud and merges into local storage.
 */
export async function pullStateFromCloud(): Promise<boolean> {
  if (typeof window === "undefined" || !hasSignedInUser()) return false;

  try {
    const res = await fetch("/api/sync", {
      credentials: "same-origin",
    });
    if (!res.ok) return false;
    const json = await res.json();

    if (json.success && json.data) {
      const { plans, notes, testResults, syllabusProgress, revisionItems, pyqProgress } = json.data;

      let hasChanges = false;

      if (plans && Object.keys(plans).length > 0) {
        localStorage.setItem(STORAGE_KEYS.STUDY_PLAN, JSON.stringify(plans));
        hasChanges = true;
      }

      if (Array.isArray(notes) && notes.length > 0) {
        localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
        hasChanges = true;
      }

      if (Array.isArray(testResults) && testResults.length > 0) {
        localStorage.setItem(STORAGE_KEYS.TEST_RESULTS, JSON.stringify(testResults));
        hasChanges = true;
      }

      if (Array.isArray(syllabusProgress) && syllabusProgress.length > 0) {
        localStorage.setItem(STORAGE_KEYS.SYLLABUS, JSON.stringify(syllabusProgress));
        hasChanges = true;
      }

      if (Array.isArray(revisionItems) && revisionItems.length > 0) {
        localStorage.setItem(STORAGE_KEYS.REVISION, JSON.stringify(revisionItems));
        hasChanges = true;
      }

      if (Array.isArray(pyqProgress) && pyqProgress.length > 0) {
        localStorage.setItem(STORAGE_KEYS.PYQ, JSON.stringify(pyqProgress));
        hasChanges = true;
      }

      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());

      if (hasChanges) {
        broadcastSyncChange("all");
      }

      return true;
    }
    return false;
  } catch (err) {
    console.warn("[SyncEngine] Background pull failed:", err);
    return false;
  }
}

/**
 * Real-time background sync hook.
 * Syncs on mount, every 20s interval, and whenever the cadet refocuses the window or reconnects online.
 */
export function useCloudSync() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  const performFullSync = useCallback(async () => {
    if (!hasSignedInUser()) {
      setLastSyncTime(null);
      return;
    }
    setIsSyncing(true);
    try {
      const pulled = await pullStateFromCloud();
      const pushed = await pushStateToCloud();
      if (pulled || pushed) {
        setLastSyncTime(
          new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
        );
      }
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    // Initial sync deferred to next tick to avoid cascading render lint warning
    const initialSyncTimer = setTimeout(() => {
      if (hasSignedInUser()) {
        void performFullSync();
      }
    }, 50);

    // 60s background sync check when tab is visible and signed in
    const intervalId = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      if (!hasSignedInUser()) return;
      void pushStateToCloud();
    }, 60 * 1000);

    // Sync on tab focus / visibility return
    const handleVisibility = () => {
      if (document.visibilityState === "visible" && hasSignedInUser()) {
        void performFullSync();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    // Sync when coming back online
    const handleOnline = () => {
      if (hasSignedInUser()) {
        void performFullSync();
      }
    };
    window.addEventListener("online", handleOnline);

    // Trigger immediate sync on sign-in or reset timestamp on sign-out
    const handleUserChanged = () => {
      if (hasSignedInUser()) {
        void performFullSync();
      } else {
        setLastSyncTime(null);
      }
    };
    window.addEventListener("whynotupsc_user_changed", handleUserChanged);

    return () => {
      clearTimeout(initialSyncTimer);
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("whynotupsc_user_changed", handleUserChanged);
    };
  }, [performFullSync]);

  return {
    isSyncing,
    lastSyncTime,
    triggerManualSync: performFullSync,
  };
}
