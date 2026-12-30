/**
 * Lightweight English / Hindi (हिन्दी) UI label scaffold (zero external i18n bundle cost).
 * Persists user preference in localStorage under `whynotupsc_locale`.
 */

export type AppLocale = "en" | "hi";

export const LOCALE_STORAGE_KEY = "whynotupsc_locale";
export const LOCALE_CHANGE_EVENT = "whynotupsc_locale_changed";

export interface UiDictionary {
  nav: {
    today: string;
    pyqs: string;
    mocks: string;
    ca: string;
    revision: string;
    more: string;
    syllabus: string;
    mains: string;
    csat: string;
    notes: string;
    knowledge: string;
    breakZone: string;
    signIn: string;
    exit: string;
    focus: string;
    sync: string;
  };
  pyq: {
    searchPlaceholder: string;
    allSubjects: string;
    allYears: string;
    bookmarksOnly: string;
    reviseBeforePrelims: string;
    exportNotebook: string;
    saveOffline: string;
    shortcutsHint: string;
  };
}

export const UI_DICTIONARIES: Record<AppLocale, UiDictionary> = {
  en: {
    nav: {
      today: "Today",
      pyqs: "PYQs",
      mocks: "Mocks",
      ca: "CA",
      revision: "Revision",
      more: "More",
      syllabus: "Syllabus",
      mains: "Mains",
      csat: "CSAT",
      notes: "Notes",
      knowledge: "Knowledge",
      breakZone: "Break Zone & Labs",
      signIn: "Sign In",
      exit: "Exit",
      focus: "FOCUS",
      sync: "SYNC",
    },
    pyq: {
      searchPlaceholder: "Search questions, articles, acts, years...",
      allSubjects: "All Subjects",
      allYears: "All Years",
      bookmarksOnly: "Bookmarks",
      reviseBeforePrelims: "Revise before Prelims",
      exportNotebook: "Print Error Notebook",
      saveOffline: "Save Offline",
      shortcutsHint: "Keys: A/B/C/D answer · N/P next/prev · M/Shift+B bookmark",
    },
  },
  hi: {
    nav: {
      today: "आज",
      pyqs: "PYQ",
      mocks: "मॉक",
      ca: "समसामयिकी",
      revision: "रिवीज़न",
      more: "और",
      syllabus: "पाठ्यक्रम",
      mains: "मेन्स",
      csat: "CSAT",
      notes: "नोट्स",
      knowledge: "ज्ञान कोष",
      breakZone: "ब्रेक ज़ोन और लैब",
      signIn: "लॉगिन",
      exit: "बाहर",
      focus: "फ़ोकस",
      sync: "सिंक",
    },
    pyq: {
      searchPlaceholder: "प्रश्न, अनुच्छेद, अधिनियम या वर्ष खोजें...",
      allSubjects: "सभी विषय",
      allYears: "सभी वर्ष",
      bookmarksOnly: "बुकमार्क",
      reviseBeforePrelims: "प्रीलिम्स से पहले दोहराएं",
      exportNotebook: "त्रुटि नोटबुक प्रिंट करें",
      saveOffline: "ऑफ़लाइन सहेजें",
      shortcutsHint: "कुंजी: A/B/C/D उत्तर · N/P अगला/पिछला · M/Shift+B बुकमार्क",
    },
  },
};

export function readStoredLocale(): AppLocale {
  if (typeof window === "undefined") return "en";
  try {
    return localStorage.getItem(LOCALE_STORAGE_KEY) === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}

export function setStoredLocale(locale: AppLocale): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    document.documentElement.lang = locale;
    window.dispatchEvent(new CustomEvent(LOCALE_CHANGE_EVENT, { detail: locale }));
  } catch {}
}

export function getUiDictionary(locale: AppLocale): UiDictionary {
  return UI_DICTIONARIES[locale] || UI_DICTIONARIES.en;
}
