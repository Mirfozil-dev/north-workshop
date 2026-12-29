"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/LocaleProvider";

type CursorVariant = "default" | "hover" | "drag" | "view" | "native";

const LIGHT = {
  dot: "#181b1d",
  border: "rgba(24,27,29,0.45)",
  pillBg: "rgba(24,27,29,0.92)",
  pillBorder: "rgba(24,27,29,0.92)",
  pillText: "text-cream",
};

/* On dark sections (services, materials, contact, footer) the ink cursor
   would vanish, so it flips to warm paper with an ink pill label. */
const DARK = {
  dot: "#f1f1ec",
  border: "rgba(241,241,236,0.7)",
  pillBg: "rgba(241,241,236,0.96)",
  pillBorder: "rgba(241,241,236,0.96)",
  pillText: "text-ink",
};

/**
 * Desktop-only custom cursor: a small dot with a trailing ring that grows
 * on links and turns into a labelled pill over the hero slider ("Drag") and
 * project cards ("View"). It adapts its contrast to light / dark sections
 * and steps aside for native text inputs.
 */
export function CustomCursor() {
  const { dict } = useI18n();
  const reduce = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>("default");
  const [dark, setDark] = useState(false);
  const darkRef = useRef(false);
  const variantRef = useRef<CursorVariant>("default");

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const ringX = useSpring(rawX, { stiffness: 260, damping: 26, mass: 0.6 });
  const ringY = useSpring(rawY, { stiffness: 260, damping: 26, mass: 0.6 });
  const dotX = useSpring(rawX, { stiffness: 900, damping: 45, mass: 0.3 });
  const dotY = useSpring(rawY, { stiffness: 900, damping: 45, mass: 0.3 });

  useEffect(() => {
    if (reduce) return;
    const fine = window.matchMedia("(pointer: fine)");
    if (!fine.matches) return;

    document.documentElement.classList.add("has-custom-cursor");

    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const el = e.target as Element | null;

      /* Let the browser draw its own caret / select cursor in form fields. */
      if (el?.closest?.("input, textarea, select, [contenteditable='true']")) {
        if (variantRef.current !== "native") {
          variantRef.current = "native";
          setVariant("native");
        }
        return;
      }

      const labelled = el?.closest?.("[data-cursor]") as HTMLElement | null;
      let next: CursorVariant;
      if (labelled) {
        const value = labelled.dataset.cursor;
        next = value === "drag" || value === "view" ? value : "hover";
      } else {
        const interactive = el?.closest?.(
          "a, button, [role='button'], [role='slider'], summary, label",
        );
        next = interactive ? "hover" : "default";
      }
      if (variantRef.current !== next) {
        variantRef.current = next;
        setVariant(next);
      }

      const isDark = Boolean(el?.closest?.('[data-theme="dark"]'));
      if (darkRef.current !== isDark) {
        darkRef.current = isDark;
        setDark(isDark);
      }
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
    // Listeners are attached once; motion values, refs and setters are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  const labels: Record<CursorVariant, string | null> = {
    default: null,
    hover: null,
    native: null,
    drag: dict.cursor.drag,
    view: dict.cursor.view,
  };
  const label = labels[variant];
  const isPill = label !== null;
  const isNative = variant === "native";
  const ringSize = isPill ? 66 : variant === "hover" ? 56 : 36;
  const palette = dark ? DARK : LIGHT;

  return (
    <div
      aria-hidden="true"
      className="custom-cursor pointer-events-none fixed inset-0 z-[300]"
      style={{
        opacity: visible && !isNative ? 1 : 0,
        transition: "opacity 200ms ease",
      }}
    >
      {/* trailing ring / pill */}
      <motion.div
        className="absolute top-0 left-0 flex items-center justify-center rounded-full border"
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: ringSize,
          height: ringSize,
          backgroundColor: isPill ? palette.pillBg : "rgba(0,0,0,0)",
          borderColor: isPill ? palette.pillBorder : palette.border,
        }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
      >
        <AnimatePresence>
          {label && (
            <motion.span
              key={label}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.18 }}
              className={cn(
                "px-2 text-center font-mono text-[9px] font-semibold tracking-[0.12em] uppercase",
                palette.pillText,
              )}
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* crisp dot */}
      <motion.div
        className="absolute top-0 left-0 h-1.5 w-1.5 rounded-full"
        style={{
          x: dotX,
          y: dotY,
          translateX: "-50%",
          translateY: "-50%",
          backgroundColor: palette.dot,
        }}
        animate={{
          opacity: isPill ? 0 : 1,
          scale: variant === "hover" ? 0.6 : 1,
        }}
        transition={{ duration: 0.15 }}
      />
    </div>
  );
}
