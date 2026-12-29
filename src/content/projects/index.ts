import type { Locale } from "@/content/locales";
import type { Project } from "./types";
import { enProjects } from "./en";
import { ruProjects } from "./ru";
import { uzProjects } from "./uz";
import { arProjects } from "./ar";

export type { Project, ProjectCategory } from "./types";
export { CATEGORY_ORDER } from "./types";

const PROJECTS: Record<Locale, Project[]> = {
  en: enProjects,
  ru: ruProjects,
  uz: uzProjects,
  ar: arProjects,
};

export function getProjects(locale: Locale): Project[] {
  return PROJECTS[locale];
}
