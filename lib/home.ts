// Content for the home page, editable without touching components.
// Copy keys are null until final text exists; the related block is not rendered while null.

export const HOME_INTRO: string | null = null;

export const DESIGNERS_HEADING: string | null = null;
export const DESIGNERS_LINES: string[] | null = null;
export const DESIGNERS_CTA: string | null = "Request the lookbook";
export const DESIGNERS_HREF = "/contact#designers";

export const ABOUT_TEASER: string | null = null;
/** Storage path of the portrait in the "paintings" bucket. */
export const ABOUT_PORTRAIT_PATH: string | null = null;

export interface HomeLine {
  key: string;
  title: string;
  text: string | null;
  href: string;
  linkLabel: string;
  /** Storage path in the "paintings" bucket. */
  imagePath: string | null;
}

/** What the artist makes. A line is shown only once it has both an image and text. */
export const HOME_LINES: HomeLine[] = [
  { key: "paintings", title: "Paintings", text: null, href: "/gallery", linkLabel: "View paintings", imagePath: null },
  { key: "objects", title: "Objects", text: null, href: "/contact", linkLabel: "Ask about objects", imagePath: null },
  { key: "murals", title: "Murals and commissions", text: null, href: "/contact", linkLabel: "Discuss a project", imagePath: null },
];
