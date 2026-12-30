"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AppUniversalHeader from "@/components/AppUniversalHeader";
import { UserSessionManager } from "@/lib/core/user-context";

interface LeaderboardEntry {
  id: string;
  rank_position: number;
  cadet_name: string;
  cadet_title?: string | null;
  optional_subject?: string | null;
  target_year?: number | null;
  total_xp: number;
  streak_days: number;
  pyqs_solved: number;
  avg_accuracy: number;
  avatar_icon?: string | null;
  user_id?: string | null;
}

export default function LeaderboardPage() {
  const [user] = useState(() => UserSessionManager.getActiveUser());
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [optionalFilter, setOptionalFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/leaderboard")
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
  }, []);

  const currentUserEntry = useMemo(() => {
    if (!user?.id) return null;
    return entries.find((e) => e.user_id === user.id || e.id === user.id) || null;
  }, [entries, user]);

  const optionalOptions = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.optional_subject) set.add(e.optional_subject);
    });
    return ["All", ...Array.from(set).sort()];
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((e) => {
      if (optionalFilter !== "All" && e.optional_subject !== optionalFilter) return false;
      if (!q) return true;
      return (
        (e.cadet_name || "").toLowerCase().includes(q) ||
        (e.optional_subject || "").toLowerCase().includes(q)
      );
    });
  }, [entries, optionalFilter, searchQuery]);

  return (
    <main className="min-h-screen bg-[#050505] text-[#F5F5F5]">
      <AppUniversalHeader moduleName="Leaderboard" moduleBadge="LIVE RANKINGS" />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <section className="rounded-3xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-6 sm:p-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#F4C95D]">
            <span>🏆</span> Verified Community Leaderboard
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            All-India Aspirant Leaderboard
          </h1>
          <p className="mx-auto max-w-2xl text-sm text-[#A1A1AA] leading-relaxed">
            Real rankings synced directly from verified study activity, PYQ accuracy, and revision
            streaks. Zero fabricated profiles or placeholder scores.
          </p>
        </section>

        {/* Personal Status Card (honest live state) */}
        <section className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-5">
          {currentUserEntry ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D8A63A]/40 bg-[#D8A63A]/10 text-2xl">
                  {currentUserEntry.avatar_icon || "🎯"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-white">
                      {currentUserEntry.cadet_name}
                    </h2>
                    <span className="rounded-md bg-[#D8A63A]/20 px-2 py-0.5 font-mono text-[10px] font-bold text-[#F4C95D]">
                      YOU
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#A1A1AA]">
                    {currentUserEntry.optional_subject || "General"} · Target{" "}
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
                    {Number(currentUserEntry.total_xp || 0).toLocaleString()}
                  </div>
                  <div className="text-[10px] uppercase text-[#A1A1AA]">XP</div>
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
                  {user ? "Your Live Rank Is Waiting to Sync" : "Sign In to Join the Live Leaderboard"}
                </h2>
                <p className="text-xs text-[#A1A1AA]">
                  Solve PYQs, complete daily revision cards, and sync your progress to appear with
                  your verified rank and streak.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/pyqs"
                  className="rounded-xl border border-[#D8A63A]/40 bg-[#D8A63A]/10 px-4 py-2 font-mono text-xs font-bold text-[#F4C95D] hover:bg-[#D8A63A]/20"
                >
                  Practice PYQs →
                </Link>
                {!user && (
                  <Link
                    href="/login"
                    className="rounded-xl bg-[#D8A63A] px-4 py-2 font-mono text-xs font-bold text-black hover:opacity-90"
                  >
                    Sign In
                  </Link>
                )}
              </div>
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
              placeholder="Search aspirant or optional..."
              className="w-full sm:w-72 rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2 text-sm text-white placeholder:text-[#A1A1AA] focus:border-[#D8A63A] focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {optionalOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setOptionalFilter(opt)}
                  className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                    optionalFilter === opt
                      ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D] font-bold"
                      : "border-white/10 bg-[#0d0d0d] text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  {opt}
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
                This leaderboard displays strictly verified Supabase records from{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#F4C95D]">
                  national_leaderboard_cache
                </code>
                . No synthetic demo users are shown. Start practicing to build your record!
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
                    <th className="px-4 py-3">Optional</th>
                    <th className="px-4 py-3 text-right">PYQs</th>
                    <th className="px-4 py-3 text-right">Accuracy</th>
                    <th className="px-4 py-3 text-right">Streak</th>
                    <th className="px-4 py-3 text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredEntries.map((row) => (
                    <tr key={row.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-mono font-black text-[#F4C95D]">
                        #{row.rank_position}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span aria-hidden="true">{row.avatar_icon || "🎯"}</span>
                          <div>
                            <div className="font-bold text-white">{row.cadet_name}</div>
                            {row.cadet_title && (
                              <div className="font-mono text-[10px] text-[#A1A1AA]">
                                {row.cadet_title}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#D4D4D8]">
                        {row.optional_subject || "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#D4D4D8]">
                        {row.pyqs_solved ?? 0}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#D4D4D8]">
                        {typeof row.avg_accuracy === "number" ? `${row.avg_accuracy.toFixed(1)}%` : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-emerald-400">
                        {row.streak_days ?? 0}d
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-white">
                        {Number(row.total_xp || 0).toLocaleString()}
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
