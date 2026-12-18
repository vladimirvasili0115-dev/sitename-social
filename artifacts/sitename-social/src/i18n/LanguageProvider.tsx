"use client";
import { createContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Locale } from "@/types";
import { defaultLocale } from "./config";
import az from "./locales/az";
import tr from "./locales/tr";
import ru from "./locales/ru";
import en from "./locales/en";
import ka from "./locales/ka";

const dictionaries = { az, tr, ru, en, ka };
export type TranslationKey = keyof typeof az;
type LanguageContextValue = { locale: Locale; setLocale: (locale: Locale) => void; t: (key: TranslationKey) => string };
export const LanguageContext = createContext<LanguageContextValue | null>(null);

// The language a person picked in the menu or settings is marked in its own key (no "sitename-" prefix, so sign-out does not wipe it).
// Until then the saved "sitename-locale" was only the automatic default: a device in Georgia (time zone Asia/Tbilisi, Batumi too)
// or with a Georgian browser language opens in Georgian.
const CHOSEN_KEY = "rt-locale-chosen";
const inGeorgia = () => {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    return zone === "Asia/Tbilisi" || langs.some((lang) => /^ka\b/i.test(lang ?? ""));
  } catch { return false; }
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);
  useEffect(() => {
    const saved = window.localStorage.getItem("sitename-locale");
    const chosen = window.localStorage.getItem(CHOSEN_KEY) === "1";
    if (!chosen && inGeorgia()) setLocaleState("ka");
    else if (saved && saved in dictionaries) setLocaleState(saved as Locale);
  }, []);
  const setLocale = (next: Locale) => { window.localStorage.setItem(CHOSEN_KEY, "1"); setLocaleState(next); };
  useEffect(() => {
    window.localStorage.setItem("sitename-locale", locale);
    document.documentElement.lang = locale;
  }, [locale]);
  const value = useMemo(() => ({
    locale,
    setLocale,
    t: (key: TranslationKey) => dictionaries[locale][key],
  }), [locale]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
