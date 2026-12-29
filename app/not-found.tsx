import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#050505] text-[#F5F5F5] px-4 py-12 font-sans">
      <div className="w-full max-w-md rounded-3xl border border-[#D8A63A]/30 bg-[#0d0d0d] p-8 text-center shadow-[0_0_50px_rgba(216,166,58,0.12)]">
        <p className="font-mono text-xs font-black tracking-[0.25em] text-[#F4C95D] uppercase">
          404 // Route Not Found
        </p>
        <h1 className="mt-3 text-2xl font-black text-white">
          Page Not Found
        </h1>
        <p className="mt-2 text-xs text-[#8C8C8C] leading-relaxed">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Link
            href="/pyqs"
            className="rounded-2xl border border-[#D8A63A] bg-[#D8A63A] py-3 font-mono text-xs font-black text-black hover:bg-[#F4C95D] transition"
          >
            Browse Prelims PYQs →
          </Link>
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/dashboard"
              className="rounded-2xl border border-white/10 bg-white/5 py-2.5 font-mono text-xs text-[#F5F5F5] hover:border-[#D8A63A]/40 transition"
            >
              Dashboard
            </Link>
            <Link
              href="/"
              className="rounded-2xl border border-white/10 bg-white/5 py-2.5 font-mono text-xs text-[#F5F5F5] hover:border-[#D8A63A]/40 transition"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
