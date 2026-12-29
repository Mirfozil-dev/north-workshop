import { z } from "zod";
import { BUDGETS, PROJECT_TYPES } from "@/content/form-options";

/**
 * Canonical lead schema. Option values are always the English constants from
 * `form-options.ts`, so the API and Telegram message stay consistent no matter
 * which language the visitor used. Default messages are English; the client
 * localises them through `toFieldErrors(error, messages)`.
 */
export const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please tell us your name.")
    .max(80, "That name is a little too long."),
  contact: z
    .string()
    .trim()
    .min(4, "Add a phone number, WhatsApp or Telegram username.")
    .max(120, "That contact is a little too long."),
  projectType: z.enum(PROJECT_TYPES, {
    message: "Choose a project type.",
  }),
  budget: z.enum(BUDGETS).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more — at least 10 characters.")
    .max(3000, "Please keep it under 3000 characters."),
  /** Honeypot field — real users never see it, bots love filling it in. */
  company: z.string().max(200).optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

export type LeadField = keyof Omit<LeadInput, "company"> | "form";

export type FieldErrors = Partial<Record<LeadField, string>>;

/** Localised messages for the fields that can fail validation. */
export type FormErrorMessages = {
  name: string;
  contact: string;
  projectType: string;
  budget: string;
  message: string;
  tooLong: string;
};

const LOCALISABLE_FIELDS: ReadonlyArray<keyof FormErrorMessages> = [
  "name",
  "contact",
  "projectType",
  "budget",
  "message",
];

export function toFieldErrors(
  error: z.ZodError,
  messages?: FormErrorMessages,
): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key !== "string" || key in out) continue;
    let message = issue.message;
    if (
      messages &&
      (LOCALISABLE_FIELDS as readonly string[]).includes(key)
    ) {
      message =
        issue.code === "too_big"
          ? messages.tooLong
          : messages[key as "name" | "contact" | "projectType" | "budget" | "message"];
    }
    out[key as LeadField] = message;
  }
  return out;
}
