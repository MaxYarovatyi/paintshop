"use client";
import Image from "next/image";
import type { PaintingImage } from "@/lib/types/painting";
import { useState } from "react";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";
import Lightbox from "./Lightbox";

/**
 * The work on the wall colour, no box. The stage has a fixed height, so the layout does not
 * jump when images of different shapes are selected; on mobile it is capped at 55svh so the
 * title and price stay on the first screen. Other photos are thumbnails below.
 */
export default function ImageViewer({
  images,
  title,
}: {
  images: PaintingImage[];
  title: string;
}) {
  const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
  const [activeIndex, setActiveIndex] = useState(Math.max(sorted.findIndex((i) => i.isPrimary), 0));
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const active = sorted[activeIndex];

  if (!active) return <div aria-hidden className="h-[55svh] w-full bg-mat lg:h-[calc(100dvh-10rem)]" />;

  return (
    <div>
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        className="relative block h-[55svh] w-full cursor-zoom-in lg:h-[calc(100dvh-10rem)] lg:max-h-[860px] lg:min-h-[480px]"
        aria-label="Open full size image"
      >
        <Image
          key={active.id}
          src={getPaintingImageUrl(active.storagePath)}
          alt={active.altText || title}
          fill
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-contain"
          priority
        />
      </button>

      {sorted.length > 1 && (
        <ul className="mt-4 flex gap-2 overflow-x-auto">
          {sorted.map((img, i) => (
            <li key={img.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={`Show image ${i + 1} of ${sorted.length}`}
                aria-current={i === activeIndex}
                className={`relative block h-12 w-12 border sm:h-16 sm:w-16 ${
                  i === activeIndex ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={getPaintingImageUrl(img.storagePath)}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-contain p-0.5"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {lightboxOpen && (
        <Lightbox
          images={sorted}
          initialIndex={activeIndex}
          title={title}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
