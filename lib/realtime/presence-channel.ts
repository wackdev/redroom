import { getBrowserClient, isSupabaseConfigured } from "@/lib/db/supabase";
import { UserSessionManager } from "@/lib/core/user-context";

export interface StudyHallPresenceState {
  userId: string;
  displayName: string;
  joinedAt: string;
}

/**
 * Subscribes to an ephemeral Supabase Realtime Presence channel for live study hall cadets.
 * Uses zero Postgres writes and zero Vercel Function invocations (ideal for ₹0 free tiers).
 * Returns an unsubscribe cleanup function, or null when Supabase is not configured.
 */
export function subscribeToStudyHallPresence(
  roomName: string,
  onPresenceSync: (activeCadetNames: string[]) => void
): (() => void) | null {
  if (typeof window === "undefined" || !isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = getBrowserClient();
    const user = UserSessionManager.getActiveUser();
    let anonId = localStorage.getItem("whynotupsc_cadet_anon_id");
    if (!anonId) {
      anonId = `cadet_${Math.random().toString(36).slice(2, 9)}`;
      try {
        localStorage.setItem("whynotupsc_cadet_anon_id", anonId);
      } catch {}
    }
    const userId = user?.id || anonId;
    const firstName = user?.fullName?.trim().split(/\s+/)[0];
    const displayName = firstName ? firstName.slice(0, 24) : "Aspirant";

    const channel = supabase.channel(`presence:${roomName}`, {
      config: { presence: { key: userId } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<StudyHallPresenceState>();
        const names: string[] = [];
        for (const entries of Object.values(state)) {
          for (const entry of entries) {
            if (entry?.displayName) names.push(entry.displayName);
          }
        }
        onPresenceSync(names);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            userId,
            displayName,
            joinedAt: new Date().toISOString(),
          });
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  } catch {
    return null;
  }
}
