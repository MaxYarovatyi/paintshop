// lib/actions/series.ts
"use server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { slugify } from "@/lib/utils/slugify";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, isUploadPath, safeFileName } from "@/lib/utils/imageUpload";

const STATUSES = ["coming", "live", "archive"];

function parseSeriesFields(formData: FormData) {
  const title = ((formData.get("title") as string) || "").trim();
  const status = formData.get("status") as string;
  const releaseDate = (formData.get("releaseDate") as string) || null;

  if (!title) throw new Error("Title is required");
  if (!STATUSES.includes(status)) throw new Error("Invalid status");
  if (status === "coming" && !releaseDate) throw new Error("A coming series needs a release date");

  return {
    title,
    intro: ((formData.get("intro") as string) || "").trim(),
    release_date: releaseDate,
    status,
    cover_image_alt: ((formData.get("coverImageAlt") as string) || "").trim(),
  };
}

type AdminClient = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

const coverFileSchema = z.object({
  name: z.string().min(1).max(255),
  type: z.enum(IMAGE_TYPES),
  size: z.number().int().min(1).max(MAX_IMAGE_BYTES),
});

const coverTargetSchema = z.union([
  z.object({ seriesId: z.uuid() }),
  z.object({ slug: z.string().max(200), title: z.string().max(200) }),
]);

function newSeriesSlug(rawSlug: string, title: string): string {
  const slug = slugify(rawSlug.trim() || title.trim());
  if (!slug) throw new Error("Could not generate a web address, please enter one");
  return slug;
}

async function getSeries(supabase: AdminClient, id: string) {
  const { data } = await supabase
    .from("series")
    .select("slug, cover_image_path")
    .eq("id", z.uuid().parse(id))
    .single();
  if (!data) throw new Error("Series not found");
  return data as { slug: string; cover_image_path: string | null };
}

/**
 * A signed upload URL for a series cover. The browser uploads the file straight to Storage
 * (Vercel caps function request bodies at 4.5 MB), then sends the path with the form.
 * For a new series the folder comes from the slug the form will create it with.
 */
export async function createSeriesCoverUpload(
  target: { seriesId: string } | { slug: string; title: string },
  file: { name: string; type: string; size: number },
): Promise<{ path: string; token: string }> {
  const { supabase } = await requireAdmin();
  const parsedTarget = coverTargetSchema.parse(target);
  const meta = coverFileSchema.parse(file);
  const slug =
    "seriesId" in parsedTarget
      ? (await getSeries(supabase, parsedTarget.seriesId)).slug
      : newSeriesSlug(parsedTarget.slug, parsedTarget.title);

  const path = `series/${slug}/${crypto.randomUUID()}-${safeFileName(meta.name, meta.type)}`;
  const { data, error } = await supabase.storage.from("paintings").createSignedUploadUrl(path);
  if (error || !data) throw new Error(error?.message ?? "Could not prepare the upload");
  return { path: data.path, token: data.token };
}

/** The uploaded cover path from the form, checked to belong to this series' folder. */
function getCoverPath(formData: FormData, slug: string): string | null {
  const value = formData.get("coverPath");
  if (typeof value !== "string" || value === "") return null;
  if (!isUploadPath(value, `series/${slug}`)) throw new Error("Invalid cover path");
  return value;
}

export async function createSeries(formData: FormData) {
  const { supabase } = await requireAdmin();
  const slug = newSeriesSlug((formData.get("slug") as string) || "", (formData.get("title") as string) || "");
  const cover_image_path = getCoverPath(formData, slug);

  let id: string;
  try {
    const fields = parseSeriesFields(formData);
    const { data, error } = await supabase
      .from("series")
      .insert({ ...fields, slug, cover_image_path })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    id = data.id;
  } catch (err) {
    if (cover_image_path) await supabase.storage.from("paintings").remove([cover_image_path]);
    throw err;
  }

  updateTag("catalog");
  revalidatePath("/admin/series");
  redirect(`/admin/series/${id}/edit`);
}

export async function updateSeries(id: string, formData: FormData) {
  const { supabase } = await requireAdmin();
  const hasCover = typeof formData.get("coverPath") === "string" && formData.get("coverPath") !== "";
  const existing = hasCover ? await getSeries(supabase, id) : null;
  const newCoverPath = existing ? getCoverPath(formData, existing.slug) : null;

  try {
    const fields = parseSeriesFields(formData); // slug is intentionally not updatable
    const update: Record<string, unknown> = { ...fields };
    if (newCoverPath) update.cover_image_path = newCoverPath;
    const { error } = await supabase.from("series").update(update).eq("id", id);
    if (error) throw new Error(error.message);
  } catch (err) {
    if (newCoverPath) await supabase.storage.from("paintings").remove([newCoverPath]);
    throw err;
  }
  if (newCoverPath && existing?.cover_image_path) {
    await supabase.storage.from("paintings").remove([existing.cover_image_path]);
  }

  revalidatePath("/admin/series");
  revalidatePath(`/admin/series/${id}/edit`);
  updateTag("catalog");
}

export async function deleteSeries(id: string) {
  const { supabase } = await requireAdmin();

  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("series_id", id);
  if (count && count > 0) throw new Error("This series still has works. Reassign them first.");

  const { data: existing } = await supabase
    .from("series")
    .select("cover_image_path")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("series").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (existing?.cover_image_path) {
    await supabase.storage.from("paintings").remove([existing.cover_image_path]);
  }

  updateTag("catalog");
  revalidatePath("/admin/series");
  redirect("/admin/series");
}