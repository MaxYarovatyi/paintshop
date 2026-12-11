// app/admin/(protected)/paintings/new/page.tsx
import PaintingForm from "@/components/admin/PaintingForm";
import { PageHeader } from "@/components/admin/ui";
import { createPainting } from "@/lib/actions/paintings";
import { getAllSeries } from "@/lib/supabase/queries";

export default async function NewPaintingPage() {
  const seriesList = await getAllSeries();
  return (
    <div className="max-w-2xl">
      <PageHeader title="New painting" back={{ href: "/admin", label: "Paintings" }} />
      <p className="-mt-4 mb-6 text-sm text-ink-muted">
        Fill in the details and create the painting. You can add photos on the next screen. New
        paintings start as Draft, hidden from visitors, until you set them to Available.
      </p>
      <PaintingForm
        action={createPainting}
        seriesOptions={seriesList.map((s) => ({ id: s.id, title: s.title }))}
      />
    </div>
  );
}
