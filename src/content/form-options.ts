import type { ProjectCategory } from "@/content/projects/types";

/**
 * Canonical (English) option values sent to /api/contact. The visible labels
 * are translated in each dictionary, but these strings stay the same in every
 * language so leads in Telegram and server-side validation remain consistent.
 */
export const PROJECT_TYPE_OPTIONS = [
  { key: "custom", value: "Custom furniture" },
  { key: "kitchen", value: "Kitchen / fitted storage" },
  { key: "desk", value: "Desk / workspace" },
  { key: "shelving", value: "Shelving / storage" },
  { key: "small", value: "Reading stand / small piece" },
  { key: "metal", value: "Metal fabrication" },
  { key: "other", value: "Something else" },
] as const;

export type ProjectTypeKey = (typeof PROJECT_TYPE_OPTIONS)[number]["key"];

export const PROJECT_TYPES = PROJECT_TYPE_OPTIONS.map(
  (option) => option.value,
) as [
  "Custom furniture",
  "Kitchen / fitted storage",
  "Desk / workspace",
  "Shelving / storage",
  "Reading stand / small piece",
  "Metal fabrication",
  "Something else",
];

export const PROJECT_TYPE_BY_KEY: Record<ProjectTypeKey, string> = {
  custom: "Custom furniture",
  kitchen: "Kitchen / fitted storage",
  desk: "Desk / workspace",
  shelving: "Shelving / storage",
  small: "Reading stand / small piece",
  metal: "Metal fabrication",
  other: "Something else",
};

export const BUDGET_OPTIONS = [
  { key: "unsure", value: "Not sure yet" },
  { key: "under5k", value: "Under 5,000 EGP" },
  { key: "mid", value: "5,000 – 15,000 EGP" },
  { key: "high", value: "15,000 – 50,000 EGP" },
  { key: "over50k", value: "50,000+ EGP" },
] as const;

export type BudgetKey = (typeof BUDGET_OPTIONS)[number]["key"];

export const BUDGETS = BUDGET_OPTIONS.map((option) => option.value) as [
  "Not sure yet",
  "Under 5,000 EGP",
  "5,000 – 15,000 EGP",
  "15,000 – 50,000 EGP",
  "50,000+ EGP",
];

export const BUDGET_BY_KEY: Record<BudgetKey, string> = {
  unsure: "Not sure yet",
  under5k: "Under 5,000 EGP",
  mid: "5,000 – 15,000 EGP",
  high: "15,000 – 50,000 EGP",
  over50k: "50,000+ EGP",
};

/** Maps a portfolio category to the canonical quote-form project type. */
export const CATEGORY_TO_INQUIRY: Record<ProjectCategory, string> = {
  furniture: "Custom furniture",
  desks: "Desk / workspace",
  shelving: "Shelving / storage",
  kitchens: "Kitchen / fitted storage",
  tables: "Custom furniture",
  accessories: "Reading stand / small piece",
};
