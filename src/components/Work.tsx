"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import {
  CATEGORY_ORDER,
  type Project,
  type ProjectCategory,
} from "@/content/projects";
import { CATEGORY_TO_INQUIRY } from "@/content/form-options";
import { SITE } from "@/content/site";
import { useI18n } from "@/components/LocaleProvider";
import { inquireAbout } from "@/lib/bus";
import { lockScroll, scrollToHash } from "@/lib/scroll";
import { CONTAINER, cn, fillTemplate } from "@/lib/utils";
import { Reveal } from "@/components/Reveal";
import { SectionTag } from "@/components/ui/SectionTag";
import {
  ArrowUpRight,
  CloseIcon,
  TelegramIcon,
} from "@/components/icons";

type Filter = "all" | ProjectCategory;

/* ------------------------------------------------------------------ */
/* Case-study modal                                                    */
/* ------------------------------------------------------------------ */

function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const { dict } = useI18n();
  const copy = dict.work;
  const images = useMemo(
    () => [project.image, ...(project.gallery ?? [])],
    [project],
  );
  const [imageIndex, setImageIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    lockScroll(true);
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !dialogRef.current) return;
    const nodes = dialogRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleInquire = () => {
    inquireAbout({
      title: project.title,
      category: CATEGORY_TO_INQUIRY[project.category],
    });
    // Release the page right away: the exit animation below would otherwise
    // keep the scroll locked and swallow the glide to the contact form.
    lockScroll(false);
    onClose();
    window.setTimeout(() => scrollToHash("#contact"), 160);
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[160] flex items-center justify-center p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0.01 : 0.25 }}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-ink/65 backdrop-blur-md"
      />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        data-lenis-prevent
        onKeyDown={trapFocus}
        initial={reduce ? false : { opacity: 0, y: 36, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
        transition={{
          duration: reduce ? 0.01 : 0.5,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="nice-scroll relative z-10 max-h-[92dvh] w-full max-w-[1080px] overflow-y-auto overscroll-contain rounded-[28px] bg-cream text-ink shadow-[0_50px_120px_-30px_rgba(0,0,0,0.65)]"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={copy.modal.close}
          className="absolute top-4 end-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-cream/95 text-ink shadow-[0_10px_30px_-12px_rgba(24,27,29,0.6)] backdrop-blur-md transition-colors duration-300 hover:bg-ink hover:text-cream sm:top-5 sm:end-5"
        >
          <CloseIcon className="h-5 w-5" />
        </button>

        <div className="grid lg:grid-cols-[1.02fr_0.98fr]">
          {/* Visual */}
          <div className="relative aspect-[4/3] overflow-hidden bg-paper-deep sm:aspect-[16/11] lg:sticky lg:top-0 lg:aspect-auto lg:h-[min(92dvh,900px)]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={images[imageIndex]}
                initial={{ opacity: 0, scale: 1.035 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={images[imageIndex]}
                  alt={
                    imageIndex === 0
                      ? project.alt
                      : fillTemplate(copy.modal.extraView, {
                          title: project.title,
                          number: imageIndex + 1,
                        })
                  }
                  fill
                  sizes="(min-width: 1024px) 52vw, 100vw"
                  className="object-cover"
                  style={{ objectPosition: project.focal ?? "50% 50%" }}
                />
              </motion.div>
            </AnimatePresence>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent"
            />
            <span className="absolute bottom-4 start-4 inline-flex items-center gap-2 rounded-full bg-ink/65 px-3.5 py-2 font-mono text-[9px] tracking-[0.18em] text-cream uppercase backdrop-blur-md">
              {fillTemplate(copy.modal.ref, {
                ref: String(project.sourcePost).padStart(3, "0"),
              })}
              <span className="text-cream/45">/</span>
              {fillTemplate(copy.modal.of, {
                current: imageIndex + 1,
                total: images.length,
              })}
            </span>
          </div>

          {/* Details */}
          <div className="relative p-6 pt-8 sm:p-9 sm:pt-10 lg:p-11 lg:pt-12">
            <span className="inline-flex items-center rounded-full border border-ink/10 bg-paper px-3.5 py-1.5 font-mono text-[9px] tracking-[0.18em] text-ink-soft uppercase">
              {dict.projectCategories[project.category]}
            </span>

            <h2
              id="project-modal-title"
              className="mt-4 pe-10 font-display text-[clamp(2.1rem,3.5vw,3.1rem)] leading-[0.98] tracking-[-0.015em]"
            >
              {project.title}
            </h2>

            <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
              {project.description}
            </p>

            {project.price && (
              <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-accent/10 px-4 py-3.5">
                <span className="font-mono text-[10px] tracking-[0.18em] text-accent-deep uppercase">
                  {copy.modal.price}
                </span>
                <span className="text-end text-sm font-semibold text-ink">
                  {project.price}
                </span>
              </div>
            )}

            <dl className="mt-7 border-t border-ink/10">
              {project.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-baseline justify-between gap-6 border-b border-ink/10 py-3.5"
                >
                  <dt className="shrink-0 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                    {spec.label}
                  </dt>
                  <dd className="text-end text-sm leading-snug text-ink">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>

            {images.length > 1 && (
              <div className="mt-6">
                <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                  {copy.modal.moreViews}
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {images.map((src, index) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setImageIndex(index)}
                      aria-label={fillTemplate(copy.modal.showImage, {
                        current: index + 1,
                        total: images.length,
                      })}
                      aria-pressed={index === imageIndex}
                      className={cn(
                        "relative h-16 w-14 overflow-hidden rounded-xl border-2 transition-all duration-300",
                        index === imageIndex
                          ? "border-accent opacity-100"
                          : "border-transparent opacity-55 hover:opacity-90",
                      )}
                    >
                      <Image
                        src={src}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                        style={{ objectPosition: project.focal ?? "50% 50%" }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleInquire}
                className="group inline-flex h-[52px] w-full items-center justify-between gap-4 rounded-full bg-ink pe-2.5 ps-6 text-start text-sm font-semibold text-cream transition-colors duration-300 hover:bg-forest"
              >
                {copy.modal.request}
                <span className="icon-turn flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream/10">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
              <a
                href={SITE.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
              >
                <TelegramIcon className="h-4 w-4" />
                {fillTemplate(copy.modal.orMessage, {
                  // Isolate the Latin handle so the "@" stays in front of it
                  // inside right-to-left sentences.
                  handle: `\u2066${SITE.telegramHandle}\u2069`,
                })}
              </a>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-muted">
              {copy.modal.note}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* Work section                                                        */
/* ------------------------------------------------------------------ */

export function Work({ projects }: { projects: Project[] }) {
  const { dict } = useI18n();
  const copy = dict.work;
  const [active, setActive] = useState<Filter>("all");
  const [selected, setSelected] = useState<Project | null>(null);
  const reduce = usePrefersReducedMotion();

  const filters: Array<{ id: Filter; label: string }> = CATEGORY_ORDER.map(
    (id) => ({
      id,
      label: copy.filters[id],
    }),
  );

  const filtered = useMemo(
    () =>
      active === "all"
        ? projects
        : projects.filter((project) => project.category === active),
    [active, projects],
  );

  const handleClose = useCallback(() => setSelected(null), []);

  return (
    <section
      id="work"
      className="relative overflow-hidden bg-paper py-24 sm:py-28 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 draft-grid opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />

      <div className={cn(CONTAINER, "relative")}>
        {/* Heading */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <SectionTag index="03" label={copy.tag} />
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-6 font-display text-[clamp(2.7rem,5.8vw,5.2rem)] leading-[0.93] tracking-[-0.022em] text-ink">
                {copy.title} {copy.titleEm}
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <p className="text-base leading-relaxed text-ink-soft sm:text-[17px]">
              {copy.intro}
            </p>
          </Reveal>
        </div>

        {/* Filters */}
        <div className="mt-10 flex flex-col gap-4 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between lg:mt-12">
          <div
            role="group"
            aria-label={copy.filterLabel}
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
          >
            {filters.map((filter) => {
              const count =
                filter.id === "all"
                  ? projects.length
                  : projects.filter((p) => p.category === filter.id).length;
              const isActive = active === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActive(filter.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[13px] font-medium transition-all duration-300",
                    isActive
                      ? "border-ink bg-ink text-cream shadow-[0_10px_24px_-14px_rgba(24,27,29,0.9)]"
                      : "border-ink/15 bg-transparent text-ink-soft hover:border-ink/35 hover:bg-cream/70",
                  )}
                >
                  {filter.label}
                  <span
                    className={cn(
                      "font-mono text-[10px] tabular-nums",
                      isActive ? "text-cream/55" : "text-muted/70",
                    )}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>

          <p
            aria-live="polite"
            className="shrink-0 font-mono text-[10px] tracking-[0.18em] text-muted uppercase"
          >
            {fillTemplate(copy.showing, {
              shown: filtered.length,
              total: projects.length,
            })}
          </p>
        </div>

        {/* Grid */}
        <motion.div
          layout
          className="mt-8 grid grid-cols-1 gap-x-5 gap-y-11 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-14"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((project, index) => {
              const stableIndex =
                projects.findIndex((p) => p.slug === project.slug) + 1;
              return (
                <motion.article
                  layout
                  key={project.slug}
                  initial={
                    reduce ? false : { opacity: 0, y: 28, scale: 0.985 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          scale: 0.96,
                          transition: { duration: 0.22, ease: "easeIn" },
                        }
                  }
                  transition={{
                    duration: 0.6,
                    delay: Math.min(index, 5) * 0.045,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="min-w-0"
                >
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    data-cursor="view"
                    aria-label={fillTemplate(copy.viewAria, {
                      title: project.title,
                      meta: project.meta,
                    })}
                    className="group block w-full rounded-[24px] text-start"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-paper-deep">
                      <Image
                        src={project.image}
                        alt={project.alt}
                        fill
                        sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw"
                        className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                        style={{ objectPosition: project.focal ?? "50% 50%" }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      />

                      <span className="absolute top-4 start-4 rounded-full border border-ink/5 bg-cream/90 px-3.5 py-1.5 font-mono text-[9px] tracking-[0.18em] text-ink uppercase backdrop-blur-md">
                        {dict.projectCategories[project.category]}
                      </span>

                      <span
                        aria-hidden="true"
                        className="icon-turn absolute top-4 end-4 flex h-11 w-11 translate-y-1 items-center justify-center rounded-full bg-cream/95 text-ink opacity-100 shadow-[0_12px_28px_-12px_rgba(24,27,29,0.6)] backdrop-blur-md group-hover:translate-y-0 group-hover:bg-ink group-hover:text-cream sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ArrowUpRight className="h-5 w-5" />
                      </span>

                      {project.priceShort && (
                        <span className="absolute bottom-4 start-4 rounded-full bg-accent px-3.5 py-1.5 font-mono text-[9px] tracking-[0.15em] text-cream uppercase shadow-[0_10px_24px_-12px_rgba(24,27,29,0.8)]">
                          {project.priceShort}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-start justify-between gap-4 px-1">
                      <div className="min-w-0">
                        <h3 className="font-display text-[1.55rem] leading-[1.1] text-ink transition-colors duration-300 group-hover:text-accent-deep sm:text-[1.7rem]">
                          {project.title}
                        </h3>
                        <p className="mt-1.5 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                          {project.meta}
                        </p>
                      </div>
                      <span className="mt-1 shrink-0 font-mono text-[10px] tracking-[0.14em] text-muted/70">
                        NW—{String(stableIndex).padStart(2, "0")}
                      </span>
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Footer CTA */}
        <Reveal className="mt-16 lg:mt-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-ink/10 bg-cream p-7 sm:p-9 lg:flex-row lg:items-center">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
                {copy.ctaEyebrow}
              </p>
              <p className="mt-2 max-w-xl font-display text-[1.75rem] leading-[1.05] text-ink sm:text-[2.2rem]">
                {copy.ctaTitle} {copy.ctaTitleEm}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <a
                href="#contact"
                className="group inline-flex h-12 items-center gap-3 rounded-full bg-ink pe-2 ps-5 text-sm font-semibold text-cream transition-colors duration-300 hover:bg-forest"
              >
                {dict.cta.askCustom}
                <span className="icon-turn flex h-8 w-8 items-center justify-center rounded-full bg-cream/10">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
              <a
                href={SITE.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-ink/15 px-5 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-paper"
              >
                <TelegramIcon className="h-4 w-4" />
                {dict.cta.moreOnTelegram}
              </a>
            </div>
          </div>
        </Reveal>
      </div>

      <AnimatePresence>
        {selected && (
          <ProjectModal
            key={selected.slug}
            project={selected}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
