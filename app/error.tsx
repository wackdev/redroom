"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[WHYNOTUPSC] Route error boundary caught:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#050505] text-[#F5F5F5] px-4 py-12 font-sans">
      <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0d0d0d] p-8 text-center shadow-[0_0_50px_rgba(239,68,68,0.12)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 font-mono text-xl text-red-400">
          !
        </div>
        <h1 className="font-mono text-lg font-black uppercase tracking-wider text-white">
          Something Went Wrong
        </h1>
        <p className="mt-2 text-xs text-[#8C8C8C] leading-relaxed">
          An unexpected error occurred while loading this page. You can retry or return to your workspace.
        </p>
        {error?.digest && (
          <p className="mt-3 font-mono text-[10px] text-white/30">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 rounded-2xl border border-[#D8A63A] bg-[#D8A63A] py-3 font-mono text-xs font-black text-black hover:bg-[#F4C95D] transition cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="flex-1 rounded-2xl border border-white/10 bg-white/5 py-3 font-mono text-xs font-bold text-[#F5F5F5] hover:border-[#D8A63A]/40 transition"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
