// Limits and helpers for photo uploads, shared by the admin client and the server actions.
// The browser uploads straight to Supabase Storage through signed upload URLs, so these
// limits must match the "paintings" bucket settings (see supabase/migrations).

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_MB = 20;
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;
export const MAX_IMAGES_PER_BATCH = 30;

const EXT_FOR_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Why a file cannot be uploaded, or null when it can. */
export function imageFileProblem(file: { type: string; size: number }): string | null {
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) return "Use JPG, PNG or WebP.";
  if (file.size <= 0) return "The file is empty.";
  if (file.size > MAX_IMAGE_BYTES) return `Larger than ${MAX_IMAGE_MB} MB.`;
  return null;
}

/**
 * Storage-safe file name: lowercase, only a-z 0-9 . -, single hyphens, extension kept.
 * Falls back to "image" and to the extension of the MIME type when the name has none.
 */
export function safeFileName(name: string, type: string): string {
  const clean = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9.-]+/g, "-").replace(/-{2,}/g, "-").replace(/\.{2,}/g, ".").replace(/^[-.]+|[-.]+$/g, "");
  const dot = name.lastIndexOf(".");
  const rawExt = dot > 0 ? clean(name.slice(dot + 1)).replace(/\./g, "") : "";
  const ext = rawExt || EXT_FOR_TYPE[type] || "jpg";
  const base = clean(clean(dot > 0 ? name.slice(0, dot) : name).slice(0, 80)) || "image";
  return `${base}.${ext}`;
}

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

/** True when `path` is "<prefix>/<uuid>-<safe name>", the shape the upload step creates. */
export function isUploadPath(path: string, prefix: string): boolean {
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return !path.includes("..") && new RegExp(`^${escaped}/${UUID}-[a-z0-9][a-z0-9.-]*$`).test(path);
}
