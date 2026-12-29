export type ProjectCategory =
  | "furniture"
  | "desks"
  | "shelving"
  | "kitchens"
  | "tables"
  | "accessories";

export type Project = {
  slug: string;
  title: string;
  category: ProjectCategory;
  /** Short material / size line shown under the card title */
  meta: string;
  image: string;
  gallery?: string[];
  alt: string;
  /** CSS object-position for the portrait grid crop */
  focal?: string;
  description: string;
  specs: { label: string; value: string }[];
  price?: string;
  /** Compact price shown on the portfolio card; modal shows full `price`. */
  priceShort?: string;
  sourcePost: number;
};

/** Filter order used by the portfolio controls. */
export const CATEGORY_ORDER: ("all" | ProjectCategory)[] = [
  "all",
  "furniture",
  "desks",
  "shelving",
  "kitchens",
  "tables",
  "accessories",
];
