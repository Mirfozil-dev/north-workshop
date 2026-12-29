type LenisLike = {
  stop: () => void;
  start: () => void;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { offset?: number; duration?: number; immediate?: boolean },
  ) => void;
};

declare global {
  interface Window {
    __lenis?: LenisLike;
  }
}

export function getLenis() {
  return typeof window === "undefined" ? undefined : window.__lenis;
}

/** Lock page scroll while a modal / mobile menu is open. */
export function lockScroll(locked: boolean) {
  if (typeof document === "undefined") return;
  const lenis = getLenis();
  if (locked) {
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
  } else {
    lenis?.start();
    document.documentElement.style.overflow = "";
  }
}

/** Matches `scroll-margin-top` on sections in globals.css. */
const HEADER_OFFSET = 80;

/** Smoothly scroll to an element by hash (e.g. "#work"). */
export function scrollToHash(hash: string) {
  if (typeof document === "undefined") return;
  const id = hash.replace(/^#/, "");
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = getLenis();
  if (lenis) {
    // Lenis already subtracts the section's scroll-margin-top, so no offset.
    lenis.scrollTo(el, { offset: 0, duration: 1.35 });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    window.scrollTo({
      top,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }
  history.replaceState(null, "", hash);
}
