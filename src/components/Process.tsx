"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useMotionValue } from "motion/react";
import type { Dictionary } from "@/content/dictionaries";
import { useI18n } from "@/components/LocaleProvider";
import { CONTAINER, cn, fillTemplate } from "@/lib/utils";
import { Reveal } from "@/components/Reveal";
import { SectionTag } from "@/components/ui/SectionTag";
import { ArrowUpRight } from "@/components/icons";

type ProcessStep = Dictionary["process"]["steps"][number];

function StepVisual({
  step,
  sizes,
  className,
  priority = false,
}: {
  step: ProcessStep;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[30px] bg-cream shadow-[0_40px_90px_-46px_rgba(24,27,29,0.55)] ring-1 ring-ink/5",
        className,
      )}
    >
      <Image
        src={step.image}
        alt={step.alt}
        fill
        priority={priority}
        sizes={sizes}
        className={
          step.fit === "contain"
            ? "object-contain p-5 sm:p-9"
            : "object-cover"
        }
        style={step.fit === "contain" ? undefined : { objectPosition: step.focal }}
      />
      <span className="absolute top-5 start-5 inline-flex items-center gap-2 rounded-full border border-ink/5 bg-cream/90 px-4 py-2 font-mono text-[9px] tracking-[0.18em] text-ink uppercase shadow-sm backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {step.imageLabel}
      </span>
    </div>
  );
}

