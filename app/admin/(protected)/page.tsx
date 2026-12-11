// app/admin/(protected)/page.tsx
import Image from "next/image";
import Link from "next/link";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import { PageHeader, Pill, StatusBadge, btn, card } from "@/components/admin/ui";
import { deletePainting } from "@/lib/actions/paintings";
import { primaryImage, sizeLabel } from "@/lib/hang";
import { getAllSeries, getPaintings } from "@/lib/supabase/queries";
import type { Painting, PaintingStatus } from "@/lib/types/painting";
import { formatPrice } from "@/lib/utils/formatPrice";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";

const FILTERS: { key: "" | PaintingStatus; label: string }[] = [
  { key: "", label: "All" },
  { key: "available", label: "Available" },
  { key: "reserved", label: "Reserved" },
  { key: "sold", label: "Sold" },
  { key: "draft", label: "Draft" },
];

/** Things worth fixing before a work goes out, shown next to its title. */
function warnings(p: Painting): string[] {
  const w: string[] = [];
  if (p.images.length === 0) w.push("No photos");
  if (p.widthCm < 5 || p.heightCm < 5) w.push("Check size");
  if (!p.medium?.trim()) w.push("No medium");
  return w;
}

export default async function AdminPaintingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const { status } = await searchParams;
  const active = FILTERS.find((f) => f.key === status)?.key ?? "";

  const [paintings, seriesList] = await Promise.all([getPaintings(), getAllSeries()]);
  const seriesTitle = new Map(seriesList.map((s) => [s.id, s.title]));
  const count = (k: "" | PaintingStatus) => (k ? paintings.filter((p) => p.status === k).length : paintings.length);
  const shown = active ? paintings.filter((p) => p.status === active) : paintings;

  return (
    <div>
      <PageHeader title="Paintings">
        <Link href="/admin/paintings/new" className={btn.primary}>
          + New painting
        </Link>
      </PageHeader>

      <nav aria-label="Filter by status" className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key ? `/admin?status=${f.key}` : "/admin"}
            aria-current={active === f.key ? "page" : undefined}
            className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-sm ${
              active === f.key ? "border-ink bg-ink text-canvas" : "border-canvas-border bg-white text-ink hover:border-ink"
            }`}
          >
            {f.label}
            <span className={active === f.key ? "text-canvas/70" : "text-ink-muted"}>{count(f.key)}</span>
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <div className={`${card} p-10 text-center text-ink-muted`}>
          {paintings.length === 0 ? "No paintings yet. Add the first one." : "No paintings with this status."}
        </div>
      ) : (
        <ul className={`${card} divide-y divide-canvas-border`}>
          {/* Column titles, desktop only. */}
          <li className="hidden grid-cols-[72px_minmax(0,1fr)_110px_90px_120px_140px_auto] items-center gap-4 px-4 py-2 text-xs font-medium text-ink-muted md:grid">
            <span>Photo</span>
            <span>Title</span>
            <span>Status</span>
            <span>Price</span>
            <span>Size</span>
            <span>Series</span>
            <span className="sr-only">Actions</span>
          </li>
          {shown.map((p) => {
            const image = primaryImage(p);
            const warn = warnings(p);
            const editHref = `/admin/paintings/${p.id}/edit`;
            return (
              <li
                key={p.id}
                className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-4 py-3 md:grid-cols-[72px_minmax(0,1fr)_110px_90px_120px_140px_auto]"
              >
                <Link href={editHref} className="row-span-3 block md:row-span-1" aria-label={`Edit ${p.title}`}>
                  <div className="relative h-[72px] w-[72px] overflow-hidden rounded bg-mat">
                    {image && (
                      <Image
                        src={getPaintingImageUrl(image.storagePath)}
                        alt=""
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    )}
                  </div>
                </Link>

                <div className="min-w-0">
                  <Link href={editHref} className="font-medium text-ink hover:underline">
                    {p.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {p.isFeatured && <Pill tone="info">Featured</Pill>}
                    {warn.map((w) => (
                      <Pill key={w} tone="warn">
                        {w}
                      </Pill>
                    ))}
                    {/* Status and price inline on phones, where there are no columns. */}
                    <span className="md:hidden">
                      <StatusBadge status={p.status} />
                    </span>
                    <span className="text-sm text-ink md:hidden">{formatPrice(p.priceUsd)}</span>
                  </div>
                </div>

                <span className="hidden md:block">
                  <StatusBadge status={p.status} />
                </span>
                <span className="hidden text-sm text-ink md:block">{formatPrice(p.priceUsd)}</span>
                <span className="hidden text-sm text-ink-muted md:block">{sizeLabel(p.widthCm, p.heightCm)}</span>
                <span className="hidden truncate text-sm text-ink-muted md:block">
                  {p.seriesId ? seriesTitle.get(p.seriesId) : "None"}
                </span>

                <div className="col-start-2 flex flex-wrap items-center gap-2 md:col-start-auto md:justify-end">
                  <Link href={editHref} className={`${btn.secondary} ${btn.small}`}>
                    Edit
                  </Link>
                  {p.status !== "draft" && (
                    <Link href={`/paintings/${p.slug}`} target="_blank" className={`${btn.ghost} ${btn.small}`}>
                      View
                    </Link>
                  )}
                  <form action={deletePainting.bind(null, p.id)}>
                    <ConfirmSubmit
                      message={`Delete "${p.title}" and all its photos? This cannot be undone.`}
                      className={`${btn.danger} ${btn.small}`}
                    >
                      Delete
                    </ConfirmSubmit>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
