"use client";

import { useEffect, useState } from "react";
import { PlatformLiveStats } from "@/lib/admin/types";

export default function AnalyticsCommandView() {
  const [stats, setStats] = useState<PlatformLiveStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setStats(json.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalUsers = stats?.activeToday || 0;
  const pyqsAttempted = stats?.pyqsAttemptedToday || 0;
  const mockTests = stats?.mockTestsActive || 0;
  const chillGames = stats?.chillZoneActivePlayers || 0;
  const revisions = stats?.revisionsDoneToday || 0;
  const maxActivity = Math.max(1, pyqsAttempted, mockTests, revisions, chillGames);

  const funnelData = [
    { stage: "ACTIVE USERS TODAY", count: totalUsers, rate: totalUsers > 0 ? "100%" : "0%" },
    { stage: "LIVE RIGHT NOW", count: stats?.liveNow || 0, rate: totalUsers > 0 ? `${Math.round(((stats?.liveNow || 0) / totalUsers) * 100)}%` : "0%" },
    { stage: "PYQ ATTEMPTS RECORDED", count: pyqsAttempted, rate: pyqsAttempted > 0 ? "ACTIVE" : "0%" },
    { stage: "MOCK TESTS SUBMITTED", count: mockTests, rate: mockTests > 0 ? "ACTIVE" : "0%" },
    { stage: "REVISION ITEMS TRACKED", count: revisions, rate: revisions > 0 ? "ACTIVE" : "0%" },
  ];

  const featureBreakdown = [
    { feature: "PYQ Command Centre", count: `${pyqsAttempted} Attempts`, percent: pyqsAttempted > 0 ? Math.round((pyqsAttempted / maxActivity) * 100) : 0, color: "#D8A63A" },
    { feature: "Mock Test Simulations", count: `${mockTests} Completed`, percent: mockTests > 0 ? Math.round((mockTests / maxActivity) * 100) : 0, color: "#F4C95D" },
    { feature: "Spaced Revision Engine", count: `${revisions} Items`, percent: revisions > 0 ? Math.round((revisions / maxActivity) * 100) : 0, color: "#10B981" },
    { feature: "Chill Zone Arcade Lounge", count: `${chillGames} Plays`, percent: chillGames > 0 ? Math.round((chillGames / maxActivity) * 100) : 0, color: "#8B5CF6" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/10 bg-[#090909] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="font-mono text-[10px] font-black tracking-widest text-[#F4C95D] uppercase">
            GROWTH & TELEMETRY
          </span>
          <h2 className="mt-1 font-mono text-2xl font-black text-white uppercase">
            PLATFORM ANALYTICS & ACTIVITY
          </h2>
          <p className="mt-1 text-xs text-[#8C8C8C]">
            {loading
              ? "Loading live metrics from Supabase..."
              : "Live telemetry computed directly from active database records."}
          </p>
        </div>
      </div>

      {/* Real-Time Engagement Funnel */}
      <div className="rounded-3xl border border-white/10 bg-[#0a0a0a] p-6 font-mono text-xs">
        <h3 className="font-black text-[#D8A63A] uppercase tracking-wider mb-4">
          LIVE PLATFORM ENGAGEMENT
        </h3>
        <div className="space-y-3">
          {funnelData.map((item, idx) => (
            <div key={item.stage} className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-white font-bold">
                  {idx + 1}. {item.stage}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-white">{item.count.toLocaleString()}</span>
                  <span className="text-[#F4C95D] font-black">({item.rate})</span>
                </div>
              </div>
              <div className="h-2 w-full rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D8A63A] to-[#F4C95D]"
                  style={{ width: `${item.count > 0 ? Math.min(100, Math.round((item.count / Math.max(1, totalUsers, maxActivity)) * 100)) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Section: Feature Activity & Platform Health */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Feature Adoption */}
        <div className="rounded-3xl border border-white/10 bg-[#0a0a0a] p-6 font-mono text-xs">
          <h3 className="font-black text-[#D8A63A] uppercase tracking-wider mb-4">
            FEATURE USAGE METRICS
          </h3>
          <div className="space-y-4">
            {featureBreakdown.map((f) => (
              <div key={f.feature} className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-white font-semibold">{f.feature}</span>
                  <span className="text-[#8C8C8C]">{f.count}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${f.percent}%`,
                      backgroundColor: f.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Health Breakdown */}
        <div className="rounded-3xl border border-white/10 bg-[#0a0a0a] p-6 font-mono text-xs">
          <h3 className="font-black text-[#D8A63A] uppercase tracking-wider mb-4">
            SYSTEM TELEMETRY SUMMARY
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <span className="text-[#8C8C8C]">Live Users Now</span>
              <span className="font-bold text-emerald-400">{stats?.liveNow ?? 0} Connected</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <span className="text-[#8C8C8C]">Total PYQs Attempted</span>
              <span className="font-bold text-white">{pyqsAttempted} Questions</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <span className="text-[#8C8C8C]">Mock Tests Submitted</span>
              <span className="font-bold text-[#F4C95D]">{mockTests} Sessions</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <span className="text-[#8C8C8C]">Database Response Latency</span>
              <span className="font-bold text-emerald-400">{stats?.dbLatencyMs ?? 0}ms</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
