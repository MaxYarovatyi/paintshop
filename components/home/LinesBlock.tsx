import Image from "next/image";
import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";
import { HOME_LINES } from "@/lib/home";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";

/** What the artist makes. `fallbackPaintingPath` fills the Paintings column when it has no image of its own. */
export default function LinesBlock({ fallbackPaintingPath }: { fallbackPaintingPath?: string | null }) {
  // A line is shown only once it has both an image and text.
  const lines = HOME_LINES.flatMap((line) => {
    const path = line.imagePath ?? (line.key === "paintings" ? fallbackPaintingPath : null);
    return path && line.text ? [{ ...line, path, text: line.text }] : [];
  });
  if (lines.length === 0) return null;

  return (
    <section className="py-16 md:py-24">
      <PageContainer>
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8 lg:gap-12">
          {lines.map((line) => {
            return (
              <div key={line.key}>
                <div className="relative mb-5 aspect-[4/5] max-h-[60svh] w-full md:max-h-[50svh]">
                  <Image
                    src={getPaintingImageUrl(line.path)}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-contain"
                  />
                </div>
                <h2 className="mb-2 text-lead font-medium text-ink">{line.title}</h2>
                <p className="mb-3 text-ink">{line.text}</p>
                <Link
                  href={line.href}
                  className="inline-flex min-h-11 items-center text-ink underline underline-offset-4"
                >
                  {line.linkLabel}
                </Link>
              </div>
            );
          })}
        </div>
      </PageContainer>
    </section>
  );
}
