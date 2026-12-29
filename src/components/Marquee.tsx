"use client";

import { useI18n } from "@/components/LocaleProvider";
import { NorthMark } from "@/components/NorthMark";

function Row({
  items,
  hidden,
}: {
  items: string[];
  hidden?: boolean;
}) {
  return (
    <div
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center"
    >
      {items.map((item) => (
        <div
          key={item}
          className="flex shrink-0 items-center gap-7 pe-7 sm:gap-11 sm:pe-11"
        >
          <span className="font-display text-[1.9rem] leading-[1.15] whitespace-nowrap text-paper sm:text-[2.7rem]">
            {item}
          </span>
          <NorthMark className="h-4 w-4 shrink-0 text-accent-mid sm:h-[18px] sm:w-[18px]" />
        </div>
      ))}
    </div>
  );
}

/** Tilted ribbon of crafts scrolling endlessly between the hero and story. */
export function Marquee() {
  const { dict } = useI18n();
  const copy = dict.marquee;

  return (
    <section
      aria-label={copy.label}
      className="relative overflow-hidden bg-paper py-7 sm:py-10"
    >
      <p className="sr-only">{copy.srText}</p>
      <div
        aria-hidden="true"
        className="relative -mx-6 -rotate-[1.35deg] border-y border-paper/15 bg-ink py-4 shadow-[0_24px_60px_-36px_rgba(24,27,29,0.8)] sm:-mx-10 sm:py-5"
      >
        <div className="flex w-max animate-marquee will-change-transform hover:[animation-play-state:paused]">
          <Row items={copy.items} />
          <Row items={copy.items} hidden />
        </div>
      </div>
    </section>
  );
}
