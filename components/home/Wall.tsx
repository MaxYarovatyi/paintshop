import Image from "next/image";
import Link from "next/link";
import WallLabel from "@/components/WallLabel";
import WallCarousel from "@/components/home/WallCarousel";
import type { Painting } from "@/lib/types/painting";
import { hangRatio, hangWidthCm, primaryImage } from "@/lib/hang";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";
import { wallGeometry } from "@/lib/wall";

/** Phones show one work, tablets two, desktops three; a work is never wider than that share. */
const SLIDE_SIZES = "(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 90vw";

function Slide({ painting, priority }: { painting: Painting; priority: boolean }) {
  const image = primaryImage(painting);
  return (
    <Link href={`/paintings/${painting.slug}`} className="block">
      {/* The frame reserves the space; the mat colour shows only until the photo loads. */}
      <div className="hang-frame">
        {image && (
          <Image
            src={getPaintingImageUrl(image.storagePath)}
            alt={image.altText || painting.title}
            fill
            sizes={SLIDE_SIZES}
            priority={priority}
            className="object-contain"
          />
        )}
      </div>
      <WallLabel painting={painting} />
    </Link>
  );
}

/**
 * The first screen: works at relative scale, enlarged to fill the screen, stepping along on
 * their own. All sizing is CSS from these numbers, so the server render is already in place.
 */
export default function Wall({ paintings }: { paintings: Painting[] }) {
  if (paintings.length === 0) return null;
  const widths = paintings.map((p) => hangWidthCm(p.widthCm));
  const ratios = paintings.map((p) => hangRatio(p));
  const geometry = wallGeometry(widths, ratios);
  const slides = paintings.map((p, i) => ({
    key: p.id,
    w: widths[i],
    ratio: ratios[i],
    node: <Slide painting={p} priority={i < 3} />,
  }));
  const clones = paintings.slice(0, geometry.clones).map((p, i) => ({
    key: `${p.id}-copy`,
    w: widths[i],
    ratio: ratios[i],
    node: <Slide painting={p} priority={false} />,
  }));
  return <WallCarousel slides={slides} clones={clones} geometry={geometry} />;
}
