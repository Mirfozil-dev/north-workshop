"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import {
  BUDGET_OPTIONS,
  PROJECT_TYPE_OPTIONS,
  PROJECT_TYPES,
} from "@/content/form-options";
import { SITE } from "@/content/site";
import { useI18n } from "@/components/LocaleProvider";
import { INQUIRE_EVENT, type InquireDetail } from "@/lib/bus";
import {
  leadSchema,
  toFieldErrors,
  type FieldErrors,
  type FormErrorMessages,
} from "@/lib/validation";
import { cn, fillTemplate } from "@/lib/utils";
import {
  ArrowRight,
  ArrowUpRight,
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  SpinnerIcon,
  TelegramIcon,
} from "@/components/icons";

const INITIAL_VALUES = {
  name: "",
  contact: "",
  projectType: "",
  budget: "",
  message: "",
  company: "",
};

type FormValues = typeof INITIAL_VALUES;
type Status = "idle" | "submitting" | "error" | "success";

function isProjectType(value?: string): value is (typeof PROJECT_TYPES)[number] {
  return (
    typeof value === "string" &&
    (PROJECT_TYPES as readonly string[]).includes(value)
  );
}

function Field({
  id,
  label,
  error,
  optional = false,
  optionalLabel,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  optionalLabel: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.18em] text-paper/55 uppercase"
      >
        <span>{label}</span>
        {optional && (
          <span className="font-sans text-[11px] tracking-normal text-paper/30 normal-case">
            {optionalLabel}
          </span>
        )}
      </label>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-xs text-red-200/90">
          {error}
        </p>
      )}
    </div>
  );
}

/* The API returns canonical English keys; translate the fields that failed
   back into the visitor's language. */
function localizeServerErrors(
  raw: FieldErrors,
  messages: FormErrorMessages,
): FieldErrors {
  const out: FieldErrors = {};
  (Object.keys(raw) as Array<keyof FieldErrors>).forEach((key) => {
    if (key === "form") return;
    out[key] = messages[key];
  });
  return out;
}

