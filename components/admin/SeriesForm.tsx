// components/admin/SeriesForm.tsx
"use client";
import { useState } from "react";
import Image from "next/image";
import type { Series, SeriesStatus } from "@/lib/types/series";
import { slugify } from "@/lib/utils/slugify";
import Link from "next/link";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";
import { SubmitButton } from "./ConfirmSubmit";
import { btn, card, field } from "./ui";

const inputClass = field.input;
const labelClass = field.label;

export default function SeriesForm({
  series,
  action,
}: {
  series?: Series;
  action: (formData: FormData) => void;
}) {
  const isEdit = !!series;
  const [title, setTitle] = useState(series?.title ?? "");
  const [slug, setSlug] = useState(series?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [status, setStatus] = useState<SeriesStatus>(series?.status ?? "coming");

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  return (
    <form action={action} className={`${card} space-y-5 p-5`}>
      <div>
        <label htmlFor="sf-title" className={labelClass}>Title</label>
        <input id="sf-title" name="title" value={title} onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Series I" required className={inputClass} />
      </div>

      <div>
        <label htmlFor="sf-slug" className={labelClass}>
          Web address{isEdit && " (fixed after creation)"}
        </label>
        <input id="sf-slug" name="slug" value={slug} readOnly={isEdit} required
          onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }}
          className={`${inputClass} ${isEdit ? "text-ink-muted" : ""}`} />
      </div>

      <div>
        <label htmlFor="sf-intro" className={labelClass}>Intro (2–4 sentences, in the artist&apos;s words)</label>
        <textarea id="sf-intro" name="intro" defaultValue={series?.intro ?? ""} rows={5} className={inputClass} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="sf-status" className={labelClass}>Status</label>
          <select id="sf-status" name="status" value={status}
            onChange={(e) => setStatus(e.target.value as SeriesStatus)} className={inputClass}>
            <option value="coming">Coming soon</option>
            <option value="live">Live</option>
            <option value="archive">Archive</option>
          </select>
        </div>
        <div>
          <label htmlFor="sf-release" className={labelClass}>Release date{status === "coming" ? " (required)" : ""}</label>
          <input id="sf-release" name="releaseDate" type="date" defaultValue={series?.releaseDate ?? ""}
            required={status === "coming"} className={inputClass} />
        </div>
      </div>
      <p className="-mt-2 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Works in a Coming soon series stay hidden from the public site until it is set to Live.
      </p>

      <div>
        <label htmlFor="sf-cover" className={labelClass}>Cover detail image</label>
        {series?.coverImagePath && (
          <div className="relative w-40 aspect-[4/5] mb-3 bg-canvas-muted">
            <Image src={getPaintingImageUrl(series.coverImagePath)}
              alt={series.coverImageAlt || series.title} fill sizes="160px" className="object-cover" />
          </div>
        )}
        <input id="sf-cover" name="cover" type="file" accept="image/*"
          className="block text-sm text-ink-muted file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-md file:border file:border-ink/25 file:bg-white file:px-4 file:text-sm file:font-medium file:text-ink hover:file:border-ink" />
        <p className={field.hint}>Optional. A close-up detail works well.</p>
      </div>

      <div>
        <label htmlFor="sf-cover-alt" className={labelClass}>Cover description for screen readers</label>
        <input id="sf-cover-alt" name="coverImageAlt" defaultValue={series?.coverImageAlt ?? ""} className={inputClass} />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <SubmitButton className={btn.primary} pendingLabel={isEdit ? "Saving…" : "Creating…"}>
          {isEdit ? "Save changes" : "Create series"}
        </SubmitButton>
        <Link href="/admin/series" className={btn.secondary}>Cancel</Link>
      </div>
    </form>
  );
}