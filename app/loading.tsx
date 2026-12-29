export default function Loading() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#050505] text-[#8C8C8C] font-mono text-xs gap-3">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#D8A63A] border-t-transparent shadow-[0_0_15px_rgba(216,166,58,0.3)]" />
      <span className="tracking-widest text-[#F4C95D] uppercase">Loading WHYNOTUPSC...</span>
    </main>
  );
}
