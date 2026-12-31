"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AppUniversalHeader from "@/components/AppUniversalHeader";
import { UserSessionManager } from "@/lib/core/user-context";

interface LeaderboardEntry {
  rank_position: number;
  display_name: string;
  composite_score: number;
  test_accuracy: number;
  pyqs_solved: number;
  study_hours: number;
  mains_answers_count: number;
  streak_days: number;
  state?: string | null;
  target_year?: number | null;
  badge_icons?: string[];
  rank_tier?: string | null;
  weekly_movement?: number;
  isCurrentUser?: boolean;
}

export default function LeaderboardPage() {
  const [user, setUser] = useState(() => UserSessionManager.getActiveUser());
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tierFilter, setTierFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Privacy opt-in controls (defaults to private)
  const [optIn, setOptIn] = useState(false);
  const [publicName, setPublicName] = useState("");
  const [privacySaving, setPrivacySaving] = useState(false);
  const [privacyFeedback, setPrivacyFeedback] = useState<string | null>(null);

  useEffect(() => {
    const syncUser = () => setUser(UserSessionManager.getActiveUser());
    window.addEventListener("whynotupsc_user_changed", syncUser);
    return () => window.removeEventListener("whynotupsc_user_changed", syncUser);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/leaderboard", { credentials: "same-origin" })
      .then((res) => res.json())
      .then((payload) => {
        if (!cancelled && Array.isArray(payload?.data)) {
          setEntries(payload.data);
        }
      })
      .catch(() => {
        if (!cancelled) setEntries([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    fetch("/api/leaderboard/privacy", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!cancelled && payload?.success && payload?.data) {
          setOptIn(Boolean(payload.data.leaderboardOptIn));
          setPublicName(payload.data.publicDisplayName || "");
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const handleSavePrivacy = async (nextOptIn: boolean) => {
    if (!user?.id) return;
    setPrivacySaving(true);
    setPrivacyFeedback(null);
    try {
      const res = await fetch("/api/leaderboard/privacy", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          leaderboardOptIn: nextOptIn,
          publicDisplayName: publicName,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setOptIn(Boolean(json.data.leaderboardOptIn));
        setPublicName(json.data.publicDisplayName || publicName);
        setPrivacyFeedback(
          json.data.leaderboardOptIn
            ? "✓ Public leaderboard visibility enabled."
            : "✓ Hidden from public leaderboard."
        );
        // Refresh table immediately on opt-out
        if (!json.data.leaderboardOptIn) {
          setEntries((prev) => prev.filter((e) => !e.isCurrentUser));
        }
      } else {
        setPrivacyFeedback(`⚠️ ${json?.error?.message || "Could not update setting."}`);
      }
    } catch {
      setPrivacyFeedback("⚠️ Network error while updating privacy setting.");
    } finally {
      setPrivacySaving(false);
    }
  };

  const currentUserEntry = useMemo(() => {
    return entries.find((e) => e.isCurrentUser) || null;
  }, [entries]);

  const tierOptions = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.rank_tier) set.add(e.rank_tier);
    });
    return ["All", ...Array.from(set).sort()];
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((e) => {
      if (tierFilter !== "All" && e.rank_tier !== tierFilter) return false;
      if (!q) return true;
      return (
        (e.display_name || "").toLowerCase().includes(q) ||
        (e.rank_tier || "").toLowerCase().includes(q) ||
        (e.state || "").toLowerCase().includes(q)
      );
    });
  }, [entries, tierFilter, searchQuery]);

  return (
    <main className="min-h-screen bg-[#050505] text-[#F5F5F5]">
      <AppUniversalHeader moduleName="Leaderboard" moduleBadge="LIVE RANKINGS" />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <section className="rounded-3xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-6 sm:p-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#F4C95D]">
            <span>🏆</span> Privacy-First Community Leaderboard
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            All-India Aspirant Leaderboard
          </h1>
          <p className="mx-auto max-w-2xl text-sm text-[#A1A1AA] leading-relaxed">
            Strictly opted-in real rankings synced from verified study activity. Emails and user IDs
            are never exposed publicly. Zero fake profiles.
          </p>
        </section>

        {/* Personal Status + Opt-in Privacy Controls */}
        <section className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-5 space-y-4">
          {currentUserEntry ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D8A63A]/40 bg-[#D8A63A]/10 text-2xl">
                  🎯
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-white">
                      {currentUserEntry.display_name}
                    </h2>
                    <span className="rounded-md bg-[#D8A63A]/20 px-2 py-0.5 font-mono text-[10px] font-bold text-[#F4C95D]">
                      YOU
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#A1A1AA]">
                    {currentUserEntry.rank_tier || "Aspirant"} · Target{" "}
                    {currentUserEntry.target_year || "UPSC"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-6 font-mono">
                <div className="text-center">
                  <div className="text-xl font-black text-[#F4C95D]">
                    #{currentUserEntry.rank_position}
                  </div>
                  <div className="text-[10px] uppercase text-[#A1A1AA]">Rank</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-black text-white">
                    {Number(currentUserEntry.composite_score || 0).toLocaleString()}
                  </div>
                  <div className="text-[10px] uppercase text-[#A1A1AA]">Score</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-black text-emerald-400">
                    {currentUserEntry.streak_days || 0}d
                  </div>
                  <div className="text-[10px] uppercase text-[#A1A1AA]">Streak</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-white">
                  {user ? "Control Your Public Ranking" : "Sign In to Join the Live Leaderboard"}
                </h2>
                <p className="text-xs text-[#A1A1AA]">
                  Public rankings are opt-in only. No emails, user IDs, or private notes are ever
                  shared.
                </p>
              </div>
              {!user && (
                <Link
                  href="/login"
                  className="rounded-xl bg-[#D8A63A] px-4 py-2 font-mono text-xs font-bold text-black hover:opacity-90"
                >
                  Sign In
                </Link>
              )}
            </div>
          )}

          {user && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="public-display-name" className="font-mono text-[11px] text-[#A1A1AA]">
                  Public Display Name:
                </label>
                <input
                  id="public-display-name"
                  type="text"
                  maxLength={32}
                  value={publicName}
                  onChange={(e) => setPublicName(e.target.value)}
                  placeholder="First name or alias"
                  className="rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-white placeholder:text-[#A1A1AA] focus:border-[#D8A63A] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={privacySaving}
                  onClick={() => void handleSavePrivacy(!optIn)}
                  className={`rounded-xl px-3.5 py-2 font-mono text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                    optIn
                      ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                      : "border border-white/15 bg-white/5 text-white hover:border-[#D8A63A]/40"
                  }`}
                >
                  {privacySaving
                    ? "Saving..."
                    : optIn
                      ? "✓ Visible on Leaderboard (Click to Hide)"
                      : "Opt In to Public Leaderboard"}
                </button>
              </div>

              {privacyFeedback && (
                <p className="w-full font-mono text-[11px] text-[#F4C95D]">{privacyFeedback}</p>
              )}
            </div>
          )}
        </section>

        {/* Controls */}
        {entries.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search display name or tier..."
              className="w-full sm:w-72 rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2 text-sm text-white placeholder:text-[#A1A1AA] focus:border-[#D8A63A] focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {tierOptions.map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                    tierFilter === tier
                      ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D] font-bold"
                      : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Live Rankings Table / Honest Empty State */}
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d0d]">
          {loading ? (
            <div className="p-10 text-center font-mono text-xs text-[#A1A1AA]">
              Loading live rankings...
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="text-3xl" aria-hidden="true">
                📊
              </div>
              <h2 className="text-base font-bold text-white">No Live Rankings Published Yet</h2>
              <p className="mx-auto max-w-md text-xs text-[#A1A1AA] leading-relaxed">
                This leaderboard displays strictly opted-in Supabase records from{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#F4C95D]">
                  national_leaderboard_cache
                </code>
                . No synthetic demo users are shown.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-2">
                <Link
                  href="/pyqs"
                  className="rounded-xl bg-[#D8A63A] px-4 py-2 font-mono text-xs font-bold text-black hover:opacity-90"
                >
                  Solve Prelims PYQs
                </Link>
                <Link
                  href="/optional"
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 font-mono text-xs font-bold text-white hover:border-[#D8A63A]/40"
                >
                  Open Optional Hub
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-white/10 bg-[#0a0a0a] font-mono text-[11px] uppercase tracking-wider text-[#F4C95D]">
                  <tr>
                    <th className="px-4 py-3 w-16">Rank</th>
                    <th className="px-4 py-3">Aspirant</th>
                    <th className="px-4 py-3">Tier</th>
                    <th className="px-4 py-3 text-right">PYQs</th>
                    <th className="px-4 py-3 text-right">Accuracy</th>
                    <th className="px-4 py-3 text-right">Streak</th>
                    <th className="px-4 py-3 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredEntries.map((row, idx) => (
                    <tr
                      key={`${row.rank_position}-${idx}`}
                      className={row.isCurrentUser ? "bg-[#D8A63A]/10" : "hover:bg-white/[0.02]"}
                    >
                      <td className="px-4 py-3 font-mono font-black text-[#F4C95D]">
                        #{row.rank_position}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span aria-hidden="true">🎯</span>
                          <div>
                            <div className="font-bold text-white">
                              {row.display_name}{" "}
                              {row.isCurrentUser && (
                                <span className="ml-1 rounded bg-[#D8A63A]/20 px-1.5 py-0.5 font-mono text-[10px] text-[#F4C95D]">
                                  YOU
                                </span>
                              )}
                            </div>
                            {row.state && (
                              <div className="font-mono text-[10px] text-[#A1A1AA]">{row.state}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#D4D4D8]">
                        {row.rank_tier || "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#D4D4D8]">
                        {row.pyqs_solved ?? 0}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#D4D4D8]">
                        {typeof row.test_accuracy === "number"
                          ? `${row.test_accuracy.toFixed(1)}%`
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-emerald-400">
                        {row.streak_days ?? 0}d
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-white">
                        {Number(row.composite_score || 0).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
