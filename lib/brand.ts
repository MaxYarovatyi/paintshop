// Single source for the shop's public identity and the copy outside the home page.
// Copy keys are null until final text exists; the related block is not rendered while null.
export const SHOP_NAME = "Asi Things";
export const ARTIST_NAME = "Asya Baliuk";

export const CONTACT_EMAIL = "asi.things.art@gmail.com";
/** Full https://t.me/... link. Null hides the link everywhere. */
export const CONTACT_TELEGRAM_URL: string | null = null;
/** Full https://wa.me/... link. Null hides the link everywhere. */
export const CONTACT_WHATSAPP_URL: string | null = null;

export const TAGLINE = "Original paintings, shipped worldwide from Ukraine.";
export const SHIPPING_LINE = "Shipping to Ukraine, Europe, USA";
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

export const META_HOME_DESCRIPTION: string | null = TAGLINE;
export const META_GALLERY_DESCRIPTION: string | null =
  "Browse original abstract and postmodernist paintings available for purchase, shipping worldwide from Ukraine.";
