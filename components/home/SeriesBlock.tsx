import Link from "next/link";
import HungWork from "@/components/gallery/HungWork";
import PageContainer from "@/components/layout/PageContainer";
import type { Painting } from "@/lib/types/painting";
import type { Series } from "@/lib/types/series";

export default function SeriesBlock({
  series,
  paintings,
}: {
  series: Series;
  paintings: Painting[];
}) {
  return (
    <section aria-labelledby="series-title" className="py-16 md:py-24">
      <PageContainer>
        <div className="mb-10 md:mb-14">
          <p className="mb-2 text-caption text-ink-muted">Current series</p>
          <h2 id="series-title" className="text-heading font-medium text-ink">{series.title}</h2>
          {series.intro && <p className="reading mt-4 text-lead text-ink font-light">{series.intro}</p>}
        </div>

        <ul className="hang">
          {paintings.map((p) => (
            <HungWork key={p.id} painting={p} />
          ))}
        </ul>

        {/* A dedicated series page does not exist yet, so this goes to the gallery. */}
        <Link
          href="/gallery"
          className="mt-12 inline-flex min-h-11 items-center text-ink underline underline-offset-4"
        >
          View the series
        </Link>
      </PageContainer>
    </section>
  );
}
