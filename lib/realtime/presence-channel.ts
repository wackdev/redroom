import { getBrowserClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { UserSessionManager } from "@/lib/core/user-context";

export type PresenceFocusStatus = "Online" | "Deep Focus" | "Break";

export interface StudyHallPresenceState {
  userId: string;
  displayName: string;
  joinedAt: string;
  goal?: string;
  status?: PresenceFocusStatus;
}

export interface RoomPresenceMeta {
  goal?: string;
  status?: PresenceFocusStatus;
}

export interface RoomPresenceSubscription {
  selfUserId: string;
  update: (meta: RoomPresenceMeta) => void;
  unsubscribe: () => void;
}

const ANON_ID_STORAGE_KEY = "whynotupsc_cadet_anon_id";

export function getLocalPresenceIdentity(): { userId: string; displayName: string } {
  const user = UserSessionManager.getActiveUser();
  let anonId = "";
  try {
    anonId = localStorage.getItem(ANON_ID_STORAGE_KEY) || "";
    if (!anonId) {
      anonId = `cadet_${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem(ANON_ID_STORAGE_KEY, anonId);
    }
  } catch {
    anonId = `cadet_${Math.random().toString(36).slice(2, 9)}`;
  }

  const userId = user?.id || anonId;
  // Privacy rule: broadcast first name only (or "Aspirant"), never full email prefixes.
  const firstName = user?.fullName?.trim().split(/\s+/)[0];
  const displayName = firstName ? firstName.slice(0, 24) : "Aspirant";
  return { userId, displayName };
}

function sanitizeGoal(goal?: string): string {
  return (goal || "").trim().slice(0, 140);
}

/**
 * Subscribes to an ephemeral Supabase Realtime Presence channel with live goal & status updates.
 * Uses zero Postgres writes and zero Vercel Function invocations (ideal for ₹0 free tiers).
 * Returns a subscription handle with update() and unsubscribe(), or null when Supabase is not configured.
 */
export function subscribeToRoomPresence(
  roomName: string,
  initialMeta: RoomPresenceMeta,
  onPresenceSync: (peers: StudyHallPresenceState[]) => void
): RoomPresenceSubscription | null {
  if (typeof window === "undefined" || !isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = getBrowserClient();
    const { userId, displayName } = getLocalPresenceIdentity();
    const joinedAt = new Date().toISOString();
    let isSubscribed = false;
    let isDisposed = false;
    let latestMeta: RoomPresenceMeta = {
      goal: sanitizeGoal(initialMeta.goal),
      status: initialMeta.status || "Online",
    };

    const channel = supabase.channel(`presence:${roomName}`, {
      config: { presence: { key: userId } },
    });

    const pushPresence = () => {
      if (!isSubscribed || isDisposed) return;
      void channel.track({
        userId,
        displayName,
        joinedAt,
        goal: latestMeta.goal || "",
        status: latestMeta.status || "Online",
      } satisfies StudyHallPresenceState);
    };

    channel
      .on("presence", { event: "sync" }, () => {
        if (isDisposed) return;
        const state = channel.presenceState<StudyHallPresenceState>();
        const byUser = new Map<string, StudyHallPresenceState>();
        for (const [key, entries] of Object.entries(state)) {
          const entry = entries[entries.length - 1];
          if (!entry?.displayName) continue;
          const id = entry.userId || key;
          byUser.set(id, {
            userId: id,
            displayName: entry.displayName,
            joinedAt: entry.joinedAt || joinedAt,
            goal: entry.goal ? sanitizeGoal(entry.goal) : undefined,
            status: entry.status || "Online",
          });
        }
        const sorted = Array.from(byUser.values()).sort((a, b) => {
          if (a.userId === userId) return -1;
          if (b.userId === userId) return 1;
          return a.joinedAt.localeCompare(b.joinedAt);
        });
        onPresenceSync(sorted);
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED" && !isDisposed) {
          isSubscribed = true;
          pushPresence();
        }
      });

    return {
      selfUserId: userId,
      update: (meta: RoomPresenceMeta) => {
        latestMeta = {
          goal: meta.goal !== undefined ? sanitizeGoal(meta.goal) : latestMeta.goal,
          status: meta.status || latestMeta.status || "Online",
        };
        pushPresence();
      },
      unsubscribe: () => {
        isDisposed = true;
        void supabase.removeChannel(channel);
      },
    };
  } catch {
    return null;
  }
}

/**
 * Backwards-compatible wrapper for components that only need active display names.
 */
export function subscribeToStudyHallPresence(
  roomName: string,
  onPresenceSync: (activeCadetNames: string[]) => void
): (() => void) | null {
  const sub = subscribeToRoomPresence(roomName, { status: "Online" }, (peers) => {
    onPresenceSync(peers.map((p) => p.displayName));
  });
  return sub ? sub.unsubscribe : null;
}
