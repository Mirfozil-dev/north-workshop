import type { MetadataRoute } from "next";
import { LOCALES } from "@/content/locales";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const languages = Object.fromEntries(
    LOCALES.map((locale) => [locale, `${base}/${locale}`]),
  );

  return LOCALES.map((locale) => ({
    url: `${base}/${locale}`,
    changeFrequency: "monthly",
    priority: locale === "en" ? 1 : 0.9,
    alternates: {
      languages: {
        ...languages,
        "x-default": `${base}/en`,
      },
    },
  }));
}
