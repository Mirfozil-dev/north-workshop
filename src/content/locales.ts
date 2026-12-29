export const LOCALES = ["en", "ru", "uz", "ar"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export type LocaleMeta = {
  /** Short code shown in the language switcher */
  short: string;
  /** Native language name */
  label: string;
  /** BCP-47 language tag used for <html lang> and hreflang */
  hreflang: string;
  /** Open Graph locale */
  ogLocale: string;
  dir: "ltr" | "rtl";
};

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    short: "EN",
    label: "English",
    hreflang: "en",
    ogLocale: "en_US",
    dir: "ltr",
  },
  ru: {
    short: "RU",
    label: "Русский",
    hreflang: "ru",
    ogLocale: "ru_RU",
    dir: "ltr",
  },
  uz: {
    short: "UZ",
    label: "O‘zbekcha",
    hreflang: "uz",
    ogLocale: "uz_UZ",
    dir: "ltr",
  },
  ar: {
    short: "AR",
    label: "العربية",
    hreflang: "ar",
    ogLocale: "ar_EG",
    dir: "rtl",
  },
};

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" && (LOCALES as readonly string[]).includes(value)
  );
}

export function localeDir(locale: Locale): "ltr" | "rtl" {
  return LOCALE_META[locale].dir;
}
