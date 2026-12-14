// lib/actions/paintings.ts
"use server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { slugify } from "@/lib/utils/slugify";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGES_PER_BATCH, isUploadPath, safeFileName } from "@/lib/utils/imageUpload";

const PAINTING_STATUSES = ["draft", "available", "reserved", "sold"];

function parsePaintingFields(formData: FormData) {
  const str = (key: string) => ((formData.get(key) as string) || "").trim();
  const title = str("title");
  const status = str("status");
  const priceUsd = Number(formData.get("priceUsd"));
  const widthCm = Number(formData.get("widthCm"));
  const heightCm = Number(formData.get("heightCm"));
  const yearRaw = str("yearCreated");
  const yearCreated = yearRaw ? Number(yearRaw) : null;

  if (!title) throw new Error("Title is required");
  if (!PAINTING_STATUSES.includes(status)) throw new Error("Invalid status");
  if (!Number.isFinite(priceUsd) || priceUsd < 0) throw new Error("Price must be a non-negative number");
  if (!Number.isFinite(widthCm) || widthCm <= 0) throw new Error("Width must be greater than 0");
  if (!Number.isFinite(heightCm) || heightCm <= 0) throw new Error("Height must be greater than 0");
  if (yearCreated !== null && (!Number.isInteger(yearCreated) || yearCreated < 1000 || yearCreated > 3000)) {
    throw new Error("Invalid year");
  }

  const slug = slugify(str("slug") || title);
  if (!slug) throw new Error("Could not generate a slug, please enter one");

  return {
    title,
    slug,
    description: str("description"),
    price_usd: priceUsd,
    status,
    width_cm: widthCm,
    height_cm: heightCm,
    medium: str("medium"),
    year_created: yearCreated,
    tags: str("tags").split(",").map((t) => t.trim()).filter(Boolean),
    is_featured: formData.get("isFeatured") === "on",
    series_id: str("seriesId") || null,
  };
}

export async function createPainting(formData: FormData) {
  const { supabase } = await requireAdmin();
  const fields = parsePaintingFields(formData);

  const { data, error } = await supabase.from("products").insert(fields).select("id").single();
  if (error) throw new Error(slugErrorMessage(error));

  updateTag("catalog");
  revalidatePath("/admin");
  redirect(`/admin/paintings/${data.id}/edit`);
}

export async function updatePainting(id: string, formData: FormData) {
  const { supabase } = await requireAdmin();
  const fields = parsePaintingFields(formData);

  const { error } = await supabase.from("products").update(fields).eq("id", id);
  if (error) throw new Error(slugErrorMessage(error));

  revalidatePath("/admin");
  revalidatePath(`/admin/paintings/${id}/edit`);
  updateTag("catalog");
  redirect('/admin');
}

export async function deletePainting(id: string) {
  const { supabase } = await requireAdmin();
  const { data: images } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", id);

  if (images && images.length > 0) {
    await supabase.storage.from("paintings").remove(images.map((i) => i.storage_path));
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);

  updateTag("catalog");
  revalidatePath("/admin");
  redirect("/admin");
}

/** A readable message when the web address is already taken (unique violation). */
function slugErrorMessage(error: { code?: string; message: string }): string {
  return error.code === "23505" && /slug/i.test(error.message)
    ? "Another painting already uses this web address. Choose a different one."
    : error.message;
}

const uploadRequestSchema = z
  .array(
    z.object({
      name: z.string().min(1).max(255),
      type: z.enum(IMAGE_TYPES),
      size: z.number().int().min(1).max(MAX_IMAGE_BYTES),
    }),
  )
  .min(1)
  .max(MAX_IMAGES_PER_BATCH);

// Pixel sizes are measured in the browser. They only set a display ratio,
// so a missing or invalid value falls back to null.
const dim = z.number().int().min(1).max(30000).nullable().catch(null);

const finalizeSchema = z
  .array(
    z.object({
      path: z.string().min(1).max(400),
      width: dim,
      height: dim,
    }),
  )
  .min(1)
  .max(MAX_IMAGES_PER_BATCH);

async function getPaintingSlug(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"], paintingId: string) {
  const id = z.uuid().parse(paintingId);
  const { data, error } = await supabase.from("products").select("slug").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data?.slug) throw new Error("Painting not found");
  return { id, slug: data.slug as string };
}

/**
 * Step 1 of a photo upload: signed upload URLs, one per file, in the input order.
 * The browser sends the bytes straight to Storage, so they never pass through this
 * function (Vercel caps function request bodies at 4.5 MB). URLs expire after 2 hours:
 * request them right before uploading.
 */
