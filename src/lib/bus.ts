export const INQUIRE_EVENT = "nw:inquire";

export type InquireDetail = {
  title: string;
  category?: string;
};

/** Ask the contact form to pre-fill itself with a project reference. */
export function inquireAbout(detail: InquireDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<InquireDetail>(INQUIRE_EVENT, { detail }),
  );
}
