"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "motion/react";
import { SITE } from "@/content/site";
import { LOCALES, LOCALE_META } from "@/content/locales";
import { useI18n } from "@/components/LocaleProvider";
import { lockScroll } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { Wordmark } from "@/components/NorthMark";
import {
  ArrowUpRight,
  ChevronDownIcon,
  GlobeIcon,
  TelegramIcon,
} from "@/components/icons";

const NAV_ITEMS = [
  { id: "services", href: "#services" },
  { id: "work", href: "#work" },
  { id: "process", href: "#process" },
  { id: "materials", href: "#materials" },
  { id: "contact", href: "#contact" },
] as const;

const LOCALE_COOKIE = "NEXT_LOCALE";

function rememberLocale(locale: string) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

export function Header() {
  const { locale, dict } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  const navItems = NAV_ITEMS.map((item) => ({
    ...item,
    label: dict.nav[item.id],
  }));

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.4,
  });

  /* Solid paper bar once the page starts moving. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Highlight the nav item for the section crossing the middle of the viewport. */
  useEffect(() => {
    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  /* Lock scroll + close on Escape while the mobile menu is open. */
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  /* Close the language menu on outside click or Escape. */
  useEffect(() => {
    if (!langOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (
        langRef.current &&
        !langRef.current.contains(event.target as Node)
      ) {
        setLangOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLangOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  const switchLocale = (
    event: MouseEvent<HTMLAnchorElement>,
    next: string,
  ) => {
    // Let modified clicks open a new tab as usual.
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      rememberLocale(next);
      return;
    }
    event.preventDefault();
    rememberLocale(next);
    setLangOpen(false);
    setOpen(false);
    const hash = window.location.hash;
    // A full navigation is intentional: the root layout changes `lang` and
    // `dir`, so the document has to be re-rendered from scratch.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/${next}${hash}`);
  };

  const solid = scrolled || open;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[90] transition-[background-color,border-color,backdrop-filter] duration-500",
          solid
            ? "border-b border-ink/10 bg-paper/85 backdrop-blur-xl supports-[backdrop-filter]:bg-paper/75"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between gap-2 px-4 sm:gap-3 sm:px-8 lg:h-[80px] lg:px-12">
          <a
            href="#top"
            aria-label={dict.a11y.backToTop}
            className="relative z-10 shrink-0 text-ink transition-opacity hover:opacity-70"
            onClick={() => setOpen(false)}
          >
            <Wordmark
              subtitle={dict.brand.wordmarkSub}
              hideSubtitleOnMobile
            />
          </a>

          <nav
            aria-label={dict.a11y.primaryNav}
            className="hidden items-center gap-0.5 rounded-full border border-ink/10 bg-cream/70 p-1.5 shadow-[0_8px_30px_-18px_rgba(24,27,29,0.5)] backdrop-blur-md lg:flex xl:absolute xl:left-1/2 xl:-translate-x-1/2"
          >
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "rounded-full px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all duration-300 xl:px-4",
                    isActive
                      ? "bg-ink text-cream shadow-[0_6px_18px_-8px_rgba(24,27,29,0.7)]"
                      : "text-ink-soft hover:bg-ink/[0.06] hover:text-ink",
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Language picker */}
            <div ref={langRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={langOpen}
                aria-controls="language-menu"
                aria-label={dict.a11y.chooseLanguage}
                onClick={() => setLangOpen((value) => !value)}
                className="flex h-11 items-center gap-1.5 rounded-full border border-ink/15 bg-cream/70 px-2.5 text-ink backdrop-blur-md transition-colors hover:bg-cream sm:gap-2 sm:px-3.5"
              >
                <GlobeIcon className="hidden h-[17px] w-[17px] min-[360px]:block" />
                <span className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                  {LOCALE_META[locale].short}
                </span>
                <ChevronDownIcon
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-300",
                    langOpen && "rotate-180",
                  )}
                />
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    id="language-menu"
                    role="menu"
                    aria-label={dict.a11y.chooseLanguage}
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute end-0 top-[calc(100%+0.6rem)] z-50 w-56 overflow-hidden rounded-2xl border border-ink/10 bg-cream/95 p-1.5 shadow-[0_24px_60px_-24px_rgba(24,27,29,0.5)] backdrop-blur-xl"
                  >
                    {LOCALES.map((code) => {
                      const meta = LOCALE_META[code];
                      const isCurrent = code === locale;
                      return (
                        <a
                          key={code}
                          role="menuitemradio"
                          aria-checked={isCurrent}
                          href={`/${code}`}
                          hrefLang={code}
                          lang={code}
                          onClick={(event) => switchLocale(event, code)}
                          className={cn(
                            "flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors duration-200",
                            isCurrent
                              ? "bg-ink text-cream"
                              : "text-ink-soft hover:bg-ink/[0.06] hover:text-ink",
                          )}
                        >
                          <span className="font-medium">{meta.label}</span>
                          <span
                            className={cn(
                              "font-mono text-[9px] tracking-[0.14em] uppercase",
                              isCurrent ? "text-cream/55" : "text-muted",
                            )}
                          >
                            {meta.short}
                          </span>
                        </a>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <a
              href="#contact"
              className="group hidden h-11 items-center gap-3 rounded-full bg-ink pe-2 ps-5 text-[13px] font-semibold whitespace-nowrap text-cream transition-colors duration-300 hover:bg-forest sm:inline-flex"
            >
              {dict.cta.startProject}
              <span className="icon-turn flex h-7 w-7 items-center justify-center rounded-full bg-cream/10">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>

            <button
              type="button"
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-cream/70 text-ink backdrop-blur-md transition-colors hover:bg-cream lg:hidden"
              aria-label={open ? dict.a11y.closeMenu : dict.a11y.openMenu}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="relative block h-3 w-5" aria-hidden="true">
                <span
                  className={cn(
                    "absolute left-0 top-1/2 -translate-y-1/2 h-[1.5px] w-5 rounded-full bg-current transition-all duration-300 origin-center",
                    open && "rotate-45",
                    !open && "top-0 -translate-y-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 top-1/2 -translate-y-1/2 h-[1.5px] w-5 rounded-full bg-current transition-all duration-300 origin-center",
                    open && "opacity-0 scale-0",
                    !open && "top-1/2 -translate-y-1/2",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 top-1/2 -translate-y-1/2 h-[1.5px] w-5 rounded-full bg-current transition-all duration-300 origin-center",
                    open && "-rotate-45",
                    !open && "top-full -translate-y-full",
                  )}
                />
              </span>
            </button>
          </div>
        </div>

        {/* reading progress hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progress }}
          className={cn(
            "absolute inset-x-0 bottom-0 h-px origin-left bg-accent transition-opacity duration-500 rtl:origin-right",
            scrolled ? "opacity-100" : "opacity-0",
          )}
        />
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[80] flex flex-col bg-paper lg:hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 draft-grid opacity-70"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -end-24 top-10 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(46,85,176,0.16),transparent_65%)]"
            />

            <div className="relative flex flex-1 flex-col overflow-y-auto px-5 pt-24 pb-8 sm:px-8">
              <p className="font-mono text-[10px] tracking-[0.24em] text-muted uppercase">
                {dict.a11y.menu}
              </p>

              <nav
                aria-label={dict.a11y.mobileNav}
                className="mt-4 flex flex-col border-t border-ink/10"
              >
                {navItems.map((item, i) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, y: 26 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.08 + i * 0.055,
                      duration: 0.6,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group flex items-baseline justify-between gap-4 border-b border-ink/10 py-4"
                  >
                    <span className="font-display text-[clamp(2rem,9vw,2.45rem)] leading-none tracking-[-0.01em] text-ink">
                      {item.label}
                    </span>
                    <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                      0{i + 1}
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
                    </span>
                  </motion.a>
                ))}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="mt-auto space-y-4 pt-10"
              >
                <div
                  role="group"
                  aria-label={dict.a11y.chooseLanguage}
                  className="flex flex-wrap gap-2"
                >
                  {LOCALES.map((code) => {
                    const meta = LOCALE_META[code];
                    const isCurrent = code === locale;
                    return (
                      <a
                        key={code}
                        href={`/${code}`}
                        hrefLang={code}
                        lang={code}
                        onClick={(event) => switchLocale(event, code)}
                        className={cn(
                          "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
                          isCurrent
                            ? "border-ink bg-ink text-cream"
                            : "border-ink/15 text-ink-soft hover:border-ink/35 hover:bg-cream",
                        )}
                      >
                        {meta.label}
                        <span
                          className={cn(
                            "font-mono text-[9px] tracking-[0.12em] uppercase",
                            isCurrent ? "text-cream/55" : "text-muted/70",
                          )}
                        >
                          {meta.short}
                        </span>
                      </a>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href="#contact"
                    onClick={() => setOpen(false)}
                    className="group inline-flex h-12 flex-1 items-center justify-between gap-4 rounded-full bg-ink pe-2 ps-5 text-sm font-semibold text-cream"
                  >
                    {dict.cta.startProject}
                    <span className="icon-turn flex h-8 w-8 items-center justify-center rounded-full bg-cream/10">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </a>
                  <a
                    href={SITE.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={dict.a11y.telegramMessage.replace(
                      "{handle}",
                      SITE.telegramHandle,
                    )}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:bg-cream"
                  >
                    <TelegramIcon className="h-5 w-5" />
                  </a>
                </div>
                <p className="text-center font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                  <bdi dir="ltr">{SITE.telegramHandle}</bdi> ·{" "}
                  {dict.brand.cityCountry}
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
