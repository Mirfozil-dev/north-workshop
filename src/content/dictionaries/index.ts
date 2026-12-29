import type { Locale } from "@/content/locales";
import { en, type Dictionary } from "./en";
import { ru } from "./ru";
import { uz } from "./uz";
import { ar } from "./ar";

export type { Dictionary };

const DICTIONARIES: Record<Locale, Dictionary> = { en, ru, uz, ar };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
