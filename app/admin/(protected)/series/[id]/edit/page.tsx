// app/admin/(protected)/series/[id]/edit/page.tsx
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SeriesForm from "@/components/admin/SeriesForm";
import { PageHeader, StatusBadge, card } from "@/components/admin/ui";
import { getSeriesById, getPaintings } from "@/lib/supabase/queries";
import { updateSeries } from "@/lib/actions/series";
import { primaryImage } from "@/lib/hang";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";

export default async function EditSeriesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [series, paintings] = await Promise.all([getSeriesById(id), getPaintings()]);
  if (!series) notFound();

  const works = paintings.filter((p) => p.seriesId === id);

  return (
    <div>
      <PageHeader title={series.title} back={{ href: "/admin/series", label: "Series" }} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
        <SeriesForm series={series} action={updateSeries.bind(null, id)} />

        <section aria-labelledby="works-title" className={`${card} p-5`}>
          <h2 id="works-title" className="mb-1 text-lead font-medium text-ink">
            Works in this series ({works.length})
          </h2>
          <p className="mb-4 text-xs text-ink-muted">Assign works from each painting&apos;s edit page.</p>
          {works.length === 0 ? (
            <p className="text-sm text-ink-muted">None yet.</p>
          ) : (
            <ul className="space-y-2">
              {works.map((w) => {
                const image = primaryImage(w);
                return (
                  <li key={w.id}>
                    <Link
                      href={`/admin/paintings/${w.id}/edit`}
                      className="flex items-center gap-3 rounded-md p-1 hover:bg-canvas-muted"
                    >
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-mat">
                        {image && (
                          <Image src={getPaintingImageUrl(image.storagePath)} alt="" fill sizes="48px" className="object-cover" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{w.title}</span>
                      <StatusBadge status={w.status} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
