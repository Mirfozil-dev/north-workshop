import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { Materials } from "@/components/Materials";
import { Process } from "@/components/Process";
import { Services } from "@/components/Services";
import { Work } from "@/components/Work";
import { getDictionary } from "@/content/dictionaries";
import { isLocale, LOCALE_META } from "@/content/locales";
import { getProjects } from "@/content/projects";
import { SITE } from "@/content/site";
import { getSiteUrl } from "@/lib/site-url";

type LocaleParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  // Metadata itself is produced in the layout; this keeps the page signature
  // explicit for Next's type checker.
  await params;
  return {};
}

function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export default async function HomePage({ params }: LocaleParams) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  const locale = raw;
  const dict = getDictionary(locale);
  const projects = getProjects(locale);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/${locale}`;
  const language = LOCALE_META[locale].hreflang;
  const businessId = `${siteUrl}/#workshop`;
  const websiteId = `${siteUrl}/#website`;

  const businessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": businessId,
    name: SITE.name,
    alternateName: "North Workshop Cairo",
    description: dict.meta.businessDescription,
    url: pageUrl,
    image: `${siteUrl}/og.jpg`,
    logo: `${siteUrl}/images/logo-mark.png`,
    slogan: dict.meta.slogan,
    inLanguage: language,
    address: {
      "@type": "PostalAddress",
      addressLocality: dict.brand.city,
      addressCountry: SITE.countryCode,
    },
    areaServed: [{ "@type": "City", name: dict.brand.city }],
    sameAs: [SITE.telegramUrl],
    knowsAbout: dict.meta.knowsAbout,
    makesOffer: dict.services.items.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.title,
        description: service.description,
      },
    })),
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    name: SITE.name,
    url: pageUrl,
    inLanguage: language,
    publisher: { "@id": businessId },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}/#faq`,
    inLanguage: language,
    mainEntity: dict.faq.items.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  return (
    <>
      <JsonLd data={businessJsonLd} />
      <JsonLd data={websiteJsonLd} />
      <JsonLd data={faqJsonLd} />

      <Header />

      <main id="main">
        <Hero />
        <Marquee />
        <About />
        <Services />
        <Work projects={projects} />
        <Process />
        <Materials />
        <Faq />
        <Contact />
      </main>

      <Footer />
    </>
  );
}
