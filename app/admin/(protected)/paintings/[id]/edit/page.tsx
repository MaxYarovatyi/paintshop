// app/admin/(protected)/paintings/[id]/edit/page.tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import PaintingForm from "@/components/admin/PaintingForm";
import ImageManager from "@/components/admin/ImageManager";
import { PageHeader, StatusBadge, btn, card } from "@/components/admin/ui";
import { getAllSeries, getPaintingById } from "@/lib/supabase/queries";
import { updatePainting } from "@/lib/actions/paintings";

export default async function EditPaintingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [painting, seriesList] = await Promise.all([
    getPaintingById(id),
    getAllSeries(),
  ]);
  if (!painting) notFound();

  const updateWithId = updatePainting.bind(null, id);

  return (
    <div>
      <PageHeader title={painting.title} back={{ href: "/admin", label: "Paintings" }}>
        <StatusBadge status={painting.status} />
        {painting.status === "draft" ? (
          <span className="text-sm text-ink-muted">Visible only in admin</span>
        ) : (
          <Link href={`/paintings/${painting.slug}`} target="_blank" className={btn.secondary}>
            View on site
          </Link>
        )}
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
        <PaintingForm
          painting={painting}
          action={updateWithId}
          seriesOptions={seriesList.map((s) => ({ id: s.id, title: s.title }))}
        />

        <section aria-labelledby="photos-title" className={`${card} p-5 lg:sticky lg:top-20`}>
          <h2 id="photos-title" className="mb-1 text-lead font-medium text-ink">Photos</h2>
          <p className="mb-4 text-xs text-ink-muted">
            The main photo is shown in lists and on the wall. Changes here save at once.
          </p>
          <ImageManager painting={painting} />
        </section>
      </div>
    </div>
  );
}
