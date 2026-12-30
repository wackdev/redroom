"use client";

import { useEffect, useState } from "react";
import {
  AppLocale,
  LOCALE_CHANGE_EVENT,
  readStoredLocale,
  setStoredLocale,
} from "@/lib/i18n/locale";

export function useAppLocale(): AppLocale {
  const [locale, setLocale] = useState<AppLocale>("en");

  useEffect(() => {
    setLocale(readStoredLocale());
    const handler = (e: Event) => {
      const next = (e as CustomEvent<AppLocale>).detail;
      if (next === "en" || next === "hi") setLocale(next);
    };
    window.addEventListener(LOCALE_CHANGE_EVENT, handler);
    return () => window.removeEventListener(LOCALE_CHANGE_EVENT, handler);
  }, []);

  return locale;
}

export default function LocaleToggle() {
  const locale = useAppLocale();

  const toggle = () => {
    const next: AppLocale = locale === "en" ? "hi" : "en";
    setStoredLocale(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={locale === "en" ? "Switch interface language to Hindi" : "Switch interface language to English"}
      title={locale === "en" ? "हिन्दी में देखें (Beta UI labels)" : "Switch back to English"}
      className="flex min-h-[38px] items-center justify-center rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#E4E4E7] hover:border-[#D8A63A]/50 hover:text-[#F4C95D] transition cursor-pointer"
    >
      {locale === "en" ? "हिं" : "EN"}
    </button>
  );
}
