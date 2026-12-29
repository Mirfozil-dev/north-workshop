import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import {
  Cormorant_Garamond,
  IBM_Plex_Sans_Arabic,
  Instrument_Serif,
  JetBrains_Mono,
  Manrope,
  Noto_Naskh_Arabic,
} from "next/font/google";
import "../globals.css";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_META,
  isLocale,
  localeDir,
} from "@/content/locales";
import { getDictionary } from "@/content/dictionaries";
import { SITE } from "@/content/site";
import { getSiteUrl } from "@/lib/site-url";
import { LocaleProvider } from "@/components/LocaleProvider";
import { CustomCursor } from "@/components/CustomCursor";
import { Preloader } from "@/components/Preloader";
import { SmoothScroll } from "@/components/SmoothScroll";

/* Latin display face — English and Uzbek. */
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

/* Cyrillic display face with a matching italic — Russian. */
const cormorant = Cormorant_Garamond({
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  variable: "--font-jetbrains",
  display: "swap",
});

/* Arabic display (naskh) and text/UI faces. */
const arabicSerif = Noto_Naskh_Arabic({
  subsets: ["arabic", "latin"],
  weight: "variable",
  variable: "--font-arabic-serif",
  display: "swap",
  preload: false,
});

const arabicSans = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic-sans",
  display: "swap",
  preload: false,
});

const FONT_VARIABLES = [
  instrument.variable,
  cormorant.variable,
  manrope.variable,
  jetbrains.variable,
  arabicSerif.variable,
  arabicSans.variable,
].join(" ");

type LocaleParams = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const meta = LOCALE_META[locale];
  const siteUrl = getSiteUrl();

  const languages = Object.fromEntries(
    LOCALES.map((code) => [code, `/${code}`]),
  ) as Record<string, string>;

  return {
    metadataBase: new URL(siteUrl),
    title: dict.meta.title,
    description: dict.meta.description,
    applicationName: SITE.name,
    authors: [{ name: SITE.name }],
    creator: SITE.name,
    publisher: SITE.name,
    category: "business",
    keywords: dict.meta.keywords,
    alternates: {
      canonical: `/${locale}`,
      languages: { ...languages, "x-default": `/${DEFAULT_LOCALE}` },
    },
    openGraph: {
      type: "website",
      locale: meta.ogLocale,
      alternateLocale: LOCALES.filter((code) => code !== locale).map(
        (code) => LOCALE_META[code].ogLocale,
      ),
      url: `/${locale}`,
      siteName: SITE.name,
      title: dict.meta.ogTitle,
      description: dict.meta.description,
      images: [
        {
          url: "/og.jpg",
          width: 1200,
          height: 630,
          alt: dict.meta.ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.ogTitle,
      description: dict.meta.description,
      images: [{ url: "/og.jpg", alt: dict.meta.ogImageAlt }],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    formatDetection: {
      telephone: false,
      email: false,
      address: false,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f1f1ec",
  colorScheme: "light",
};

export default async function LocaleLayout({
  children,
  params,
}: LocaleParams & { children: ReactNode }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  const locale = raw;
  const dict = getDictionary(locale);

  return (
    <html lang={locale} dir={localeDir(locale)} className={FONT_VARIABLES}>
      <body className="bg-paper text-ink antialiased">
        <LocaleProvider locale={locale} dict={dict}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[400] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-cream"
          >
            {dict.a11y.skipToContent}
          </a>

          <SmoothScroll />
          <Preloader />
          <CustomCursor />

          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
