// Relative-scale hang: a work's display width follows its real width in cm, so a 40 cm
// painting hangs visibly larger than a 20 cm one. The px-per-cm scale per breakpoint lives
// in CSS (.hang in app/globals.css); these numbers mirror it for image `sizes`.

import type { Painting } from "./types/painting";

export const HANG_SCALE_PX = { tablet: 7.5, desktop: 10 } as const;
/** On mobile the widest typical work (this many cm) fills the column. */
export const HANG_MOBILE_FULL_CM = 40;
/** On mobile no work is narrower than this share of the column, so miniatures stay visible. */
export const HANG_MOBILE_MIN_PCT = 45;
/** Works narrower than this hang at this width, so very small works stay visible. */
export const HANG_MIN_CM = 20;
/** Width used when a work has no size. */
const HANG_DEFAULT_CM = 30;

type HangInput = Pick<Painting, "widthCm" | "heightCm" | "images">;

/** Width in cm the work hangs at: its real width, never below HANG_MIN_CM. */
export function hangWidthCm(widthCm: number): number {
  return widthCm > 0 ? Math.max(widthCm, HANG_MIN_CM) : HANG_DEFAULT_CM;
}

export function primaryImage<T extends Pick<Painting, "images">>(p: T) {
  return p.images.find((i) => i.isPrimary) ?? p.images[0];
}

/** Width / height of the photo when its pixel size is known, otherwise of the canvas. */
export function hangRatio(p: HangInput): number {
  const image = primaryImage(p);
  if (image?.widthPx && image.heightPx) return image.widthPx / image.heightPx;
  if (p.widthCm > 0 && p.heightCm > 0) return p.widthCm / p.heightCm;
  return 1;
}

/** Inline custom properties read by .hang-work and .hang-frame. */
export function hangStyle(p: HangInput): Record<string, string | number> {
  return { "--w": hangWidthCm(p.widthCm), "--ratio": hangRatio(p) };
}

/** `sizes` for next/image, matching the CSS widths at each breakpoint. */
export function hangSizes(p: Pick<Painting, "widthCm">): string {
  const w = hangWidthCm(p.widthCm);
  const mobileVw = Math.min(100, Math.max(HANG_MOBILE_MIN_PCT, Math.round((w / HANG_MOBILE_FULL_CM) * 100)));
  return [
    `(min-width: 1024px) ${Math.round(w * HANG_SCALE_PX.desktop)}px`,
    `(min-width: 768px) ${Math.round(w * HANG_SCALE_PX.tablet)}px`,
    `${mobileVw}vw`,
  ].join(", ");
}

const cm = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** "40 × 60 cm", with narrow no-break spaces around the sign, and no break before "cm". */
export function sizeLabel(widthCm: number, heightCm: number): string {
  return `${cm.format(widthCm)}\u202f×\u202f${cm.format(heightCm)}\u00a0cm`;
}

/** Second line of a wall label: medium, then size. */
export function mediumLine(p: Pick<Painting, "medium" | "widthCm" | "heightCm">): string {
  const size = sizeLabel(p.widthCm, p.heightCm);
  return p.medium?.trim() ? `${p.medium.trim()}, ${size}` : size;
}

/** Third line of a wall label. Sold works carry no price. */
export function priceParts(p: Pick<Painting, "status" | "priceUsd">): { price: string | null; note: string | null } {
  if (p.status === "sold") return { price: null, note: "Sold" };
  return { price: usd.format(p.priceUsd), note: p.status === "reserved" ? "Reserved" : null };
}
