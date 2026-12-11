import type { Painting } from "@/lib/types/painting";

/**
 * Display ratio (width / height) of the work's main photo. Uses the stored pixel size
 * when known, otherwise the canvas size in cm. Clamped to avoid extreme shapes.
 */
export function paintingRatio(p: Painting): number {
  const image = p.images.find((i) => i.isPrimary) ?? p.images[0];
  const raw =
    image?.widthPx && image.heightPx
      ? image.widthPx / image.heightPx
      : p.widthCm / p.heightCm;
  return Math.min(Math.max(raw, 0.5), 2);
}