export function Process() {
  const { dict, dir } = useI18n();
  const copy = dict.process;
  const steps = copy.steps;
  const total = String(steps.length).padStart(2, "0");
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progress = useMotionValue(0);

  /*
   * Desktop only (+ motion allowed): pin the viewport and scrub the four
   * panels horizontally as the page scrolls. Mobile, tablets and reduced
   * motion get the stacked grid rendered below instead.
   */
  useEffect(() => {
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!pin || !track) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const distance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth);

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
        });

        const trigger = ScrollTrigger.create({
          trigger: pin,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          animation: tween,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => progress.set(self.progress),
          onRefresh: (self) => progress.set(self.progress),
        });

        return () => {
          trigger.kill();
          tween.kill();
          progress.set(0);
        };
      },
    );

    return () => mm.revert();
  }, [progress, dir]);

  return (
    <section id="process" className="relative bg-paper-deep">
      {/* ------------------------------------------------------------ */}
      {/* Desktop: pinned horizontal scene                              */}
      {/* ------------------------------------------------------------ */}
      <div
        ref={pinRef}
        className="relative hidden h-screen overflow-hidden bg-paper-deep lg:motion-safe:block"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 draft-grid opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/4 -end-32 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(46,85,176,0.13),transparent_65%)]"
        />
        <p
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 start-10 font-display text-[18vw] leading-none text-ink/[0.035] select-none"
        >
          {copy.bgWord}
        </p>

        {/* The track always travels left, so its writing direction stays LTR;
            each panel restores the locale direction for its own content. */}
        <div
          ref={trackRef}
          dir="ltr"
          className="absolute inset-y-0 left-0 flex h-full w-max will-change-transform"
        >
          {steps.map((step, index) => {
            const isLast = index === steps.length - 1;
            return (
              <article
                key={step.index}
                dir={dir}
                aria-label={`${fillTemplate(copy.stepOf, {
                  n: step.index,
                  total,
                })}: ${step.title}`}
                className="flex h-full w-screen shrink-0 items-center px-12 pt-24 pb-20 xl:px-20"
              >
                <div className="mx-auto grid w-full max-w-[1340px] grid-cols-12 items-center gap-10 xl:gap-14">
                  <div className="col-span-5">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                      <span className="text-accent">{copy.howWeWork}</span>
                      <span
                        aria-hidden="true"
                        className="h-px w-8 bg-ink/20"
                      />
                      <span>
                        {fillTemplate(copy.stepOf, {
                          n: step.index,
                          total,
                        })}
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap items-end gap-5">
                      <span
                        aria-hidden="true"
                        className="font-display text-[8rem] leading-[0.76] tracking-[-0.04em] text-accent/25 select-none xl:text-[9rem]"
                      >
                        {step.index}
                      </span>
                      <span className="mb-2 rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1.5 font-mono text-[9px] tracking-[0.18em] text-accent-deep uppercase">
                        {step.note}
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-[clamp(2.75rem,4.4vw,4.7rem)] leading-[0.95] tracking-[-0.022em] text-balance text-ink">
                      {step.title}
                    </h2>
                    <p className="mt-5 max-w-[27rem] text-[16px] leading-[1.72] text-ink-soft xl:text-[17px]">
                      {step.description}
                    </p>

                    {isLast ? (
                      <a
                        href="#contact"
                        className="group mt-7 inline-flex h-12 items-center gap-3 rounded-full bg-ink pe-2 ps-5 text-sm font-semibold text-cream transition-colors duration-300 hover:bg-forest"
                      >
                        {copy.startProject}
                        <span className="icon-turn flex h-8 w-8 items-center justify-center rounded-full bg-cream/10">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </a>
                    ) : (
                      <p className="mt-7 flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        {fillTemplate(copy.keepScrolling, {
                          n: step.index,
                          total,
                        })}
                      </p>
                    )}
                  </div>

                  <div className="col-span-7">
                    <StepVisual
                      step={step}
                      sizes="55vw"
                      className="aspect-[4/3] w-full"
                      priority={index === 0}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Scrub progress HUD */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-12 pb-5 font-mono text-[10px] tracking-[0.2em] text-muted uppercase xl:px-20">
            <span className="inline-flex items-center gap-2 text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {copy.hudLeft}
            </span>
            <span className="hidden xl:inline">{copy.hudHint}</span>
            <span dir="ltr">{copy.hudRange}</span>
          </div>
          <div className="h-[3px] w-full bg-ink/10">
            <motion.div
              style={{ scaleX: progress }}
              className={cn(
                "h-full w-full bg-accent",
                dir === "rtl" ? "origin-right" : "origin-left",
              )}
            />
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------ */}
      {/* Mobile / tablet / reduced motion: stacked steps               */}
      {/* ------------------------------------------------------------ */}
      <div className="relative overflow-hidden py-24 sm:py-28 lg:motion-safe:hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 draft-grid opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        />
        <div className={cn(CONTAINER, "relative")}>
          <SectionTag index="04" label={copy.tag} />
          <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end">
            <h2 className="font-display text-[clamp(2.7rem,5.6vw,5rem)] leading-[0.95] tracking-[-0.022em] text-balance text-ink lg:col-span-7">
              {copy.title} {copy.titleEm}
            </h2>
            <p className="text-base leading-relaxed text-ink-soft sm:text-[17px] lg:col-span-4 lg:col-start-9">
              {copy.intro}
            </p>
          </div>

          <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:mt-16">
            {steps.map((step, index) => (
              <Reveal key={step.index} delay={(index % 2) * 0.08}>
                <article className="flex h-full flex-col border-t border-ink/15 pt-6">
                  <StepVisual
                    step={step}
                    sizes="(min-width: 768px) 46vw, 100vw"
                    className="aspect-[4/3] w-full"
                  />
                  <div className="mt-6 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.2em] uppercase">
                    <span className="text-accent">
                      {fillTemplate(copy.stepOf, {
                        n: step.index,
                        total,
                      })}
                    </span>
                    <span className="text-muted">{step.note}</span>
                  </div>
                  <h3 className="mt-3 font-display text-[2rem] leading-[1.02] tracking-[-0.015em] text-ink sm:text-[2.35rem]">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-soft sm:text-base">
                    {step.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-12">
            <a
              href="#contact"
              className="group inline-flex h-12 items-center gap-3 rounded-full bg-ink pe-2 ps-5 text-sm font-semibold text-cream transition-colors duration-300 hover:bg-forest"
            >
              {copy.startProject}
              <span className="icon-turn flex h-8 w-8 items-center justify-center rounded-full bg-cream/10">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
