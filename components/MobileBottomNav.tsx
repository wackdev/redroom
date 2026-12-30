"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppLocale } from "@/components/LocaleToggle";
import { getUiDictionary } from "@/lib/i18n/locale";

const HIDDEN_PREFIXES = ["/login", "/auth", "/admin"];

export default function MobileBottomNav() {
  const pathname = usePathname() || "/";
  const locale = useAppLocale();
  const t = getUiDictionary(locale).nav;
  const [moreOpen, setMoreOpen] = useState(false);

  if (pathname === "/" || HIDDEN_PREFIXES.some((p) => pathname.startsWith(p))) {
    return null;
  }

  const primaryItems = [
    { href: "/dashboard", label: t.today, icon: "🏠" },
    { href: "/pyqs", label: t.pyqs, icon: "🎯" },
    { href: "/current-affairs", label: t.ca, icon: "📰" },
    { href: "/revision", label: t.revision, icon: "🧠" },
  ];

  const moreLinks = [
    { href: "/tests", label: t.mocks, icon: "📝" },
    { href: "/syllabus", label: t.syllabus, icon: "📚" },
    { href: "/reference", label: "Refs", icon: "📘" },
    { href: "/mains-pyqs", label: t.mains, icon: "🏛️" },
    { href: "/csat", label: t.csat, icon: "📐" },
    { href: "/ethics", label: "Ethics", icon: "⚖️" },
    { href: "/essay", label: "Essay", icon: "🖋️" },
    { href: "/notes", label: t.notes, icon: "✍️" },
    { href: "/knowledge", label: t.knowledge, icon: "💡" },
    { href: "/study-plan", label: "Plan", icon: "📅" },
    { href: "/optional", label: "Optional", icon: "📖" },
    { href: "/chill-zone", label: "Break Zone", icon: "🎮" },
  ];

  return (
    <>
      {/* Spacer so page footer/actions are never hidden behind the fixed bottom bar */}
      <div className="h-16 md:hidden" aria-hidden="true" />

      {/* Slide-up More Sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm md:hidden"
          onClick={() => setMoreOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="More UPSC modules"
        >
          <div
            className="absolute bottom-0 left-0 right-0 rounded-t-3xl border-t border-white/15 bg-[#0d0d0d] p-5 pb-8"
            onClick={(e) => e.stopPropagation()}
            style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-xs font-black uppercase tracking-wider text-[#F4C95D]">
                All Study Modules
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="rounded-lg border border-white/10 px-2.5 py-1 font-mono text-xs text-[#E4E4E7]"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {moreLinks.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-2xl border p-3 font-mono text-[11px] transition ${
                      active
                        ? "border-[#D8A63A] bg-[#D8A63A]/15 text-[#F4C95D] font-bold"
                        : "border-white/10 bg-white/[0.03] text-[#E4E4E7]"
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="truncate max-w-full">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile quick navigation"
        className="mobile-bottom-nav fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#0a0a0a]/95 backdrop-blur-xl md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="grid grid-cols-5">
          {primaryItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-mono transition ${
                  active ? "text-[#F4C95D] font-black" : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                <span className="text-base leading-none" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-mono transition ${
              moreOpen ? "text-[#F4C95D] font-black" : "text-[#A1A1AA] hover:text-white"
            }`}
          >
            <span className="text-base leading-none" aria-hidden="true">
              ☰
            </span>
            <span>{t.more}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
