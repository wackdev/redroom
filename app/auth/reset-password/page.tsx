"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/db/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (password.trim().length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password.trim() !== confirmPassword.trim()) {
      setError("Passwords do not match.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Authentication service is not configured.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateErr } = await supabase.auth.updateUser({
        password: password.trim(),
      });
      if (updateErr) {
        setError(updateErr.message || "Could not update password. Your reset link may have expired.");
        return;
      }
      setDone(true);
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch {
      setError("Unable to update password right now. Please request a new reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#050505] text-[#F5F5F5] px-4 py-8 font-sans">
      <div className="w-full max-w-md rounded-3xl border border-[#D8A63A]/40 bg-[#0d0d0d] p-6 sm:p-8 shadow-[0_0_60px_rgba(216,166,58,0.15)]">
        <h1 className="font-mono text-xl font-black tracking-widest text-white uppercase">
          Set New Password
        </h1>
        <p className="mt-1.5 text-xs font-mono text-[#8C8C8C] mb-6">
          Choose a strong password for your WHYNOTUPSC account.
        </p>

        {error && (
          <div role="alert" className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-3 font-mono text-xs text-red-300">
            ⚠️ {error}
          </div>
        )}

        {done ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-300 space-y-2">
            <p className="font-bold">✓ Password updated successfully.</p>
            <p className="text-white/60">Redirecting you to your workspace...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div>
              <label htmlFor="new-password" className="text-[10px] uppercase text-[#8C8C8C]">
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-xs text-white outline-none focus:border-[#D8A63A]"
              />
            </div>

            <div>
              <label htmlFor="confirm-new-password" className="text-[10px] uppercase text-[#8C8C8C]">
                Confirm New Password
              </label>
              <input
                id="confirm-new-password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-xs text-white outline-none focus:border-[#D8A63A]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl border border-[#D8A63A] bg-[#D8A63A] py-3.5 font-mono text-xs font-black text-black hover:bg-[#F4C95D] transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? "UPDATING..." : "UPDATE PASSWORD →"}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <Link href="/login" className="font-mono text-xs text-[#8C8C8C] hover:text-[#D8A63A] transition">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
