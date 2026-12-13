// app/admin/(protected)/series/new/page.tsx
import SeriesForm from "@/components/admin/SeriesForm";
import { PageHeader } from "@/components/admin/ui";
import { createSeries } from "@/lib/actions/series";

export default function NewSeriesPage() {
  return (
    <div className="max-w-2xl">
      <PageHeader title="New series" back={{ href: "/admin/series", label: "Series" }} />
      <SeriesForm action={createSeries} />
    </div>
  );
}
