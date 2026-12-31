"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { requestNotificationPermission, sendCadetNotification } from "@/lib/pwa/notifications";
import { sound } from "@/lib/audio/sound-engine";
import { UserSessionManager } from "@/lib/core/user-context";

interface TelegramPreferences {
  dailyBrief: boolean;
  revisionNudge: boolean;
  weeklyAudit: boolean;
  preferredHour: number;
}

interface TelegramSchedule {
  dailyBriefIst: string;
  dailyQuizIst: string;
  revisionNudgeIst: string;
  weeklyAuditIst: string;
}

interface TelegramLinkState {
  loading: boolean;
  configured: boolean;
  linked: boolean;
  chatIdMasked?: string | null;
  botUsername?: string | null;
  deepLink?: string | null;
  preferences: TelegramPreferences;
  schedule: TelegramSchedule;
}

const DEFAULT_PREFS: TelegramPreferences = {
  dailyBrief: true,
  revisionNudge: true,
  weeklyAudit: true,
  preferredHour: 7,
};

const DEFAULT_SCHEDULE: TelegramSchedule = {
  dailyBriefIst: "07:00 AM IST",
  dailyQuizIst: "09:00 AM IST",
  revisionNudgeIst: "08:00 PM IST",
  weeklyAuditIst: "Sun 07:00 AM IST",
};

const BOT_COMMANDS_QUICK_REF = [
  { cmd: "/daily_quiz", desc: "Daily Prelims quiz" },
  { cmd: "/prelims_pyq polity", desc: "Subject-wise PYQ" },
  { cmd: "/csat_drill", desc: "Quant & RC practice" },
  { cmd: "/mains_prompt", desc: "Mains Q & blueprint" },
  { cmd: "/today_news", desc: "Editorial digest" },
  { cmd: "/vocab", desc: "Word of the Day" },
  { cmd: "/quote", desc: "Essay & Ethics quote" },
  { cmd: "/streak", desc: "Live 7-day stats" },
  { cmd: "/note <text>", desc: "Save to Notes Vault" },
  { cmd: "/add_task <text>", desc: "Add to Today's Plan" },
];

