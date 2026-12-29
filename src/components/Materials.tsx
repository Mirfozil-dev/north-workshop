"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useI18n } from "@/components/LocaleProvider";
import { CONTAINER, cn, fillTemplate } from "@/lib/utils";
import { Reveal } from "@/components/Reveal";
import { SectionTag } from "@/components/ui/SectionTag";
import { ArrowRight } from "@/components/icons";

export function Materials() {
  const { dict, dir } = useI18n();
  const copy = dict.materials;
  const materials = copy.items;
  const finishes = copy.finishes;
  const total = String(materials.length).padStart(2, "0");

  const [activeId, setActiveId] = useState(materials[0].id);
  const activeIndex = Math.max(
    0,
    materials.findIndex((material) => material.id === activeId),
  );
  const active = materials[activeIndex];
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduce = usePrefersReducedMotion();

  const onTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const rtl = dir === "rtl";
    let nextIndex: number | null = null;
    if (
      event.key === "ArrowDown" ||
      (event.key === "ArrowRight" && !rtl) ||
      (event.key === "ArrowLeft" && rtl)
    ) {
      nextIndex = (index + 1) % materials.length;
    } else if (
      event.key === "ArrowUp" ||
      (event.key === "ArrowLeft" && !rtl) ||
      (event.key === "ArrowRight" && rtl)
    ) {
      nextIndex = (index - 1 + materials.length) % materials.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = materials.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    setActiveId(materials[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section
      id="materials"
      data-theme="dark"
      className="relative overflow-hidden bg-night py-24 text-paper sm:py-28 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 draft-grid-dark opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 end-[-10%] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(46,85,176,0.32),transparent_64%)]"
      />

      <div className={cn(CONTAINER, "relative")}>
        {/* Heading */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <SectionTag index="05" label={copy.tag} tone="dark" />
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-6 font-display text-[clamp(2.7rem,5.8vw,5.2rem)] leading-[0.95] tracking-[-0.022em] text-balance">
                {copy.title} {copy.titleEm}
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <p className="text-base leading-relaxed text-paper/65 sm:text-[17px]">
              {copy.intro}
            </p>
          </Reveal>
        </div>

        {/* Swatch explorer */}
        <div className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          {/* Tabs */}
          <Reveal className="lg:col-span-4">
            <div
              role="tablist"
              aria-label={copy.tablistLabel}
              aria-orientation="vertical"
              className="flex flex-col border-t border-paper/10"
            >
              {materials.map((material, index) => {
                const isActive = material.id === active.id;
                return (
                  <button
                    key={material.id}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    id={`material-tab-${material.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="material-panel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveId(material.id)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                    className={cn(
                      "group relative flex items-center gap-4 border-b border-paper/10 py-5 pe-3 ps-5 text-start transition-colors duration-300",
                      isActive
                        ? "text-paper"
                        : "text-paper/45 hover:text-paper/80",
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="material-marker"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 34,
                        }}
                        className="absolute top-1/2 start-0 h-8 w-[2px] -translate-y-1/2 rounded-full bg-accent-mid"
                      />
                    )}

                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-mono text-[9px] tracking-[0.1em] ring-1 transition-all duration-300",
                        isActive
                          ? "ring-accent-mid/70 ring-offset-2 ring-offset-night"
                          : "ring-paper/15",
                      )}
                      style={{ background: material.swatch }}
                    >
                      <span className="rounded-full bg-ink/55 px-1.5 py-1 text-cream backdrop-blur-sm">
                        {material.id.slice(0, 2).toUpperCase()}
                      </span>
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[9px] tracking-[0.2em] uppercase opacity-60">
                        {fillTemplate(copy.sample, {
                          n: String(index + 1).padStart(2, "0"),
                        })}
                      </span>
                      <span className="mt-1 block font-display text-[1.55rem] leading-none">
                        {material.name}
                      </span>
                    </span>

                    <ArrowRight
                      aria-hidden="true"
                      className={cn(
                        "h-4 w-4 shrink-0 transition-all duration-300",
                        isActive
                          ? "translate-x-0 text-accent-mid opacity-100 rtl:translate-x-0"
                          : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-50 rtl:translate-x-1 rtl:group-hover:translate-x-0",
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <p className="mt-5 max-w-xs text-sm leading-relaxed text-paper/45">
              {copy.doubt}
            </p>
          </Reveal>

          {/* Sample panel */}
          <Reveal delay={0.1} className="lg:col-span-8">
            <div
              id="material-panel"
              role="tabpanel"
              aria-labelledby={`material-tab-${active.id}`}
              className="overflow-hidden rounded-[30px] border border-paper/10 bg-paper/[0.045] p-2.5"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] sm:aspect-[16/8]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active.id}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.045 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                    transition={{
                      duration: reduce ? 0.01 : 0.55,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="absolute inset-0"
                    style={{ background: active.swatch }}
                  >
                    <div
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-0",
                        active.texture === "steel"
                          ? "steel-texture"
                          : "wood-texture",
                      )}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[radial-gradient(120%_90%_at_18%_8%,rgba(255,255,255,0.3),transparent_55%)]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Static overlay */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <span className="rounded-full border border-ink/10 bg-cream/85 px-3.5 py-2 font-mono text-[9px] tracking-[0.2em] text-ink uppercase backdrop-blur-md">
                      {active.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "font-display text-[4.2rem] leading-[0.75] select-none sm:text-[6.5rem]",
                        active.texture === "steel"
                          ? "text-cream/25"
                          : "text-ink/20",
                      )}
                    >
                      {String(activeIndex + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "font-mono text-[9px] tracking-[0.22em] uppercase",
                      active.texture === "steel"
                        ? "text-cream/75"
                        : "text-ink/60",
                    )}
                  >
                    {copy.overlay}
                  </p>
                </div>
              </div>

              <div
                aria-live="polite"
                className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12"
              >
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] text-accent-mid uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-mid" />
                    {fillTemplate(copy.materialOf, {
                      n: String(activeIndex + 1).padStart(2, "0"),
                      total,
                    })}
                  </div>
                  <h3 className="mt-3 font-display text-[2.1rem] leading-none tracking-[-0.01em] sm:text-[2.6rem]">
                    {active.name}
                  </h3>
                  <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-paper/65">
                    {active.description}
                  </p>
                </div>

                <dl className="grid content-start gap-4 lg:col-span-5 lg:border-s lg:border-paper/10 lg:ps-7">
                  <div>
                    <dt className="font-mono text-[9px] tracking-[0.2em] text-paper/40 uppercase">
                      {copy.bestFor}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-snug text-paper/85">
                      {active.usedFor}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[9px] tracking-[0.2em] text-paper/40 uppercase">
                      {copy.typicalFinish}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-snug text-paper/85">
                      {active.finish}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Finishes */}
        <div className="mt-12 grid gap-7 border-t border-paper/10 pt-8 md:grid-cols-3 lg:mt-16 lg:gap-10">
          {finishes.map((finish, index) => (
            <Reveal key={finish.name} delay={index * 0.08} className="flex gap-4">
              <span className="pt-1.5 font-mono text-[10px] text-accent-mid">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-[1.7rem] leading-none">
                  {finish.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-paper/55">
                  {finish.note}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
