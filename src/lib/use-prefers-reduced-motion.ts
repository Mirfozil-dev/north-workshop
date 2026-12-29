"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

/**
 * SSR-safe reduced-motion flag. Hydration always starts with `false` (what
 * the server rendered) and switches to the real preference right after, so
 * markup matches on both sides and there is no hydration mismatch.
 *
 * Motion-only decorations (preloader, custom cursor, 3D accent, pinned
 * process scene) are also hidden with CSS media queries so nothing flashes
 * before hydration finishes.
 */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
