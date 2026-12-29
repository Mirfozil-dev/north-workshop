"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { SITE } from "@/content/site";
import { useI18n } from "@/components/LocaleProvider";
import { CONTAINER, cn } from "@/lib/utils";
import { Reveal } from "@/components/Reveal";
import { SectionTag } from "@/components/ui/SectionTag";
import { ArrowUpRight, PlusIcon, TelegramIcon } from "@/components/icons";

export function Faq() {
  const { dict } = useI18n();
  const copy = dict.faq;
  const [open, setOpen] = useState<number | null>(0);
  const reduce = usePrefersReducedMotion();

  return (
    <section
      id="faq"
      className="relative overflow-hidden bg-cream py-24 sm:py-28 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 end-0 h-[26rem] w-[26rem] translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(46,85,176,0.1),transparent_65%)] rtl:-translate-x-1/2"
      />
      <div className={cn(CONTAINER, "relative")}>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <SectionTag index="06" label={copy.tag} />
              </Reveal>
              <Reveal delay={0.05}>
                <h2 className="mt-6 font-display text-[clamp(2.7rem,5vw,4.4rem)] leading-[0.95] tracking-[-0.02em] text-balance text-ink">
                  {copy.title} {copy.titleEm}
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-5 max-w-sm text-base leading-relaxed text-ink-soft">
                  {copy.intro}
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <a
                  href={SITE.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-7 inline-flex items-center gap-3 rounded-full border border-ink/15 bg-paper px-5 py-3 text-sm font-semibold text-ink transition-colors duration-300 hover:border-ink/35 hover:bg-cream"
                >
                  <TelegramIcon className="h-4 w-4 text-accent" />
                  {copy.ask}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
                </a>
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <div className="border-t border-ink/12">
              {copy.items.map((faq, index) => {
                const isOpen = open === index;
                return (
                  <Reveal key={faq.q} delay={Math.min(index, 4) * 0.04}>
                    <div className="border-b border-ink/12">
                      <h3>
                        <button
                          type="button"
                          id={`faq-button-${index}`}
                          aria-expanded={isOpen}
                          aria-controls={`faq-panel-${index}`}
                          onClick={() => setOpen(isOpen ? null : index)}
                          className="group flex w-full items-start justify-between gap-5 py-6 text-start sm:gap-6"
                        >
                          <span className="flex items-start gap-4 sm:gap-5">
                            <span className="mt-1.5 font-mono text-[10px] tracking-[0.16em] text-accent">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span
                              className={cn(
                                "text-[1.1rem] leading-snug font-semibold tracking-[-0.01em] transition-colors duration-300 sm:text-[1.3rem]",
                                isOpen
                                  ? "text-ink"
                                  : "text-ink-soft group-hover:text-ink",
                              )}
                            >
                              {faq.q}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                              isOpen
                                ? "rotate-45 border-ink bg-ink text-cream"
                                : "border-ink/15 text-ink group-hover:border-ink/40",
                            )}
                          >
                            <PlusIcon className="h-4 w-4" />
                          </span>
                        </button>
                      </h3>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={`faq-panel-${index}`}
                            role="region"
                            aria-labelledby={`faq-button-${index}`}
                            initial={
                              reduce
                                ? { opacity: 0 }
                                : { height: 0, opacity: 0 }
                            }
                            animate={
                              reduce
                                ? { opacity: 1 }
                                : { height: "auto", opacity: 1 }
                            }
                            exit={
                              reduce
                                ? { opacity: 0 }
                                : { height: 0, opacity: 0 }
                            }
                            transition={{
                              duration: 0.45,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="overflow-hidden"
                          >
                            <p className="pe-2 pb-7 ps-8 text-[15px] leading-[1.75] text-ink-soft sm:pe-12 sm:ps-[3.4rem] sm:text-base">
                              {faq.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
