"use client";

import { createContext, useContext, type ReactNode } from "react";
import { localeDir, type Locale } from "@/content/locales";
import type { Dictionary } from "@/content/dictionaries";

type I18nValue = {
  locale: Locale;
  dict: Dictionary;
  dir: "ltr" | "rtl";
};

const I18nContext = createContext<I18nValue | null>(null);

export function LocaleProvider({
  locale,
  dict,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  children: ReactNode;
}) {
  return (
    <I18nContext.Provider value={{ locale, dict, dir: localeDir(locale) }}>
      {children}
    </I18nContext.Provider>
  );
}

/** Current locale, its dictionary and text direction for client components. */
export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error("useI18n must be used inside <LocaleProvider>.");
  }
  return value;
}
