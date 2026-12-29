import { cn } from "@/lib/utils";

/** Small editorial section marker: "03 —— Selected work". */
export function SectionTag({
  index,
  label,
  tone = "light",
  className,
}: {
  index: string;
  label: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 font-mono text-[10px] tracking-[0.24em] uppercase",
        tone === "dark" ? "text-paper/55" : "text-muted",
        className,
      )}
    >
      <span
        dir="ltr"
        className={tone === "dark" ? "text-accent-mid" : "text-accent"}
      >
        {index}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "h-px w-8",
          tone === "dark" ? "bg-paper/25" : "bg-ink/20",
        )}
      />
      <span>{label}</span>
    </div>
  );
}