export async function createPaintingImageUploads(
  paintingId: string,
  files: { name: string; type: string; size: number }[],
): Promise<{ path: string; token: string }[]> {
  const { supabase } = await requireAdmin();
  const list = uploadRequestSchema.parse(files);
  const { slug } = await getPaintingSlug(supabase, paintingId);

  return Promise.all(
    list.map(async (file) => {
      const path = `${slug}/${crypto.randomUUID()}-${safeFileName(file.name, file.type)}`;
      const { data, error } = await supabase.storage.from("paintings").createSignedUploadUrl(path);
      if (error || !data) throw new Error(error?.message ?? "Could not prepare the upload");
      return { path: data.path, token: data.token };
    }),
  );
}

/**
 * Step 2: record uploaded photos, in the given order, after the current last one.
 * The first photo becomes the main one when the painting has none. If the rows cannot
 * be saved, the uploaded files are removed so no orphan objects stay in Storage.
 */
export async function finalizePaintingImages(
  paintingId: string,
  items: { path: string; width: number; height: number }[],
) {
  const { supabase } = await requireAdmin();
  const { id, slug } = await getPaintingSlug(supabase, paintingId);
  const list = finalizeSchema.parse(items);

  // Only paths this painting's upload step can produce: "<slug>/<uuid>-<safe name>".
  const paths = list.map((item) => item.path);
  if (paths.some((p) => !isUploadPath(p, slug))) throw new Error("Invalid photo path");
  if (new Set(paths).size !== paths.length) throw new Error("Duplicate photo path");

  const { data: existing, error: existingError } = await supabase
    .from("product_images")
    .select("id, is_primary, sort_order")
    .eq("product_id", id);
  if (existingError) {
    await supabase.storage.from("paintings").remove(paths);
    throw new Error(existingError.message);
  }

  let nextSortOrder = existing && existing.length > 0 ? Math.max(...existing.map((e) => e.sort_order)) + 1 : 0;
  let needsPrimary = !existing?.some((e) => e.is_primary);

  const rows = list.map((item) => {
    const hasSize = item.width !== null && item.height !== null;
    const row = {
      product_id: id,
      storage_path: item.path,
      alt_text: "",
      sort_order: nextSortOrder,
      is_primary: needsPrimary,
      width_px: hasSize ? item.width : null,
      height_px: hasSize ? item.height : null,
    };
    nextSortOrder += 1;
    needsPrimary = false;
    return row;
  });

  const { error: insertError } = await supabase.from("product_images").insert(rows);
  if (insertError) {
    await supabase.storage.from("paintings").remove(paths);
    throw new Error(insertError.message);
  }

  revalidatePath(`/admin/paintings/${id}/edit`);
  updateTag("catalog");
}

export async function deletePaintingImage(imageId: string, storagePath: string, paintingId: string) {
  const { supabase } = await requireAdmin();
  await supabase.storage.from("paintings").remove([storagePath]);
  const { error } = await supabase.from("product_images").delete().eq("id", imageId);
  if (error) throw new Error(error.message);

  revalidatePath(`/admin/paintings/${paintingId}/edit`);
  updateTag("catalog");
}

export async function setPrimaryImage(imageId: string, paintingId: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("product_images").update({ is_primary: false }).eq("product_id", paintingId);
  const { error } = await supabase.from("product_images").update({ is_primary: true }).eq("id", imageId);
  if (error) throw new Error(error.message);

  revalidatePath(`/admin/paintings/${paintingId}/edit`);
  updateTag("catalog");
}

export async function moveImage(paintingId:string, imageId: string, direction: "up" | "down") {
  const { supabase } = await requireAdmin();
  const {data: images, error} =await supabase
    .from("product_images")
    .select("id, sort_order")
    .eq("product_id", paintingId)
    .order("sort_order", {ascending: true});

  if(error || !images) throw new Error(error?.message ?? "Could not load images");

  const index = images.findIndex((img)=> img.id === imageId);
  const targetIndex = direction === "up" ? index -1 : index+1;
  if(index === -1 || targetIndex< 0 || targetIndex >= images.length) return;

  const current = images[index];
  const target = images[targetIndex];

  await supabase.from("product_images").update({sort_order: target.sort_order}).eq("id",current.id);
  await supabase.from("product_images").update({sort_order: current.sort_order}).eq("id", target.id);

  revalidatePath(`/admin/paintings/${paintingId}/edit`);
  updateTag("catalog");
}

export async function updateImageAltText(imageId:string, paintingId: string, altText: string) {
  const { supabase } = await requireAdmin();
  const {error} = await supabase.from("product_images").update({alt_text:altText}).eq("id", imageId);
  if(error) throw new Error(error.message);

  updateTag("catalog");
  revalidatePath(`/admin/paintings/${paintingId}/edit`);
}