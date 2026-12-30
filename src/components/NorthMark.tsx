import Image from "next/image";
import { cn } from "@/lib/utils";

/** Four-point north star — used as a small drafting ornament (marquee separators). */
export function NorthMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn("h-6 w-6", className)}
      fill="currentColor"
    >
      <path d="M20 1.5 23.9 15.4 38.5 20 23.9 24.6 20 38.5 16.1 24.6 1.5 20 16.1 15.4Z" />
      <circle cx="20" cy="20" r="2.1" fill="var(--color-paper)" />
    </svg>
  );
}

/**
 * Workshop emblem — the bronze NW monogram on a dark tile, taken from the
 * @northworkshopcairo Telegram channel avatar (`/images/logo-mark.png`).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/images/logo-mark.png"
      alt=""
      aria-hidden="true"
      width={512}
      height={512}
      loading="eager"
      className={cn(
        "shrink-0 rounded-[22%] object-cover shadow-[0_8px_18px_-10px_rgba(20,19,17,0.7)]",
        className,
      )}
    />
  );
}

/** Wordmark used in the header and footer. */
export function Wordmark({
  className,
  compact = false,
  hideSubtitleOnMobile = false,
  subtitle,
}: {
  className?: string;
  compact?: boolean;
  hideSubtitleOnMobile?: boolean;
  subtitle: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 sm:gap-3", className)}>
      <LogoMark className="h-8 w-8 sm:h-9 sm:w-9" />
      <span className="flex flex-col items-start leading-none">
        <span className="text-[12px] font-bold tracking-[0.16em] uppercase sm:text-[13px] sm:tracking-[0.2em]">
          North Workshop
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1.5 text-[10px] font-medium tracking-[0.08em] opacity-60",
              hideSubtitleOnMobile && "hidden sm:block",
            )}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
