import Image from "next/image";
import Link from "next/link";
import WallLabel from "@/components/WallLabel";
import type { Painting } from "@/lib/types/painting";
import { hangSizes, hangStyle, primaryImage } from "@/lib/hang";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";

/**
 * One work on the wall at its relative scale, with its wall label. Must sit inside a
 * `.hang` (or `.hang-row`) container, which sets the px-per-cm scale.
 */
export default function HungWork({
  painting,
  priority = false,
  className = "",
  style,
}: {
  painting: Painting;
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const image = primaryImage(painting);
  return (
    <li className={`hang-work ${className}`} style={{ ...hangStyle(painting), ...style } as React.CSSProperties}>
      <Link href={`/paintings/${painting.slug}`} className="block">
        {/* The frame reserves the space; the mat colour shows only until the photo loads. */}
        <div className="hang-frame">
          {image && (
            <Image
              src={getPaintingImageUrl(image.storagePath)}
              alt={image.altText || painting.title}
              fill
              sizes={hangSizes(painting)}
              priority={priority}
              className="object-contain"
            />
          )}
        </div>
        <WallLabel painting={painting} />
      </Link>
    </li>
  );
}
