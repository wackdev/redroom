"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: "🏠" },
  { href: "/pyqs", label: "PYQs", icon: "🎯" },
  { href: "/tests", label: "Mocks", icon: "📝" },
  { href: "/current-affairs", label: "CA", icon: "📰" },
  { href: "/revision", label: "Revise", icon: "🧠" },
];

const HIDDEN_PREFIXES = ["/login", "/auth", "/admin"];

export default function MobileBottomNav() {
  const pathname = usePathname() || "/";

  if (pathname === "/" || HIDDEN_PREFIXES.some((p) => pathname.startsWith(p))) {
    return null;
  }

  return (
    <>
      {/* Spacer so page footer/actions are never hidden behind the fixed bottom bar */}
      <div className="h-16 md:hidden" aria-hidden="true" />
      <nav
        aria-label="Mobile quick navigation"
        className="mobile-bottom-nav fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#0a0a0a]/95 backdrop-blur-xl md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-mono transition ${
                  active
                    ? "text-[#F4C95D] font-black"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <span className="text-base leading-none" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
