"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import {
  PROJECT_TYPE_BY_KEY,
  type ProjectTypeKey,
} from "@/content/form-options";
import type { Dictionary } from "@/content/dictionaries";
import { useI18n } from "@/components/LocaleProvider";
import { inquireAbout } from "@/lib/bus";
import { scrollToHash } from "@/lib/scroll";
import { SectionTag } from "@/components/ui/SectionTag";
import { ArrowUpRight } from "@/components/icons";

type ServiceItem = Dictionary["services"]["items"][number];

function ServiceCard({
  service,
  index,
  reduce,
  cta,
}: {
  service: ServiceItem;
  index: number;
  reduce: boolean;
  cta: string;
}) {
  const handleInquire = () => {
    inquireAbout({
      title: service.title,
      category: PROJECT_TYPE_BY_KEY[service.key as ProjectTypeKey],
    });
    scrollToHash("#contact");
  };

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{
        duration: 0.9,
        delay: (index % 2) * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group flex flex-col overflow-hidden rounded-[28px] border border-paper/10 bg-paper/[0.045] transition-colors duration-500 hover:border-paper/20 hover:bg-paper/[0.075]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-paper-deep">
        <Image
          src={service.image}
          alt={service.alt}
          fill
          sizes="(min-width: 768px) 46vw, 100vw"
          className="object-cover transition-transform duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.055]"
          style={{ objectPosition: service.focal }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-ink/15"
        />
        <span className="absolute top-5 start-5 inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-cream/25 bg-ink/50 px-3 font-mono text-[10px] tracking-[0.16em] text-cream backdrop-blur-md">
          {service.index}
        </span>
        <span
          aria-hidden="true"
          className="icon-turn absolute top-5 end-5 flex h-11 w-11 items-center justify-center rounded-full bg-cream text-ink shadow-lg"
        >
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <h3 className="font-display text-[1.9rem] leading-[1.04] tracking-[-0.01em] sm:text-[2.3rem]">
          {service.title}
        </h3>
        <p className="mt-3 text-[15px] leading-relaxed text-paper/65">
          {service.description}
        </p>

        <ul className="mt-6 flex flex-wrap gap-2">
          {service.bullets.map((bullet) => (
            <li
              key={bullet}
              className="rounded-full border border-paper/15 px-3.5 py-1.5 font-mono text-[9.5px] tracking-[0.14em] text-paper/65 uppercase"
            >
              {bullet}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={handleInquire}
          className="group mt-8 inline-flex w-fit items-center gap-2.5 border-b border-paper/25 pb-1.5 text-start text-sm font-semibold text-paper transition-colors duration-300 hover:border-accent-bright hover:text-accent-bright"
        >
          {cta}
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </motion.article>
  );
}

export function Services() {
  const { dict } = useI18n();
  const copy = dict.services;
  const reduce = usePrefersReducedMotion();

  return (
    <section
      id="services"
      data-theme="dark"
      className="relative overflow-hidden bg-forest py-24 text-paper sm:py-28 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 draft-grid-dark opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -start-32 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(125,159,228,0.2),transparent_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-40 bottom-0 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(138,154,148,0.18),transparent_65%)]"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionTag index="02" label={copy.tag} tone="dark" />
            <h2 className="mt-6 font-display text-[clamp(2.7rem,5.8vw,5.2rem)] leading-[0.93] tracking-[-0.022em]">
              {copy.title} {copy.titleEm}
            </h2>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-base leading-relaxed text-paper/65 sm:text-[17px]">
              {copy.intro}
            </p>
            <a
              href="#contact"
              className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-paper transition-colors hover:text-accent-bright"
            >
              {copy.askLink}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
            </a>
          </div>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:mt-16 lg:gap-6">
          {copy.items.map((service, index) => (
            <ServiceCard
              key={service.index}
              service={service}
              index={index}
              reduce={reduce}
              cta={copy.discuss}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
