// app/admin/(protected)/series/page.tsx
import Image from "next/image";
import Link from "next/link";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import { PageHeader, Pill, btn, card } from "@/components/admin/ui";
import { getAllSeries, getPaintings } from "@/lib/supabase/queries";
import { deleteSeries } from "@/lib/actions/series";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";
import { primaryImage } from "@/lib/hang";

const STATUS = {
  coming: { label: "Coming soon, hidden", tone: "warn" },
  live: { label: "Live", tone: "good" },
  archive: { label: "Archive", tone: "neutral" },
} as const;

export default async function AdminSeriesPage() {
  const [seriesList, paintings] = await Promise.all([getAllSeries(), getPaintings()]);

  return (
    <div>
      <PageHeader title="Series">
        <Link href="/admin/series/new" className={btn.primary}>
          + New series
        </Link>
      </PageHeader>

      {seriesList.length === 0 ? (
        <div className={`${card} p-10 text-center text-ink-muted`}>No series yet.</div>
      ) : (
        <ul className={`${card} divide-y divide-canvas-border`}>
          {seriesList.map((s) => {
            const works = paintings.filter((p) => p.seriesId === s.id);
            // The cover, or the first work's main photo when there is no cover.
            const firstWork = works[0] ? primaryImage(works[0]) : undefined;
            const thumb = s.coverImagePath ?? firstWork?.storagePath ?? null;
            const editHref = `/admin/series/${s.id}/edit`;
            return (
              <li key={s.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                <Link href={editHref} aria-label={`Edit ${s.title}`} className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded bg-mat">
                  {thumb && (
                    <Image src={getPaintingImageUrl(thumb)} alt="" fill sizes="72px" className="object-cover" />
                  )}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={editHref} className="font-medium text-ink hover:underline">
                    {s.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
                    <Pill tone={STATUS[s.status].tone}>{STATUS[s.status].label}</Pill>
                    <span>
                      {works.length} {works.length === 1 ? "work" : "works"}
                    </span>
                    {s.releaseDate && <span>Release {s.releaseDate}</span>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={editHref} className={`${btn.secondary} ${btn.small}`}>
                    Edit
                  </Link>
                  {works.length > 0 ? (
                    <span className="text-xs text-ink-muted" title="Move its works to another series first">
                      Has works, cannot delete
                    </span>
                  ) : (
                    <form action={deleteSeries.bind(null, s.id)}>
                      <ConfirmSubmit
                        message={`Delete the series "${s.title}"? This cannot be undone.`}
                        className={`${btn.danger} ${btn.small}`}
                      >
                        Delete
                      </ConfirmSubmit>
                    </form>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
