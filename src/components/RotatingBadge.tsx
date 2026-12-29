import { NorthMark } from "@/components/NorthMark";
import { cn } from "@/lib/utils";

/**
 * Slowly rotating circular stamp: "Made to measure · Built in Cairo ·".
 * Pure SVG + CSS so it costs nothing and respects reduced motion globally.
 */
export function RotatingBadge({
  id,
  text,
  className,
  duration = 22,
}: {
  id: string;
  text: string;
  className?: string;
  duration?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex h-28 w-28 items-center justify-center rounded-full bg-accent text-cream shadow-[0_18px_40px_-18px_rgba(30,58,112,0.85)] ring-1 ring-ink/10",
        className,
      )}
    >
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full origin-center animate-spin-slow"
        style={{ animationDuration: `${duration}s` }}
      >
        <defs>
          <path
            id={id}
            d="M 60,60 m -45,0 a 45,45 0 1,1 90,0 a 45,45 0 1,1 -90,0"
          />
        </defs>
        <text
          className="fill-cream font-mono"
          style={{ fontSize: "9.2px", letterSpacing: "0.2em" }}
        >
          <textPath href={`#${id}`} startOffset="0">
            {text.toUpperCase()}
          </textPath>
        </text>
      </svg>
      <NorthMark className="h-7 w-7 text-cream" />
    </div>
  );
}
