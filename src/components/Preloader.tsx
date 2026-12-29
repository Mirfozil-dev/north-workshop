"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useI18n } from "@/components/LocaleProvider";
import { NorthMark } from "@/components/NorthMark";

const SEEN_KEY = "nw-seen";
const COUNT_MS = 1250;
const HOLD_MS = 140;
const EXIT_MS = 760;

const subscribeSeen = (onChange: () => void) => {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SEEN_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
};

const getSeenSnapshot = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
};

const getSeenServerSnapshot = () => false;

type Phase = "in" | "leaving" | "gone";

/**
 * First-visit curtain: the north mark spins in, a counter runs to 100 and the
 * paper curtain lifts. Shown once per browser tab; never for reduced motion.
 */
export function Preloader() {
  const { dict } = useI18n();
  const copy = dict.preloader;
  const reduce = usePrefersReducedMotion();
  const seen = useSyncExternalStore(
    subscribeSeen,
    getSeenSnapshot,
    getSeenServerSnapshot,
  );
  const [phase, setPhase] = useState<Phase>("in");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reduce || seen) return;

    let raf = 0;
    const timers: number[] = [];
    const start = performance.now();

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / COUNT_MS);
      // ease-out so the number decelerates into 100
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * 100));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        timers.push(
          window.setTimeout(() => {
            setPhase("leaving");
            try {
              sessionStorage.setItem(SEEN_KEY, "1");
            } catch {
              /* ignore */
            }
          }, HOLD_MS),
        );
        timers.push(
          window.setTimeout(
            () => setPhase("gone"),
            HOLD_MS + EXIT_MS + 60,
          ),
        );
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(window.clearTimeout);
    };
  }, [reduce, seen]);

  if (reduce || seen || phase === "gone") return null;

  const leaving = phase === "leaving";

  return (
    <div
      aria-hidden="true"
      className={`preloader fixed inset-0 z-[200] flex-col justify-between overflow-hidden bg-paper px-5 py-6 text-ink transition-transform duration-[760ms] ease-[cubic-bezier(0.76,0,0.24,1)] sm:px-8 sm:py-8 ${
        leaving ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 draft-grid opacity-60" />

      <div className="relative flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase text-muted">
        <span>{copy.topLeft}</span>
        <span>{copy.topRight}</span>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center gap-6">
        <span
          className="text-accent"
          style={{ animation: "spin 7s linear infinite" }}
        >
          <NorthMark className="h-12 w-12" />
        </span>
        <p className="preloader-title font-display text-[clamp(2.6rem,8vw,5.5rem)] leading-none tracking-[-0.02em]">
          {copy.title}
          <span className="text-accent">.</span>
        </p>
        <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted">
          {copy.subtitle}
        </p>
      </div>

      <div className="relative">
        <div className="mb-4 flex items-end justify-between">
          <span className="max-w-[220px] font-mono text-[10px] leading-relaxed tracking-[0.18em] uppercase text-muted">
            {copy.note}
          </span>
          <span className="font-display text-5xl leading-none tabular-nums sm:text-6xl">
            {count}
            <span className="ms-1 align-super font-mono text-xs text-muted">
              %
            </span>
          </span>
        </div>
        <div className="h-px w-full overflow-hidden bg-ink/15">
          <div
            className="h-full bg-accent transition-[width] duration-150 ease-out"
            style={{ width: `${count}%` }}
          />
        </div>
      </div>
    </div>
  );
}
