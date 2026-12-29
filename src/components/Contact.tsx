"use client";

import { SITE } from "@/content/site";
import { useI18n } from "@/components/LocaleProvider";
import { CONTAINER, cn } from "@/lib/utils";
import { Reveal } from "@/components/Reveal";
import { SectionTag } from "@/components/ui/SectionTag";
import { ContactForm } from "@/components/ContactForm";
import { BlueprintDesk } from "@/components/BlueprintDesk";
import { ArrowUpRight, MapPinIcon, TelegramIcon } from "@/components/icons";

export function Contact() {
  const { dict } = useI18n();
  const copy = dict.contact;

  return (
    <section
      id="contact"
      data-theme="dark"
      className="relative overflow-hidden bg-forest py-24 text-paper sm:py-28 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 draft-grid-dark opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 start-[-10%] h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(circle,rgba(46,85,176,0.32),transparent_64%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-[-12%] bottom-[-10%] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(138,154,148,0.16),transparent_65%)]"
      />

      <div className={cn(CONTAINER, "relative")}>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Invitation */}
          <div className="lg:col-span-5">
            <Reveal>
              <SectionTag index="07" label={copy.tag} tone="dark" />
            </Reveal>

            <Reveal delay={0.05}>
              <h2 className="mt-6 font-display text-[clamp(2.8rem,5.3vw,4.9rem)] leading-[0.95] tracking-[-0.022em] text-balance">
                {copy.title} {copy.titleEm}
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-6 max-w-md text-base leading-relaxed text-paper/65 sm:text-[17px]">
                {copy.intro}
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-8 space-y-3">
                <a
                  href={SITE.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-paper/12 bg-paper/[0.05] px-5 py-4 transition-colors duration-300 hover:border-paper/25 hover:bg-paper/[0.09]"
                >
                  <span className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-mid/15 text-accent-bright">
                      <TelegramIcon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-[15px] font-semibold">
                        <bdi dir="ltr">{SITE.telegramHandle}</bdi>
                      </span>
                      <span className="mt-0.5 block text-xs text-paper/50">
                        {copy.telegramNote}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-paper/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-paper rtl:group-hover:-translate-x-0.5" />
                </a>

                <div className="flex items-center gap-3.5 rounded-2xl border border-paper/12 px-5 py-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper/[0.06] text-accent-bright">
                    <MapPinIcon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold">
                      {copy.locationTitle}
                    </span>
                    <span className="mt-0.5 block text-xs text-paper/50">
                      {copy.locationNote}
                    </span>
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="mt-8">
                <p className="font-mono text-[10px] tracking-[0.2em] text-paper/40 uppercase">
                  {copy.nextLabel}
                </p>
                <ol className="mt-4 space-y-3">
                  {copy.nextSteps.map((step, index) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 text-sm leading-snug text-paper/70"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-paper/10 font-mono text-[9px] text-accent-bright">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>

            <Reveal delay={0.25} className="mt-8 hidden lg:motion-safe:block">
              <BlueprintDesk
                caption={copy.deskCaption}
                captionRight={copy.deskCaptionRight}
              />
            </Reveal>
          </div>

          {/* Form */}
          <Reveal delay={0.12} className="lg:col-span-6 lg:col-start-7">
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