export function ContactForm() {
  const { dict } = useI18n();
  const copy = dict.contact.form;
  const { errors: errorCopy } = copy;

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [mocked, setMocked] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const reduce = usePrefersReducedMotion();

  /* Project / service cards fire this event to pre-fill the brief. */
  useEffect(() => {
    const onInquire = (event: Event) => {
      const detail = (event as CustomEvent<InquireDetail>).detail;
      if (!detail?.title) return;

      setValues((previous) => ({
        ...previous,
        projectType: isProjectType(detail.category)
          ? detail.category
          : previous.projectType,
        message: fillTemplate(copy.prefill, { title: detail.title }),
        company: "",
      }));
      setErrors({});
      setFormMessage(null);
      setTopic(detail.title);
      setStatus((previous) => (previous === "success" ? "idle" : previous));
    };

    window.addEventListener(INQUIRE_EVENT, onInquire);
    return () => window.removeEventListener(INQUIRE_EVENT, onInquire);
  }, [copy.prefill]);

  const focusField = (name: string) => {
    window.requestAnimationFrame(() => {
      const field = formRef.current?.querySelector<HTMLElement>(
        `[name="${name}"]`,
      );
      field?.focus({ preventScroll: false });
    });
  };

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const key = event.target.name as keyof FormValues;
    const value = event.target.value;
    setValues((previous) => ({ ...previous, [key]: value }));

    if (key !== "company" && errors[key]) {
      setErrors((previous) => ({ ...previous, [key]: undefined }));
    }
    if (status === "error") {
      setStatus("idle");
      setFormMessage(null);
    }
  };

  const clearTopic = () => {
    setTopic(null);
    setValues((previous) => ({
      ...previous,
      projectType: "",
      message: "",
    }));
  };

  const resetForm = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setFormMessage(null);
    setTopic(null);
    setMocked(false);
    setFirstName("");
    setStatus("idle");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    setFormMessage(null);

    const payload = {
      name: values.name.trim(),
      contact: values.contact.trim(),
      projectType: values.projectType,
      budget: values.budget,
      message: values.message.trim(),
      company: values.company,
    };

    const parsed = leadSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors = toFieldErrors(parsed.error, errorCopy);
      setErrors(fieldErrors);
      const firstKey = Object.keys(fieldErrors)[0];
      if (firstKey) focusField(firstKey);
      return;
    }

    setErrors({});
    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        errors?: FieldErrors;
        mocked?: boolean;
      } | null;

      if (!response.ok || !data?.ok) {
        if (data?.errors) {
          const fieldErrors = localizeServerErrors(data.errors, errorCopy);
          setErrors(fieldErrors);
          const firstKey = Object.keys(fieldErrors)[0];
          if (firstKey) focusField(firstKey);
        }
        setFormMessage(
          response.status === 429 ? errorCopy.rateLimited : errorCopy.generic,
        );
        setStatus("error");
        return;
      }

      const first = values.name.trim().split(/\s+/)[0] || "";
      setFirstName(first);
      setMocked(Boolean(data.mocked));
      setStatus("success");
    } catch {
      setFormMessage(errorCopy.network);
      setStatus("error");
    }
  };

  const fieldClass = (hasError?: boolean) =>
    cn(
      "contact-input w-full appearance-none rounded-none border-0 border-b bg-transparent px-0 pt-2 pb-3 text-[15px] text-paper transition-colors duration-300 placeholder:text-paper/25 focus:border-accent-mid focus:outline-none",
      hasError ? "border-red-300/80" : "border-paper/20",
    );

  const selectClass = (value: string, hasError?: boolean) =>
    cn(fieldClass(hasError), "cursor-pointer pe-8", !value && "text-paper/35");

  const submitting = status === "submitting";
  const displayName = firstName || copy.successDefaultName;

  return (
    <div className="relative overflow-hidden rounded-[30px] border border-paper/12 bg-paper/[0.055] p-6 shadow-[0_40px_90px_-50px_rgba(0,0,0,0.85)] backdrop-blur-sm sm:p-8 lg:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -end-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(125,159,228,0.24),transparent_65%)]"
      />

      {status === "success" ? (
        <motion.div
          key="success"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex min-h-[540px] flex-col justify-center py-4"
          aria-live="polite"
        >
          <motion.span
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 220, damping: 18 }}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-mid text-ink"
          >
            <CheckIcon className="h-7 w-7" strokeWidth={2.2} />
          </motion.span>

          <p className="mt-8 font-mono text-[10px] tracking-[0.22em] text-accent-bright uppercase">
            {copy.success.eyebrow}
          </p>
          <h3 className="mt-3 font-display text-[clamp(2.3rem,4vw,3.4rem)] leading-[0.96] text-balance">
            {copy.success.title}
            <span className="text-accent-bright">.</span>
          </h3>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-paper/65">
            {fillTemplate(copy.success.body, { name: displayName })}
          </p>

          {mocked && process.env.NODE_ENV !== "production" && (
            <p className="mt-5 rounded-2xl border border-accent-mid/30 bg-accent-mid/10 px-4 py-3 text-xs leading-relaxed text-accent-bright">
              {copy.success.demoBefore}{" "}
              <code className="font-mono" dir="ltr">
                TELEGRAM_BOT_TOKEN
              </code>{" "}
              {copy.success.demoMiddle}{" "}
              <code className="font-mono" dir="ltr">
                TELEGRAM_CHAT_ID
              </code>{" "}
              {copy.success.demoAfter}
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-12 items-center gap-2.5 rounded-full border border-paper/20 px-5 text-sm font-semibold text-paper transition-colors duration-300 hover:bg-paper/10"
            >
              {copy.success.another}
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={SITE.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-paper px-5 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-cream"
            >
              <TelegramIcon className="h-4 w-4" />
              {dict.cta.telegram}
            </a>
          </div>
        </motion.div>
      ) : (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          aria-busy={submitting}
          className="relative"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.22em] text-accent-bright uppercase">
                {copy.eyebrow}
              </p>
              <h3 className="mt-2 font-display text-[2rem] leading-[1.05] text-balance sm:text-[2.4rem]">
                {copy.title}
              </h3>
            </div>
            <span className="hidden shrink-0 items-center gap-2 rounded-full border border-paper/15 px-3.5 py-2 font-mono text-[9px] tracking-[0.16em] text-paper/50 uppercase sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-mid" />
              {copy.noObligation}
            </span>
          </div>

          <AnimatePresence initial={false}>
            {topic && (
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0, marginTop: 0 }}
                animate={
                  reduce
                    ? { opacity: 1 }
                    : { opacity: 1, height: "auto", marginTop: 20 }
                }
                exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-accent-mid/30 bg-accent-mid/10 px-4 py-3">
                  <p className="text-[13px] leading-snug text-accent-bright">
                    <span className="mb-0.5 block font-mono text-[9px] tracking-[0.18em] text-accent-bright/80 uppercase">
                      {copy.enquiringAbout}
                    </span>
                    {topic}
                  </p>
                  <button
                    type="button"
                    aria-label={copy.clearTopic}
                    onClick={clearTopic}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-accent-bright transition-colors duration-300 hover:bg-paper/10"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Honeypot — hidden from people, tempting to bots. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-auto -start-[9999px] h-px w-px overflow-hidden opacity-0"
          >
            <label htmlFor="company">Company</label>
            <input
              id="company"
              name="company"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.company}
              onChange={handleChange}
            />
          </div>

          <div className="mt-7 grid gap-x-6 gap-y-6 sm:grid-cols-2">
            <Field
              id="name"
              label={copy.labels.name}
              error={errors.name}
              optionalLabel={copy.optional}
            >
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder={copy.placeholders.name}
                value={values.name}
                onChange={handleChange}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                className={fieldClass(Boolean(errors.name))}
              />
            </Field>

            <Field
              id="contact-detail"
              label={copy.labels.contact}
              error={errors.contact}
              optionalLabel={copy.optional}
            >
              <input
                id="contact-detail"
                name="contact"
                type="text"
                autoComplete="tel"
                placeholder={copy.placeholders.contact}
                value={values.contact}
                onChange={handleChange}
                aria-invalid={Boolean(errors.contact)}
                aria-describedby={
                  errors.contact ? "contact-detail-error" : undefined
                }
                className={fieldClass(Boolean(errors.contact))}
              />
            </Field>

            <Field
              id="projectType"
              label={copy.labels.projectType}
              error={errors.projectType}
              optionalLabel={copy.optional}
            >
              <div className="relative">
                <select
                  id="projectType"
                  name="projectType"
                  value={values.projectType}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.projectType)}
                  aria-describedby={
                    errors.projectType ? "projectType-error" : undefined
                  }
                  className={cn(
                    selectClass(values.projectType, Boolean(errors.projectType)),
                    "[&>option]:bg-cream [&>option]:text-ink",
                  )}
                >
                  <option value="" disabled>
                    {copy.placeholders.projectType}
                  </option>
                  {PROJECT_TYPE_OPTIONS.map((option) => (
                    <option key={option.key} value={option.value}>
                      {copy.projectTypes[option.key]}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute end-1 bottom-4 h-4 w-4 text-paper/45"
                />
              </div>
            </Field>

            <Field
              id="budget"
              label={copy.labels.budget}
              optional
              optionalLabel={copy.optional}
              error={errors.budget}
            >
              <div className="relative">
                <select
                  id="budget"
                  name="budget"
                  value={values.budget}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.budget)}
                  aria-describedby={errors.budget ? "budget-error" : undefined}
                  className={cn(
                    selectClass(values.budget, Boolean(errors.budget)),
                    "[&>option]:bg-cream [&>option]:text-ink",
                  )}
                >
                  <option value="">{copy.placeholders.budget}</option>
                  {BUDGET_OPTIONS.map((option) => (
                    <option key={option.key} value={option.value}>
                      {copy.budgets[option.key]}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute end-1 bottom-4 h-4 w-4 text-paper/45"
                />
              </div>
            </Field>

            <div className="sm:col-span-2">
              <Field
                id="message"
                label={copy.labels.message}
                error={errors.message}
                optionalLabel={copy.optional}
              >
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  placeholder={copy.placeholders.message}
                  value={values.message}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "message-error" : undefined}
                  className={cn(
                    fieldClass(Boolean(errors.message)),
                    "min-h-[112px] resize-y leading-relaxed",
                  )}
                />
              </Field>
            </div>
          </div>

          {formMessage && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-300/30 bg-red-400/10 px-4 py-3 text-sm leading-relaxed text-red-100"
            >
              {formMessage}
            </div>
          )}

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[16rem] text-xs leading-relaxed text-paper/40">
              {copy.privacy}
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex h-[52px] shrink-0 items-center justify-center gap-3 rounded-full bg-paper pe-2.5 ps-6 text-sm font-semibold text-ink transition-all duration-300 hover:bg-cream disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <SpinnerIcon className="h-4 w-4" />
                  {copy.sending}
                </>
              ) : (
                <>
                  {copy.submit}
                  <span className="icon-turn flex h-9 w-9 items-center justify-center rounded-full bg-ink text-cream">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
