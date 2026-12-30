"use client";

import { useEffect, useState } from "react";

const THEME_KEY = "whynotupsc_reading_theme";
type ReadingTheme = "dark" | "paper";

export default function ReadingThemeToggle() {
  const [theme, setTheme] = useState<ReadingTheme>("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      const initial: ReadingTheme = saved === "paper" ? "paper" : "dark";
      setTheme(initial);
      document.documentElement.dataset.theme = initial;
    } catch {}
  }, []);

  const toggleTheme = () => {
    const next: ReadingTheme = theme === "dark" ? "paper" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={theme === "paper" ? "Switch to Dark Mode" : "Switch to Paper Reading Mode"}
      aria-label={theme === "paper" ? "Switch to Dark Mode" : "Switch to Paper Reading Mode"}
      className="flex min-h-[38px] items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2 sm:px-2.5 py-1.5 text-white/70 hover:border-[#D8A63A]/40 hover:text-white transition cursor-pointer"
    >
      <span>{theme === "paper" ? "🌙" : "📖"}</span>
      <span className="hidden xl:inline text-[11px]">
        {theme === "paper" ? "DARK" : "PAPER"}
      </span>
    </button>
  );
}
