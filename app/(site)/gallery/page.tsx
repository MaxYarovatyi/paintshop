import Link from "next/link";
import { Suspense } from "react";
import FilterBar, { buildHref } from "@/components/gallery/FilterBar";
import HungWork from "@/components/gallery/HungWork";
import PageContainer from "@/components/layout/PageContainer";
import { GALLERY_EMPTY_AVAILABLE, META_GALLERY_DESCRIPTION } from "@/lib/brand";
import { getPublicPaintings } from "@/lib/supabase/publicQueries";

export const metadata = {
  title: "Works",
  description: META_GALLERY_DESCRIPTION ?? undefined,
};

type GalleryParams = Promise<{ tag?: string; available?: string }>;

export default function GalleryPage({ searchParams }: { searchParams: GalleryParams }) {
  return (
    <PageContainer className="py-10 md:py-16">
      <h1 className="mb-6 text-heading font-medium text-ink">Works</h1>
      {/* The filter lives in the query string, which is request-time data.
          The works themselves come from one cached list and are filtered here. */}
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <GalleryContent searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}

async function GalleryContent({ searchParams }: { searchParams: GalleryParams }) {
  const { tag, available } = await searchParams;
  const availableOnly = available === "true";

  const all = await getPublicPaintings();
  const tags = Array.from(new Set(all.flatMap((p) => p.tags))).sort();
  const paintings = all.filter(
    (p) => (!tag || p.tags.includes(tag)) && (!availableOnly || p.status === "available"),
  );

  return (
    <>
      <FilterBar tags={tags} activeTag={tag} availableOnly={availableOnly} />
      {paintings.length > 0 ? (
        <ul className="hang">
          {paintings.map((p, i) => (
            <HungWork key={p.id} painting={p} priority={i < 3} />
          ))}
        </ul>
      ) : (
        <div className="py-16">
          {availableOnly && GALLERY_EMPTY_AVAILABLE && <p className="mb-4 max-w-[60ch] text-ink">{GALLERY_EMPTY_AVAILABLE}</p>}
          <Link
            href={availableOnly ? buildHref({ tag }, {}) : "/gallery"}
            className="inline-flex min-h-11 items-center text-ink underline underline-offset-4"
          >
            Show all works
          </Link>
        </div>
      )}
    </>
  );
}