export default function PushNotificationManager() {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(() => UserSessionManager.getActiveUser());

  const [tgState, setTgState] = useState<TelegramLinkState>({
    loading: false,
    configured: false,
    linked: false,
    preferences: DEFAULT_PREFS,
    schedule: DEFAULT_SCHEDULE,
  });
  const [tgFeedback, setTgFeedback] = useState<string | null>(null);
  const [tgBusy, setTgBusy] = useState(false);
  const [showCommands, setShowCommands] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }
    const syncUser = () => setUser(UserSessionManager.getActiveUser());
    window.addEventListener("whynotupsc_user_changed", syncUser);
    return () => window.removeEventListener("whynotupsc_user_changed", syncUser);
  }, []);

  const loadLinkStatus = useCallback(async (signedIn: boolean) => {
    if (!signedIn) {
      setTgState({
        loading: false,
        configured: false,
        linked: false,
        preferences: DEFAULT_PREFS,
        schedule: DEFAULT_SCHEDULE,
      });
      return;
    }

    setTgState((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch("/api/telegram/link", { credentials: "same-origin" });
      if (!res.ok) {
        setTgState((prev) => ({ ...prev, loading: false }));
        return;
      }
      const json = await res.json();
      if (json.success && json.data) {
        setTgState({
          loading: false,
          configured: Boolean(json.data.configured),
          linked: Boolean(json.data.linked),
          chatIdMasked: json.data.chatIdMasked || null,
          botUsername: json.data.botUsername || null,
          deepLink: json.data.deepLink || null,
          preferences: json.data.preferences || DEFAULT_PREFS,
          schedule: json.data.schedule || DEFAULT_SCHEDULE,
        });
      } else {
        setTgState((prev) => ({ ...prev, loading: false }));
      }
    } catch {
      setTgState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  const isSignedIn = Boolean(user?.id && user.id !== "local-user");

  useEffect(() => {
    void loadLinkStatus(isSignedIn);
  }, [isSignedIn, loadLinkStatus]);

  // Auto-refresh link status when returning from Telegram app/tab
  useEffect(() => {
    if (!isSignedIn || tgState.linked) return;
    const handleFocus = () => {
      if (document.visibilityState === "visible") {
        void loadLinkStatus(true);
      }
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, [isSignedIn, tgState.linked, loadLinkStatus]);

  const handleEnableNotifications = async () => {
    setLoading(true);
    sound.playClick();
    const result = await requestNotificationPermission();
    setPermission(result);
    setLoading(false);

    if (result === "granted") {
      sound.playVictory();
      void sendCadetNotification({
        title: "🛡️ WHYNOTUPSC Notifications Activated",
        body: "Daily revision targets, periodic background sync, and streak reminders are now active!",
        url: "/dashboard",
      });
    }
  };

  const handleSendTestNotification = () => {
    sound.playClick();
    void sendCadetNotification({
      title: "🎯 Tactical UPSC Study Check-in",
      body: "Spaced Repetition & Mains answer writing sprint ready for today.",
      url: "/revision",
    });
  };

  const handleSendTelegramTest = async () => {
    setTgBusy(true);
    setTgFeedback(null);
    sound.playClick();
    try {
      const res = await fetch("/api/telegram/link", {
        method: "POST",
        credentials: "same-origin",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        sound.playVictory();
        setTgFeedback("✓ Test message sent to your Telegram!");
      } else {
        setTgFeedback(`⚠️ ${json?.error?.message || "Failed to send test message."}`);
        if (json?.error?.code === "BOT_BLOCKED") {
          void loadLinkStatus(true);
        }
      }
    } catch {
      setTgFeedback("⚠️ Network error while sending test message.");
    } finally {
      setTgBusy(false);
    }
  };

  const handleTogglePreference = async (
    key: "dailyBrief" | "revisionNudge" | "weeklyAudit",
    nextVal: boolean
  ) => {
    setTgBusy(true);
    setTgFeedback(null);
    sound.playClick();
    try {
      const res = await fetch("/api/telegram/link", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ [key]: nextVal }),
      });
      const json = await res.json();
      if (res.ok && json.success && json.data?.preferences) {
        setTgState((prev) => ({ ...prev, preferences: json.data.preferences }));
        setTgFeedback("✓ Telegram preference updated.");
      } else {
        setTgFeedback(`⚠️ ${json?.error?.message || "Failed to update preference."}`);
      }
    } catch {
      setTgFeedback("⚠️ Network error while saving preference.");
    } finally {
      setTgBusy(false);
    }
  };

  const handleUnlinkTelegram = async () => {
    setTgBusy(true);
    setTgFeedback(null);
    sound.playClick();
    try {
      const res = await fetch("/api/telegram/link", {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.ok) {
        setTgState((prev) => ({ ...prev, linked: false, chatIdMasked: null }));
        setTgFeedback("✓ Telegram account unlinked. You can reconnect anytime.");
      } else {
        setTgFeedback("⚠️ Could not unlink Telegram right now.");
      }
    } catch {
      setTgFeedback("⚠️ Network error while unlinking Telegram.");
    } finally {
      setTgBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* 1. BROWSER PWA PUSH NOTIFICATIONS */}
      {typeof window !== "undefined" && "Notification" in window && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-500/10 border border-pink-500/30 text-lg">
              🔔
            </div>
            <div>
              <h4 className="text-xs font-bold text-white sm:text-sm">
                Native PWA Push Notifications & Periodic Sync
              </h4>
              <p className="text-[11px] text-white/60">
                {permission === "granted"
                  ? "✓ Active: Daily morning briefs (07:00 AM) & offline background sync enabled"
                  : "Enable native browser alerts for daily revision targets & streak reminders"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {permission === "granted" ? (
              <button
                onClick={handleSendTestNotification}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition"
              >
                ⚡ Test Alert
              </button>
            ) : (
              <button
                onClick={handleEnableNotifications}
                disabled={loading}
                className="rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 px-4 py-1.5 text-xs font-bold text-white shadow-lg transition hover:opacity-90 active:scale-95 disabled:opacity-50"
              >
                {loading ? "Enabling..." : "🔔 Enable Push Alerts"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. SELF-SERVICE MULTI-USER TELEGRAM DAILY COACH */}
      <div className="rounded-2xl border border-sky-500/30 bg-sky-950/10 p-4 backdrop-blur-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 border border-sky-500/40 text-lg">
              ✈️
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-xs font-bold text-white sm:text-sm">
                  Telegram Daily Coach {tgState.botUsername ? `(@${tgState.botUsername})` : ""}
                </h4>
                {isSignedIn && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${
                      tgState.linked
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    }`}
                  >
                    {tgState.loading
                      ? "Checking..."
                      : tgState.linked
                        ? `● Connected (${tgState.chatIdMasked || "Linked"})`
                        : tgState.configured
                          ? "Not Linked"
                          : "Server Setup Pending"}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-white/60">
                Link your personal Telegram account for daily briefs, quiz polls, evening revision nudges,
                and printable Sunday audits.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isSignedIn ? (
              <Link
                href="/login"
                className="rounded-xl bg-sky-600 px-3.5 py-1.5 font-mono text-xs font-bold text-white hover:bg-sky-500 transition"
              >
                Sign In to Connect →
              </Link>
            ) : tgState.linked ? (
              <>
                <button
                  type="button"
                  disabled={tgBusy}
                  onClick={() => void handleSendTelegramTest()}
                  className="rounded-xl bg-sky-600 px-3 py-1.5 font-mono text-xs font-bold text-white hover:bg-sky-500 transition disabled:opacity-50 cursor-pointer"
                >
                  Send Test
                </button>
                <button
                  type="button"
                  disabled={tgBusy}
                  onClick={() => void loadLinkStatus(true)}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-xs font-semibold text-white/80 hover:bg-white/10 transition cursor-pointer"
                >
                  Refresh
                </button>
                <button
                  type="button"
                  disabled={tgBusy}
                  onClick={() => void handleUnlinkTelegram()}
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 font-mono text-xs font-bold text-red-300 hover:bg-red-500/20 transition disabled:opacity-50 cursor-pointer"
                >
                  Unlink
                </button>
              </>
            ) : tgState.deepLink ? (
              <a
                href={tgState.deepLink}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-sky-600 px-3.5 py-1.5 font-mono text-xs font-bold text-white shadow-lg shadow-sky-950/50 hover:bg-sky-500 transition"
              >
                Connect @{tgState.botUsername || "Bot"} →
              </a>
            ) : null}
          </div>
        </div>

        {/* Per-user Telegram notification toggles with honest IST schedule */}
        {isSignedIn && tgState.linked && (
          <div className="grid grid-cols-1 gap-2 border-t border-sky-500/15 pt-3 sm:grid-cols-3">
            {[
              {
                key: "dailyBrief" as const,
                label: "Daily Brief & Quiz",
                time: `${tgState.schedule.dailyBriefIst} · Quiz ${tgState.schedule.dailyQuizIst}`,
                value: tgState.preferences.dailyBrief,
              },
              {
                key: "revisionNudge" as const,
                label: "Evening Revision Nudge",
                time: tgState.schedule.revisionNudgeIst,
                value: tgState.preferences.revisionNudge,
              },
              {
                key: "weeklyAudit" as const,
                label: "Sunday Weekly Audit",
                time: tgState.schedule.weeklyAuditIst,
                value: tgState.preferences.weeklyAudit,
              },
            ].map((pref) => (
              <button
                key={pref.key}
                type="button"
                disabled={tgBusy}
                onClick={() => void handleTogglePreference(pref.key, !pref.value)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer disabled:opacity-50 ${
                  pref.value
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                    : "border-white/10 bg-black/30 text-white/60 hover:text-white"
                }`}
              >
                <div className="min-w-0">
                  <span className="font-semibold block truncate">{pref.label}</span>
                  <span className="font-mono text-[9px] text-white/50 block truncate">
                    {pref.time}
                  </span>
                </div>
                <span className="font-mono text-[10px] font-bold shrink-0">
                  {pref.value ? "ON" : "OFF"}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Quick Reference Toggle for Bot Commands */}
        <div className="border-t border-sky-500/10 pt-2">
          <button
            type="button"
            onClick={() => setShowCommands((s) => !s)}
            className="font-mono text-[10px] font-bold text-sky-300 hover:text-sky-200 cursor-pointer"
          >
            {showCommands ? "▾ Hide Bot Commands" : "▸ View Bot Commands (10+ Study Tools)"}
          </button>
          {showCommands && (
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {BOT_COMMANDS_QUICK_REF.map((item) => (
                <div
                  key={item.cmd}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-black/30 px-2.5 py-1.5 text-[11px]"
                >
                  <code className="font-mono text-sky-300 truncate">{item.cmd}</code>
                  <span className="text-white/55 text-[10px] shrink-0">{item.desc}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {tgFeedback && (
          <div className="w-full text-xs font-mono text-sky-300 pt-1 border-t border-sky-500/10">
            {tgFeedback}
          </div>
        )}
      </div>
    </div>
  );
}
