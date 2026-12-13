// components/admin/PaintingForm.tsx
"use client";
import Link from "next/link";
import { useState } from "react";
import type { Painting } from "@/lib/types/painting";
import { slugify } from "@/lib/utils/slugify";
import { SubmitButton } from "./ConfirmSubmit";
import { btn, card, field } from "./ui";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className={`${card} space-y-4 p-5`}>
      <legend className="sr-only">{title}</legend>
      <p aria-hidden className="text-sm font-medium text-ink-muted">
        {title}
      </p>
      {children}
    </fieldset>
  );
}

export default function PaintingForm({
  painting,
  action,
  seriesOptions,
}: {
  painting?: Painting;
  action: (formData: FormData) => void;
  seriesOptions: { id: string; title: string }[];
}) {
  const [title, setTitle] = useState(painting?.title ?? "");
  const [slug, setSlug] = useState(painting?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!painting);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  return (
    <form action={action} className="space-y-5">
      <Section title="Basics">
        <div>
          <label htmlFor="pf-title" className={field.label}>Title</label>
          <input id="pf-title" name="title" value={title} onChange={(e) => handleTitleChange(e.target.value)}
            required className={field.input} />
        </div>
        <div>
          <label htmlFor="pf-slug" className={field.label}>Web address</label>
          <input id="pf-slug" name="slug" value={slug}
            onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }}
            required className={field.input} />
          <p className={field.hint}>The page will be /paintings/{slugify(slug) || "…"}</p>
          {painting && slugify(slug) !== painting.slug && (
            <p role="status" className="mt-1 text-sm text-amber-800">
              The old address /paintings/{painting.slug} will stop working. Links already shared,
              for example on Instagram, will lead to a page that does not exist.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="pf-description" className={field.label}>Description</label>
          <textarea id="pf-description" name="description" defaultValue={painting?.description ?? ""} rows={4}
            className={field.input} />
          <p className={field.hint}>Optional. Shown on the painting page.</p>
        </div>
      </Section>

      <Section title="Price and status">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-price" className={field.label}>Price (USD)</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">$</span>
              <input id="pf-price" name="priceUsd" type="number" step="0.01" min="0" inputMode="decimal"
                defaultValue={painting?.priceUsd ?? ""} required className={`${field.input} pl-7`} />
            </div>
          </div>
          <div>
            <label htmlFor="pf-status" className={field.label}>Status</label>
            <select id="pf-status" name="status" defaultValue={painting?.status ?? "draft"} className={field.input}>
              <option value="draft">Draft (hidden from visitors)</option>
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
            </select>
            <p className={field.hint}>
              Draft keeps the work in admin only. Switch to Available to publish. Sold works show &quot;Sold&quot; with no price.
            </p>
          </div>
        </div>
        <label className="flex min-h-10 items-center gap-3 text-sm text-ink">
          <input name="isFeatured" type="checkbox" defaultChecked={painting?.isFeatured ?? false} className="h-5 w-5" />
          Show first on the home page
        </label>
      </Section>

      <Section title="Size and medium">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-width" className={field.label}>Width (cm)</label>
            <input id="pf-width" name="widthCm" type="number" step="0.1" min="0.1" inputMode="decimal"
              defaultValue={painting?.widthCm ?? ""} required className={field.input} />
          </div>
          <div>
            <label htmlFor="pf-height" className={field.label}>Height (cm)</label>
            <input id="pf-height" name="heightCm" type="number" step="0.1" min="0.1" inputMode="decimal"
              defaultValue={painting?.heightCm ?? ""} required className={field.input} />
          </div>
        </div>
        <p className={`${field.hint} -mt-2`}>The real canvas size. The site hangs works at relative scale, so this matters.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-medium" className={field.label}>Medium</label>
            <input id="pf-medium" name="medium" defaultValue={painting?.medium ?? ""} placeholder="Acrylic on canvas"
              required className={field.input} />
          </div>
          <div>
            <label htmlFor="pf-year" className={field.label}>Year</label>
            <input id="pf-year" name="yearCreated" type="number" inputMode="numeric"
              defaultValue={painting?.yearCreated ?? ""} className={field.input} />
          </div>
        </div>
      </Section>

      <Section title="Grouping">
        <div>
          <label htmlFor="pf-series" className={field.label}>Series</label>
          <select id="pf-series" name="seriesId" defaultValue={painting?.seriesId ?? ""} className={field.input}>
            <option value="">None</option>
            {seriesOptions.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pf-tags" className={field.label}>Tags</label>
          <input id="pf-tags" name="tags" defaultValue={painting?.tags.join(", ") ?? ""}
            placeholder="abstract, portrait" className={field.input} />
          <p className={field.hint}>Separate with commas.</p>
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-3 bg-canvas-muted/95 px-1 py-3">
        <SubmitButton className={btn.primary} pendingLabel={painting ? "Saving…" : "Creating…"}>
          {painting ? "Save changes" : "Create painting"}
        </SubmitButton>
        <Link href="/admin" className={btn.secondary}>Cancel</Link>
      </div>
    </form>
  );
}
