"use client";

import Image from "next/image";
import { useI18n } from "@/components/LocaleProvider";
import { CONTAINER, cn } from "@/lib/utils";
import { CountUp } from "@/components/CountUp";
import { Reveal } from "@/components/Reveal";
import { RotatingBadge } from "@/components/RotatingBadge";
import { SectionTag } from "@/components/ui/SectionTag";
import { CheckIcon } from "@/components/icons";

export function About() {
  const { dict } = useI18n();
  const copy = dict.about;

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-cream py-24 sm:py-28 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 end-0 h-[28rem] w-[28rem] translate-x-1/3 -translate-y-1/3 rounded-full bg-[radial-gradient(circle,rgba(46,85,176,0.11),transparent_65%)] rtl:-translate-x-1/3"
      />

      <div className={cn(CONTAINER, "relative")}>
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Collage */}
          <div className="order-2 lg:order-1 lg:col-span-6">
            <Reveal className="relative mx-auto aspect-[5/6] w-full max-w-[560px]">
              <div className="absolute top-0 start-0 h-[80%] w-[74%] overflow-hidden rounded-[30px] bg-paper-deep shadow-[0_36px_80px_-42px_rgba(24,27,29,0.45)]">
                <Image
                  src="/images/about-london.jpg"
                  alt={copy.imgLondonAlt}
                  fill
                  sizes="(min-width: 1024px) 34vw, 72vw"
                  className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent"
                />
                <span className="absolute bottom-3 start-3 rounded-full bg-cream/90 px-2.5 py-1.5 font-mono text-[8px] tracking-[0.1em] text-ink uppercase backdrop-blur-md sm:bottom-4 sm:start-4 sm:px-3.5 sm:py-2 sm:text-[9px] sm:tracking-[0.18em]">
                  {copy.imgLondonLabel}
                </span>
              </div>

              <div className="absolute end-0 bottom-0 aspect-[4/5] w-[46%] overflow-hidden rounded-[24px] border-[6px] border-cream bg-paper-deep shadow-[0_30px_60px_-28px_rgba(24,27,29,0.55)]">
                <Image
                  src="/images/about-fulham.jpg"
                  alt={copy.imgFulhamAlt}
                  fill
                  sizes="(min-width: 1024px) 22vw, 44vw"
                  className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.05]"
                />
                <span className="absolute bottom-3 start-3 rounded-full bg-cream/90 px-2.5 py-1.5 font-mono text-[8px] tracking-[0.1em] text-ink uppercase backdrop-blur-md sm:bottom-3.5 sm:start-3.5 sm:px-3 sm:text-[9px] sm:tracking-[0.18em]">
                  {copy.imgFulhamLabel}
                </span>
              </div>

              <RotatingBadge
                id="badge-about"
                text={copy.badgeText}
                className="absolute top-[6%] end-[6%] h-24 w-24 sm:h-28 sm:w-28"
                duration={26}
              />
            </Reveal>
          </div>

          {/* Story */}
          <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
            <Reveal>
              <SectionTag index="01" label={copy.tag} />
            </Reveal>

            <Reveal delay={0.05}>
              <h2 className="mt-6 font-display text-[clamp(2.55rem,5.2vw,4.5rem)] leading-[0.95] tracking-[-0.02em] text-ink">
                {copy.title} {copy.titleEm}
              </h2>
            </Reveal>

            {copy.paras.map((paragraph, index) => (
              <Reveal key={index} delay={0.1 + index * 0.04}>
                <p
                  className={cn(
                    "text-base leading-relaxed text-ink-soft sm:text-lg",
                    index === 0 ? "mt-6" : "mt-4",
                  )}
                >
                  {paragraph}
                </p>
              </Reveal>
            ))}

            <Reveal delay={0.18}>
              <ul className="mt-8 grid gap-3">
                {copy.capabilities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-[15px] text-ink"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.22}>
              <div className="mt-9 border-t border-ink/10 pt-5">
                <p className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                  {copy.locationsLabel}
                </p>
                <p className="mt-2.5 font-display text-[1.35rem] leading-snug text-ink-soft italic">
                  {copy.locations.join(" · ")}
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-16 grid gap-px overflow-hidden rounded-[28px] border border-ink/10 bg-ink/10 sm:grid-cols-3 lg:mt-24">
          {copy.stats.map((stat, i) => (
            <Reveal
              key={stat.label}
              delay={i * 0.08}
              className="relative bg-cream p-7 sm:p-8 lg:p-10"
            >
              <p className="font-display text-[clamp(3.4rem,6vw,5.4rem)] leading-none text-ink">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-4 max-w-[16rem] text-sm leading-snug text-muted">
                {stat.label}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
