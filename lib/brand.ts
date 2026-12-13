// Single source for the shop's public identity and the copy outside the home page.
// Copy keys are null until final text exists; the related block is not rendered while null.
export const SHOP_NAME = "Asi Things";
export const ARTIST_NAME = "Asya Baliuk";

export const CONTACT_EMAIL = "asi.things.art@gmail.com";
/** Full https://t.me/... link. Null hides the link everywhere. */
export const CONTACT_TELEGRAM_URL: string | null = "https://t.me/low_rep_patty";
/** Full https://wa.me/... link. Null hides the link everywhere. */
export const CONTACT_WHATSAPP_URL: string | null = null;
/** Full https://www.instagram.com/... profile link. Null hides the link everywhere. */
export const CONTACT_INSTAGRAM_URL: string | null = "https://www.instagram.com/asi_things/";

/** Social and chat links shown in the footer and on /contact. Unset ones are left out. */
export const CONTACT_LINKS: { label: string; href: string; action: string }[] = [
  CONTACT_INSTAGRAM_URL && { label: "Instagram", href: CONTACT_INSTAGRAM_URL, action: "Open the profile" },
  CONTACT_TELEGRAM_URL && { label: "Telegram", href: CONTACT_TELEGRAM_URL, action: "Open a chat" },
  CONTACT_WHATSAPP_URL && { label: "WhatsApp", href: CONTACT_WHATSAPP_URL, action: "Open a chat" },
].filter((l): l is { label: string; href: string; action: string } => Boolean(l));

export const TAGLINE = "Original paintings, shipped worldwide from Ukraine.";
export const SHIPPING_LINE = "Shipping to Ukraine and Europe";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://paintshop-seven.vercel.app";

/** About page paragraphs. Null hides the About page, its nav link and its sitemap entry. */
export const ABOUT_BODY: string[] | null = null;

export const GALLERY_EMPTY_AVAILABLE: string | null = null;

export const CONTACT_INTRO: string | null =
  "For questions about a specific painting, use the inquiry form on its page. It lets you pick the contact method that works best for you, and we will follow up there directly.";

/** Topic labels of the general inquiry form on /contact. Keys are fixed in lib/inquiries/topics.ts. */
export const INQUIRY_TOPIC_LABELS = {
  commission: "Commission or mural",
  objects: "Objects and masks",
  "music-covers": "Music covers",
  other: "Other question",
} as const;
/** Line under the general inquiry form. The contact email follows as a link. */
export const CONTACT_EMAIL_ALTERNATIVE = "You can also write to us at";

/** Reserved work page: line above the waitlist form, and the form's button. */
export const RESERVED_NOTE = "This work is reserved.";
export const WAITLIST_BUTTON = "Tell me if this work becomes available";
/** Sold work page: link to the contact form with the commission topic preselected. */
export const SOLD_COMMISSION_LINK = "Ask about a similar commission";

/** Inquiry forms: shown under the button while the anti-spam check loads. */
export const FORM_PREPARING = "Preparing the form…";
/** Inquiry forms: shown when the anti-spam check fails. The contact email follows as a link. */
export const FORM_VERIFICATION_FAILED = "Verification did not load. Reload the page, or write to us at";

/**
 * og:description and the Pinterest description of a work without its own description:
 * "{title}, {medium}, {W}×{H} cm. Original painting by {ARTIST_NAME}."
 */
export function paintingSummary(p: { title: string; medium: string | null; widthCm: number; heightCm: number }): string {
  const parts = [p.title, p.medium?.trim(), `${p.widthCm}×${p.heightCm} cm`].filter(Boolean);
  return `${parts.join(", ")}. Original painting by ${ARTIST_NAME}.`;
}

export const META_HOME_DESCRIPTION: string | null = TAGLINE;
export const META_GALLERY_DESCRIPTION: string | null =
  "Browse original abstract and postmodernist paintings available for purchase, shipping worldwide from Ukraine.";
