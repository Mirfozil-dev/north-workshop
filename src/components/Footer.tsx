"use client";

import { SITE } from "@/content/site";
import { useI18n } from "@/components/LocaleProvider";
import { CONTAINER, cn, fillTemplate } from "@/lib/utils";
import { Wordmark } from "@/components/NorthMark";
import { ArrowUp, ArrowUpRight, TelegramIcon } from "@/components/icons";

const EXPLORE = [
  { href: "#services", key: "services" },
  { href: "#work", key: "work" },
  { href: "#process", key: "process" },
  { href: "#materials", key: "materials" },
  { href: "#contact", key: "contact" },
  { href: "#about", key: "about" },
] as const;

export function Footer() {
  const { dict } = useI18n();
  const copy = dict.footer;
  const year = new Date().getFullYear();

  return (
    <footer
      data-theme="dark"
      className="relative overflow-hidden bg-night text-paper"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 draft-grid-dark opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
      />
      <div className={cn(CONTAINER, "relative pt-16 pb-8 sm:pt-20")}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <a
              href="#top"
              aria-label={dict.a11y.backToTop}
              className="inline-flex text-paper transition-opacity hover:opacity-75"
            >
              <Wordmark subtitle={dict.brand.wordmarkSub} />
            </a>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-paper/55">
              {copy.blurb}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={SITE.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-paper px-4 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-cream"
              >
                <TelegramIcon className="h-4 w-4" />
                <bdi>{SITE.telegramHandle}</bdi>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
              </a>
              <a
                href="#top"
                className="group inline-flex h-11 items-center gap-2 rounded-full border border-paper/15 px-4 text-sm font-medium text-paper/75 transition-colors duration-300 hover:border-paper/35 hover:text-paper"
              >
                {dict.cta.backToTop}
                <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-paper/35 uppercase">
                {copy.explore}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {EXPLORE.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-paper/70 transition-colors duration-300 hover:text-paper"
                    >
                      {dict.nav[link.key]}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-paper/35 uppercase">
                {copy.services}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {dict.services.items.map((service) => (
                  <li key={service.index}>
                    <a
                      href="#services"
                      className="text-paper/70 transition-colors duration-300 hover:text-paper"
                    >
                      {service.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="font-mono text-[10px] tracking-[0.2em] text-paper/35 uppercase">
                {copy.workshop}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-paper/70">
                <li>{copy.location}</li>
                <li>{copy.delivery}</li>
                <li>
                  <a
                    href="#contact"
                    className="text-paper/70 underline decoration-paper/25 underline-offset-4 transition-colors duration-300 hover:text-paper"
                  >
                    {copy.startProject}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-paper/10 pt-6 font-mono text-[10px] tracking-[0.18em] text-paper/35 uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>{fillTemplate(copy.rights, { year })}</p>
          <p className="hidden text-balance md:block">{copy.motto}</p>
          <p>{copy.cityShort}</p>
        </div>

        <p
          aria-hidden="true"
          className="mt-8 -mb-2 overflow-hidden font-display text-[clamp(3rem,11.6vw,10.6rem)] leading-[0.78] tracking-[-0.03em] whitespace-nowrap text-paper/[0.055] select-none"
        >
          <bdi dir="ltr">
            North Workshop<span className="text-accent-mid/40">.</span>
          </bdi>
        </p>
      </div>
    </footer>
  );
}
