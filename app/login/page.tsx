"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { UserSessionManager, CadetProfile } from "@/lib/core/user-context";
import { sound } from "@/lib/audio/sound-engine";
import { createClient, isSupabaseConfigured } from "@/lib/db/supabase";

function sanitizeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/dashboard";
  }
  return raw;
}

const TARGET_YEARS = [2026, 2027, 2028, 2029, 2030];

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = sanitizeRedirectPath(searchParams.get("redirect"));
  const initialError = searchParams.get("error")
    ? "Sign-in could not be completed. Please try again."
    : "";

  const [authMode, setAuthMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [targetYear, setTargetYear] = useState(2027);
  const [optionalSubject, setOptionalSubject] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [successMsg, setSuccessMsg] = useState("");

  const switchMode = (nextMode: "signin" | "signup" | "forgot") => {
    sound.playHover();
    setAuthMode(nextMode);
    setError("");
    setSuccessMsg("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setSuccessMsg("");
    if (!isSupabaseConfigured()) {
      setError("Google sign-in is not configured on this server yet.");
      return;
    }
    setOauthLoading(true);
    try {
      const supabase = createClient();
      const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        redirectTarget
      )}`;
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callbackUrl },
      });
      if (oauthErr) {
        setError(oauthErr.message || "Google sign-in failed to start.");
        setOauthLoading(false);
      }
    } catch {
      setError("Unable to start Google sign-in right now.");
      setOauthLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const emailTrimmed = email.trim().toLowerCase();
    if (!emailTrimmed) {
      setError("Please enter your email address.");
      return;
    }

    if (authMode === "forgot") {
      setLoading(true);
      try {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: emailTrimmed }),
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.success) {
          setSuccessMsg(
            json.data?.message ||
              "If an account exists for that email, a password reset link has been sent."
          );
        } else {
          setError(json?.error?.message || "Unable to send reset email right now.");
        }
      } catch {
        setError("Unable to reach the server. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }

    const passTrimmed = password.trim();
    if (!passTrimmed) {
      setError("Please provide both email and password.");
      return;
    }

    if (authMode === "signup") {
      if (!fullName.trim()) {
        setError("Please provide your full name.");
        return;
      }
      if (passTrimmed.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }
      if (passTrimmed !== confirmPassword.trim()) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);
    sound.playHover();
    let redirecting = false;

    try {
      const endpoint = authMode === "signin" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        authMode === "signin"
          ? { email: emailTrimmed, password: passTrimmed }
          : {
              email: emailTrimmed,
              password: passTrimmed,
              fullName: fullName.trim(),
              targetYear,
              optionalSubject: optionalSubject.trim(),
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => ({}));

      if (res.ok && json.success && json.data?.user) {
        const cadet: CadetProfile = json.data.user;
        UserSessionManager.setActiveUser(cadet);
        sound.playVictory();
        redirecting = true;

        const isAdmin = cadet.role === "SUPER_ADMIN" || cadet.role === "ADMIN";
        const destination =
          isAdmin && redirectTarget === "/dashboard" ? "/admin" : redirectTarget;

        setSuccessMsg(
          isAdmin
            ? "Administrator verified. Entering Command Center..."
            : authMode === "signup"
            ? "Account created successfully. Redirecting to workspace..."
            : "Signed in successfully. Redirecting to workspace..."
        );

        router.push(destination);
        router.refresh();
        return;
      }

      setError(
        json?.error?.message || "Authentication failed. Please check your email and password."
      );
    } catch (err: unknown) {
      console.warn("[Login] Auth request failed:", err);
      setError("Unable to reach the authentication server. Please try again.");
    } finally {
      if (!redirecting) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#D8A63A]/40 bg-[#0d0d0d] p-6 sm:p-8 shadow-[0_0_60px_rgba(216,166,58,0.15)] relative">
      {/* Top Gold Ambient Glow */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-12 bg-[#D8A63A]/20 blur-2xl pointer-events-none rounded-full" />

      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <Link
          href="/"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#D8A63A]/40 bg-[#D8A63A]/10 font-mono text-sm font-black text-[#D8A63A] hover:bg-[#D8A63A]/20 transition"
          aria-label="Back to home"
        >
          ↑
        </Link>
        <h1 className="text-xl font-black font-mono tracking-widest text-white uppercase">
          WHYNOTUPSC
        </h1>
      </div>

      <p className="text-xs font-mono text-[#8C8C8C] mb-6">
        {authMode === "forgot"
          ? "Password Recovery // Reset Link Dispatch"
          : "Civil Services Preparation OS // Account Portal"}
      </p>

      {/* Tab Switcher: SIGN IN vs CREATE ACCOUNT */}
      {authMode !== "forgot" && (
        <div className="flex rounded-2xl border border-white/10 bg-white/5 p-1 mb-6 font-mono text-xs">
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className={`flex-1 rounded-xl py-2 font-bold transition cursor-pointer ${
              authMode === "signin"
                ? "bg-[#D8A63A] text-black shadow-[0_0_15px_rgba(216,166,58,0.3)]"
                : "text-[#8C8C8C] hover:text-white"
            }`}
          >
            SIGN IN
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`flex-1 rounded-xl py-2 font-bold transition cursor-pointer ${
              authMode === "signup"
                ? "bg-[#D8A63A] text-black shadow-[0_0_15px_rgba(216,166,58,0.3)]"
                : "text-[#8C8C8C] hover:text-white"
            }`}
          >
            CREATE ACCOUNT
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-2xl bg-red-500/10 border border-red-500/30 p-3 font-mono text-xs text-red-300 animate-fadeIn flex items-start gap-2"
        >
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3 font-mono text-xs text-emerald-300 animate-fadeIn flex items-start gap-2">
          <span>✓</span>
          <span>{successMsg}</span>
        </div>
      )}

      {/* Google OAuth Button (Sign In / Sign Up) */}
      {authMode !== "forgot" && (
        <>
          <button
            type="button"
            disabled={oauthLoading || loading}
            onClick={() => void handleGoogleSignIn()}
            className="w-full flex items-center justify-center gap-2.5 rounded-2xl border border-white/15 bg-white/5 py-3 font-mono text-xs font-bold text-white hover:bg-white/10 hover:border-white/25 transition disabled:opacity-50 cursor-pointer"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            <span>{oauthLoading ? "Redirecting to Google..." : "Continue with Google"}</span>
          </button>

          <div className="my-4 flex items-center gap-3 font-mono text-[10px] text-white/30">
            <span className="h-px flex-1 bg-white/10" />
            <span>OR USE EMAIL</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>
        </>
      )}

      <form onSubmit={handleAuthSubmit} className="space-y-4 font-mono text-xs">
        {authMode === "signup" && (
          <div>
            <label htmlFor="full-name" className="text-[10px] text-[#8C8C8C] uppercase">
              Full Name
            </label>
            <input
              id="full-name"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="mt-1 w-full rounded-xl bg-black/60 border border-white/10 px-4 py-2.5 text-xs text-white outline-none focus:border-[#D8A63A] transition"
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="text-[10px] text-[#8C8C8C] uppercase">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 w-full rounded-xl bg-black/60 border border-white/10 px-4 py-2.5 text-xs text-white outline-none focus:border-[#D8A63A] transition"
          />
        </div>

        {authMode === "signup" && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="target-year" className="text-[10px] text-[#8C8C8C] uppercase">
                Target Exam Year
              </label>
              <select
                id="target-year"
                value={targetYear}
                onChange={(e) => setTargetYear(Number(e.target.value))}
                className="mt-1 w-full rounded-xl bg-black/60 border border-white/10 px-3 py-2 text-xs text-[#F4C95D] font-bold outline-none focus:border-[#D8A63A]"
              >
                {TARGET_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    CSE {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="optional-subject" className="text-[10px] text-[#8C8C8C] uppercase">
                Optional Subject
              </label>
              <input
                id="optional-subject"
                type="text"
                placeholder="Optional (leave blank if undecided)"
                value={optionalSubject}
                onChange={(e) => setOptionalSubject(e.target.value)}
                className="mt-1 w-full rounded-xl bg-black/60 border border-white/10 px-3 py-2 text-xs text-white outline-none focus:border-[#D8A63A]"
              />
            </div>
          </div>
        )}

        {authMode !== "forgot" && (
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-[10px] text-[#8C8C8C] uppercase">
                Password
              </label>
              <div className="flex items-center gap-3">
                {authMode === "signin" && (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-[10px] text-[#8C8C8C] hover:text-[#F4C95D] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] text-[#F4C95D] hover:underline cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={authMode === "signin" ? "current-password" : "new-password"}
              minLength={authMode === "signup" ? 6 : undefined}
              placeholder={authMode === "signup" ? "Minimum 6 characters" : "Enter your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 w-full rounded-xl bg-black/60 border border-white/10 px-4 py-2.5 text-xs text-white outline-none focus:border-[#D8A63A] transition"
            />
          </div>
        )}

        {authMode === "signup" && (
          <div>
            <label htmlFor="confirm-password" className="text-[10px] text-[#8C8C8C] uppercase">
              Confirm Password
            </label>
            <input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={6}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="mt-1 w-full rounded-xl bg-black/60 border border-white/10 px-4 py-2.5 text-xs text-white outline-none focus:border-[#D8A63A] transition"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading || oauthLoading}
          className="mt-2 w-full rounded-2xl border border-[#D8A63A] bg-[#D8A63A] py-3.5 font-mono text-xs font-black text-black hover:bg-[#F4C95D] transition shadow-[0_0_20px_rgba(216,166,58,0.3)] disabled:opacity-50 cursor-pointer"
        >
          {loading
            ? authMode === "forgot"
              ? "SENDING RESET LINK..."
              : "VERIFYING..."
            : authMode === "forgot"
            ? "SEND PASSWORD RESET LINK →"
            : authMode === "signin"
            ? "SIGN IN TO WORKSPACE →"
            : "CREATE ACCOUNT & ENTER →"}
        </button>
      </form>

      <div className="mt-6 border-t border-white/10 pt-4 flex items-center justify-between text-xs font-mono">
        {authMode === "forgot" ? (
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className="text-[#F4C95D] hover:underline cursor-pointer"
          >
            ← Back to Sign In
          </button>
        ) : (
          <Link href="/" className="text-[#8C8C8C] hover:text-[#D8A63A] transition">
            ← Back to Home
          </Link>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#050505] text-[#F5F5F5] px-4 py-8 font-sans selection:bg-[#D8A63A]/30">
      <Suspense
        fallback={
          <div className="font-mono text-xs text-[#8C8C8C] flex items-center gap-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#D8A63A] border-t-transparent" />
            LOADING SECURE PORTAL...
          </div>
        }
      >
        <LoginFormContent />
      </Suspense>
    </main>
  );
}