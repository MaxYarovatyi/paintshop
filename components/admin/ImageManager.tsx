// components/admin/ImageManager.tsx
"use client";
import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import type { Painting } from "@/lib/types/painting";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";
import {
  uploadPaintingImages,
  deletePaintingImage,
  setPrimaryImage,
  moveImage,
  updateImageAltText,
} from "@/lib/actions/paintings";
import { btn } from "./ui";

export default function ImageManager({ painting }: { painting: Painting }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [savedAlt, setSavedAlt] = useState<string | null>(null);

  const sortedImages = [...painting.images].sort((a, b) => a.sortOrder - b.sortOrder);

  async function measureImage(file: File): Promise<{ width: number; height: number }> {
    try {
      // Applies EXIF orientation, like the browser does when it shows the image.
      const bitmap = await createImageBitmap(file);
      const size = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      return size;
    } catch {
      return { width: 0, height: 0 };
    }
  }

  function upload(list: File[]) {
    const images = list.filter((f) => f.type.startsWith("image/"));
    if (images.length === 0) return;
    setError(null);
    startTransition(async () => {
      try {
        const formData = new FormData();
        for (const file of images) {
          const { width, height } = await measureImage(file);
          formData.append("files", file);
          formData.append("widths", String(width));
          formData.append("heights", String(height));
        }
        await uploadPaintingImages(painting.id, painting.slug, formData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      }
    });
  }

  function run(task: () => Promise<unknown>) {
    setError(null);
    startTransition(async () => {
      try {
        await task();
      } catch (err) {
        setError(err instanceof Error ? err.message : "That did not work");
      }
    });
  }

  return (
    <div>
      {error && <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {/* Upload area: click or drop files. */}
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); upload(Array.from(e.dataTransfer.files)); }}
        className={`mb-5 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-6 text-center ${
          dragging ? "border-ink bg-white" : "border-ink/25 bg-white hover:border-ink"
        } ${isPending ? "pointer-events-none opacity-60" : ""}`}
      >
        <span className="font-medium text-ink">{isPending ? "Working…" : "Upload photos"}</span>
        <span className="text-xs text-ink-muted">Click to choose, or drop files here. JPG or PNG.</span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          disabled={isPending}
          className="sr-only"
          onChange={(e) => {
            upload(Array.from(e.target.files ?? []));
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
        />
      </label>

      {sortedImages.length === 0 ? (
        <p className="text-sm text-ink-muted">No photos yet. The first photo you upload becomes the main one.</p>
      ) : (
        <ul className={`grid grid-cols-2 gap-4 ${isPending ? "opacity-70" : ""}`}>
          {sortedImages.map((img, i) => (
            <li key={img.id} className={`rounded-lg border bg-white p-2 ${img.isPrimary ? "border-ink" : "border-canvas-border"}`}>
              <div className="relative aspect-square overflow-hidden rounded bg-mat">
                <Image
                  src={getPaintingImageUrl(img.storagePath)}
                  alt={img.altText || painting.title}
                  fill
                  sizes="(min-width: 1024px) 200px, 45vw"
                  className="object-contain"
                />
                <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-xs font-medium text-ink">
                  {img.isPrimary ? "Main photo" : `#${i + 1}`}
                </span>
              </div>

              <label className="mt-2 block text-xs text-ink-muted" htmlFor={`alt-${img.id}`}>
                Description for screen readers
              </label>
              <input
                id={`alt-${img.id}`}
                type="text"
                defaultValue={img.altText}
                placeholder={painting.title}
                onBlur={(e) => {
                  if (e.target.value === img.altText) return;
                  run(async () => {
                    await updateImageAltText(img.id, painting.id, e.target.value);
                    setSavedAlt(img.id);
                  });
                }}
                className="w-full rounded border border-ink/20 px-2 py-1 text-sm"
              />
              {savedAlt === img.id && <p className="text-xs text-green-800">Saved</p>}

              <div className="mt-2 flex flex-wrap gap-1.5">
                {!img.isPrimary && (
                  <button type="button" onClick={() => run(() => setPrimaryImage(img.id, painting.id))}
                    className={`${btn.secondary} ${btn.small}`}>
                    Make main
                  </button>
                )}
                <button type="button" aria-label="Move earlier" title="Move earlier" disabled={i === 0}
                  onClick={() => run(() => moveImage(painting.id, img.id, "up"))} className={`${btn.secondary} ${btn.small}`}>
                  ←
                </button>
                <button type="button" aria-label="Move later" title="Move later" disabled={i === sortedImages.length - 1}
                  onClick={() => run(() => moveImage(painting.id, img.id, "down"))} className={`${btn.secondary} ${btn.small}`}>
                  →
                </button>
                <button type="button"
                  onClick={() => {
                    if (window.confirm("Delete this photo? This cannot be undone.")) {
                      run(() => deletePaintingImage(img.id, img.storagePath, painting.id));
                    }
                  }}
                  className={`${btn.danger} ${btn.small}`}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
