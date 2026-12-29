"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex items-center justify-center bg-[#050505] text-[#F5F5F5] px-4 font-sans">
        <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0d0d0d] p-8 text-center">
          <h1 className="font-mono text-lg font-black uppercase tracking-wider text-white">
            Application Error
          </h1>
          <p className="mt-2 text-xs text-[#8C8C8C]">
            WHYNOTUPSC encountered a critical error. Please reload to continue.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 w-full rounded-2xl border border-[#D8A63A] bg-[#D8A63A] py-3 font-mono text-xs font-black text-black hover:bg-[#F4C95D] transition cursor-pointer"
          >
            Reload App
          </button>
        </div>
      </body>
    </html>
  );
}
