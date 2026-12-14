// components/admin/ImageManager.tsx
"use client";
import Image from "next/image";
import { useState, useTransition } from "react";
import type { Painting } from "@/lib/types/painting";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";
import {
  deletePaintingImage,
  setPrimaryImage,
  moveImage,
  updateImageAltText,
} from "@/lib/actions/paintings";
import { btn } from "./ui";
import PhotoUploader from "./PhotoUploader";

export default function ImageManager({ painting }: { painting: Painting }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [savedAlt, setSavedAlt] = useState<string | null>(null);

  const sortedImages = [...painting.images].sort((a, b) => a.sortOrder - b.sortOrder);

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

      <PhotoUploader paintingId={painting.id} />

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
