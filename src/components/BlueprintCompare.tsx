"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { animate } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useI18n } from "@/components/LocaleProvider";
import { fillTemplate } from "@/lib/utils";
import { DragIcon } from "@/components/icons";
import { RotatingBadge } from "@/components/RotatingBadge";

const START = 46;

/**
 * Hero centrepiece: the finished birch desk (photograph) and its blueprint
 * share one frame. Drag the handle — or use the arrow keys — to reveal either.
 * In RTL the blueprint enters from the right, mirroring the interaction.
 */
export function BlueprintCompare() {
  const { dict, dir } = useI18n();
  const copy = dict.compare;
  const rtl = dir === "rtl";
  const reduce = usePrefersReducedMotion();
  const [pos, setPos] = useState(START);
  const posRef = useRef(START);
  const dragging = useRef(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<{ stop: () => void } | null>(null);

  const setPosition = useCallback((value: number) => {
    const clamped = Math.min(100, Math.max(0, value));
    posRef.current = clamped;
    setPos(clamped);
  }, []);

  /* Intro sweep: begins while the preloader curtain is lifting. */
  useEffect(() => {
    if (reduce) return;

    let seen = false;
    try {
      seen = sessionStorage.getItem("nw-seen") === "1";
    } catch {
      /* private mode */
    }

    const timer = window.setTimeout(
      () => {
        // First tick starts at 8% blueprint and eases up to the resting 46%.
        // Any drag or key press cancels the sweep so the visitor is in charge.
        introRef.current = animate(8, START, {
          duration: 1.6,
          ease: [0.16, 1, 0.3, 1],
          onUpdate: (value) => setPosition(value),
        });
      },
      seen ? 350 : 1450,
    );

    return () => {
      window.clearTimeout(timer);
      introRef.current?.stop();
      introRef.current = null;
    };
  }, [reduce, setPosition]);

  const cancelIntro = () => {
    introRef.current?.stop();
    introRef.current = null;
  };

  const positionFromPointer = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = rtl
      ? (rect.right - clientX) / rect.width
      : (clientX - rect.left) / rect.width;
    setPosition(ratio * 100);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    cancelIntro();
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    positionFromPointer(event.clientX);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    positionFromPointer(event.clientX);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    cancelIntro();
    const step = event.shiftKey ? 10 : 4;
    let next: number | null = null;
    const towardsEnd = rtl ? "ArrowLeft" : "ArrowRight";
    const towardsStart = rtl ? "ArrowRight" : "ArrowLeft";

    if (event.key === towardsStart || event.key === "ArrowDown") {
      next = posRef.current - step;
    }
    if (event.key === towardsEnd || event.key === "ArrowUp") {
      next = posRef.current + step;
    }
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = 100;
    if (next === null) return;
    event.preventDefault();
    setPosition(next);
  };

  const rounded = Math.round(pos);

  return (
    <div className="relative mx-auto w-full max-w-[460px] lg:me-0">
      <div
        ref={frameRef}
        role="slider"
        tabIndex={0}
        aria-label={copy.ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        aria-valuetext={fillTemplate(copy.ariaValue, {
          blueprint: rounded,
          finished: 100 - rounded,
        })}
        aria-orientation="horizontal"
        data-cursor="drag"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        className="group relative aspect-[3/4] w-full touch-pan-y overflow-hidden rounded-[30px] border border-ink/10 bg-paper-deep shadow-[0_42px_95px_-42px_rgba(24,27,29,0.55)] outline-none select-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
      >
        {/* Finished piece — photograph underneath */}
        <Image
          src="/images/hero.jpg"
          alt={copy.photoAlt}
          fill
          priority
          draggable={false}
          sizes="(min-width: 1024px) 36vw, (min-width: 640px) 70vw, 100vw"
          className="pointer-events-none object-cover"
        />

        {/* Blueprint — clipped from the inline-start edge */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: rtl
              ? `inset(0 0 0 ${100 - pos}%)`
              : `inset(0 ${100 - pos}% 0 0)`,
          }}
        >
          <Image
            src="/images/hero-blueprint.jpg"
            alt={copy.blueprintAlt}
            fill
            priority
            draggable={false}
            sizes="(min-width: 1024px) 36vw, (min-width: 640px) 70vw, 100vw"
            className="pointer-events-none object-cover"
          />
        </div>

        {/* Labels */}
        <div
          className="pointer-events-none absolute top-4 start-4 transition-opacity duration-300"
          style={{ opacity: pos > 16 ? 1 : 0 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream/90 px-3.5 py-2 font-mono text-[9px] tracking-[0.18em] text-ink uppercase shadow-sm backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full border border-ink/60" />
            {copy.drawingLabel}
          </span>
        </div>
        <div
          className="pointer-events-none absolute top-4 end-4 transition-opacity duration-300"
          style={{ opacity: pos < 84 ? 1 : 0 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream/90 px-3.5 py-2 font-mono text-[9px] tracking-[0.18em] text-ink uppercase shadow-sm backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {copy.finishedLabel}
          </span>
        </div>

        {/* Divider + draggable handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-10 w-px bg-cream shadow-[0_0_0_1px_rgba(24,27,29,0.14)]"
          style={rtl ? { right: `${pos}%` } : { left: `${pos}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ink/10 bg-cream text-ink shadow-[0_16px_34px_-12px_rgba(24,27,29,0.6)] transition-transform duration-300 ease-out group-hover:scale-105 group-active:scale-95">
            <DragIcon className="h-5 w-5" />
            <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-cream/40 [animation-duration:2.8s]" />
          </div>
        </div>
      </div>

      {/* Rotating workshop stamp */}
      <RotatingBadge
        id="badge-hero"
        text={copy.badgeText}
        className="absolute -end-4 bottom-14 hidden h-28 w-28 sm:flex lg:-end-5"
      />

      <div className="mt-5 flex items-center justify-between gap-4 font-mono text-[10px] leading-relaxed tracking-[0.17em] text-muted uppercase">
        <span className="text-balance">{copy.figCaption}</span>
        <span className="hidden shrink-0 items-center gap-2 text-ink-soft sm:inline-flex">
          <span className="h-px w-6 bg-ink/30" />
          {copy.dragHint}
        </span>
      </div>
    </div>
  );
}
