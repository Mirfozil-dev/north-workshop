"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { SITE } from "@/content/site";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useI18n } from "@/components/LocaleProvider";
import { BlueprintCompare } from "@/components/BlueprintCompare";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckIcon,
} from "@/components/icons";
import { CONTAINER, cn } from "@/lib/utils";

/**
 * Opening scene. Copy lines rise through a mask, the paragraph splits into
 * words (GSAP SplitText) and the blueprint card sweeps open beside it.
 */
export function Hero() {
  const { dict } = useI18n();
  const copy = dict.hero;
  const reduce = usePrefersReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (reduce || !rootRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let split: SplitText | undefined;
    const ctx = gsap.context(() => {
      gsap.registerPlugin(SplitText);

      let seen = false;
      try {
        seen = sessionStorage.getItem("nw-seen") === "1";
      } catch {
        /* private mode */
      }
      const base = seen ? 0.12 : 1.32;

      const lines = gsap.utils.toArray<HTMLElement>(".hero-line");
      gsap.set(lines, { yPercent: 118, rotate: 2.5 });
      gsap.to(lines, {
        yPercent: 0,
        rotate: 0,
        duration: 1.3,
        delay: base,
        stagger: 0.11,
        ease: "expo.out",
      });

      const fades = gsap.utils.toArray<HTMLElement>(".hero-fade");
      gsap.set(fades, { opacity: 0, y: 18 });
      gsap.to(fades, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay: base + 0.32,
        stagger: 0.09,
        ease: "power3.out",
      });

      if (paraRef.current) {
        split = new SplitText(paraRef.current, { type: "words" });
        gsap.set(split.words, { opacity: 0, y: 10 });
        gsap.to(split.words, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          delay: base + 0.48,
          stagger: 0.012,
          ease: "power2.out",
        });
      }
    }, rootRef);

    return () => {
      split?.revert();
      ctx.revert();
    };
  }, [reduce]);

  return (
    <section
      ref={rootRef}
      id="top"
      className="relative overflow-hidden bg-paper pt-[104px] pb-12 sm:pt-[118px] lg:pt-[142px] lg:pb-16"
    >
      {/* atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 draft-grid opacity-80 [mask-image:linear-gradient(to_bottom,black_0%,rgba(0,0,0,0.35)_58%,transparent_94%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-56 end-[-14%] h-[48rem] w-[48rem] rounded-full bg-[radial-gradient(circle,rgba(46,85,176,0.16),transparent_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -start-48 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(138,154,148,0.2),transparent_65%)]"
      />

      <div className={cn(CONTAINER, "relative")}>
        {/* Meta strip */}
        <div className="hero-fade flex items-center justify-between gap-4 border-b border-ink/10 pb-5 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
          <span className="inline-flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent/60" />
              <span className="relative h-2 w-2 rounded-full bg-accent" />
            </span>
            {copy.metaLeft}
          </span>
          <span className="hidden md:inline">
            {copy.metaCoords}{" "}
            <span dir="ltr" className="inline-block">
              · {SITE.latitude}, {SITE.longitude}
            </span>
          </span>
          <span className="md:hidden">{copy.metaShort}</span>
        </div>

        <div className="mt-9 grid items-center gap-x-10 gap-y-12 lg:mt-14 lg:grid-cols-12">
          {/* Copy */}
          <div className="lg:col-span-7">
            <p className="hero-fade inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
              {copy.eyebrow}
              <span aria-hidden="true" className="h-px w-8 bg-accent/50" />
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.85rem,13vw,4.4rem)] leading-[0.89] tracking-[-0.025em] text-ink sm:text-[clamp(3.7rem,8.6vw,5.6rem)] lg:text-[clamp(3.45rem,6.05vw,5.85rem)]">
              <span className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
                <span className="hero-line block origin-left rtl:origin-right">
                  {copy.title.a}
                  <span className="text-accent">.</span>
                </span>
              </span>
              <span className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
                <span className="hero-line block origin-left rtl:origin-right">
                  {copy.title.b}
                </span>
              </span>
              <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
                <span className="hero-line block origin-left rtl:origin-right">
                  {copy.title.c}{" "}
                  <br className="sm:hidden" />
                  <em className="text-accent italic">{copy.title.cEm}</em>
                </span>
              </span>
            </h1>

            <p
              ref={paraRef}
              className="mt-7 max-w-[33rem] text-[15px] leading-relaxed text-ink-soft sm:text-[17px] sm:leading-[1.72]"
            >
              {copy.intro}
            </p>

            <div className="hero-fade mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href="#contact"
                className="group inline-flex h-[52px] items-center gap-3 rounded-full bg-ink pe-2.5 ps-6 text-sm font-semibold text-cream transition-colors duration-300 hover:bg-forest"
              >
                {dict.cta.startProject}
                <span className="icon-turn flex h-9 w-9 items-center justify-center rounded-full bg-cream/10">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
              <a
                href="#work"
                className="group inline-flex h-[52px] items-center gap-3 rounded-full border border-ink/15 bg-cream/50 px-6 text-sm font-semibold text-ink transition-colors duration-300 hover:border-ink/30 hover:bg-cream"
              >
                {dict.cta.seeWork}
                <ArrowRight className="nudge-x h-4 w-4" />
              </a>
            </div>

            <ul className="hero-fade mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 font-mono text-[10px] tracking-[0.15em] text-muted uppercase">
              {copy.checks.map((check) => (
                <li key={check} className="inline-flex items-center gap-2">
                  <CheckIcon className="h-3.5 w-3.5 text-accent" />
                  {check}
                </li>
              ))}
            </ul>
          </div>

          {/* Blueprint ↔ photograph */}
          <div className="hero-fade lg:col-span-5">
            <BlueprintCompare />
          </div>
        </div>

        {/* Foot strip */}
        <div className="hero-fade mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-ink/10 pt-5 font-mono text-[10px] tracking-[0.2em] text-muted uppercase lg:mt-16">
          <a
            href="#about"
            className="group inline-flex items-center gap-3 text-ink-soft transition-colors hover:text-ink"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 transition-colors group-hover:border-ink/40">
              <ArrowDown className="h-3.5 w-3.5 motion-safe:animate-bounce [animation-duration:2.2s]" />
            </span>
            {copy.scroll}
          </a>
          <span className="hidden lg:inline">{copy.footServices}</span>
          <span>{copy.footMade}</span>
        </div>
      </div>
    </section>
  );
}
