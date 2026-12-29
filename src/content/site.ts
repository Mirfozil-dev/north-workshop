/**
 * Language-independent facts about the workshop. Translated copy lives in
 * `src/content/dictionaries/*` and `src/content/projects/*`.
 */
export const SITE = {
  name: "North Workshop",
  shortName: "NW",
  telegramHandle: "@northworkshopcairo",
  telegramUrl: "https://t.me/northworkshopcairo",
  /** Cairo city centre — used for the map-style coordinates in the hero. */
  latitude: "30.0444° N",
  longitude: "31.2357° E",
  countryCode: "EG",
} as const;

/** Section ids in the order they appear on the page. */
export const SECTION_IDS = [
  "services",
  "work",
  "process",
  "materials",
  "contact",
] as const;
