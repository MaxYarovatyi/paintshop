// components/admin/PhotoUploader.tsx
"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { createPaintingImageUploads, finalizePaintingImages } from "@/lib/actions/paintings";
import { imageFileProblem, MAX_IMAGE_MB, MAX_IMAGES_PER_BATCH } from "@/lib/utils/imageUpload";
import { btn } from "./ui";

type UploadState = "waiting" | "uploading" | "saved" | "failed";

type Item = {
  key: string;
  file: File;
  preview: string;
  state: UploadState;
  reason?: string;
  /** False when the file itself is the problem (wrong type, too large), so a retry cannot help. */
  canRetry: boolean;
  width: number;
  height: number;
};

const CONCURRENCY = 3;
const CLEAR_AFTER_MS = 1500;

const STATE_LABEL: Record<UploadState, string> = {
  waiting: "Waiting",
  uploading: "Uploading",
  saved: "Saved",
  failed: "Failed",
};

const STATE_STYLE: Record<UploadState, string> = {
  waiting: "text-ink-muted",
  uploading: "text-ink",
  saved: "text-green-800",
  failed: "text-red-700",
};

async function measureImage(file: File): Promise<{ width: number; height: number } | null> {
  try {
    // Applies EXIF orientation, like the browser does when it shows the image.
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size;
  } catch {
    return null;
  }
}

/** Runs the tasks with at most `limit` in flight. Never rejects. */
async function runLimited(tasks: (() => Promise<void>)[], limit: number) {
  let next = 0;
  async function worker() {
    while (next < tasks.length) {
      const task = tasks[next++];
      try {
        await task();
      } catch {
        // Each task records its own failure.
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
}

function errorText(err: unknown, fallback: string) {
  return err instanceof Error && err.message ? err.message : fallback;
}

export default function PhotoUploader({ paintingId }: { paintingId: string }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [supabase] = useState(() => createClient());
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Object URLs for the thumbnails are revoked when rows leave the list or the page closes.
  const itemsRef = useRef<Item[]>([]);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(() => () => itemsRef.current.forEach((i) => URL.revokeObjectURL(i.preview)), []);

  // When every row is saved, clear the list. The photo grid refreshes through revalidation.
  useEffect(() => {
    if (busy || items.length === 0 || items.some((i) => i.state !== "saved")) return;
    const timer = setTimeout(() => {
      items.forEach((i) => URL.revokeObjectURL(i.preview));
      setItems([]);
    }, CLEAR_AFTER_MS);
    return () => clearTimeout(timer);
  }, [busy, items]);

  function patch(key: string, change: Partial<Item>) {
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...change } : i)));
  }

  function patchMany(keys: string[], change: Partial<Item>) {
    const set = new Set(keys);
    setItems((list) => list.map((i) => (set.has(i.key) ? { ...i, ...change } : i)));
  }

  /** Signed URLs → direct uploads (3 at a time) → one finalize call for the ones that arrived. */
  async function uploadBatch(batch: Item[]) {
    const keys = batch.map((i) => i.key);
    patchMany(keys, { state: "waiting", reason: undefined });

    // Requested right before uploading: signed upload URLs expire after 2 hours.
    let targets: { path: string; token: string }[];
    try {
      targets = await createPaintingImageUploads(
        paintingId,
        batch.map((i) => ({ name: i.file.name, type: i.file.type, size: i.file.size })),
      );
    } catch (err) {
      patchMany(keys, { state: "failed", reason: errorText(err, "Could not prepare the upload."), canRetry: true });
      return;
    }

    const uploaded = new Set<string>();
    await runLimited(
      batch.map((item, index) => async () => {
        patch(item.key, { state: "uploading" });
        const { path, token } = targets[index];
        try {
          const { error } = await supabase.storage
            .from("paintings")
            .uploadToSignedUrl(path, token, item.file, { contentType: item.file.type });
          if (error) throw error;
          uploaded.add(item.key);
        } catch (err) {
          patch(item.key, { state: "failed", reason: errorText(err, "Upload failed."), canRetry: true });
        }
      }),
      CONCURRENCY,
    );

    // Keep the original selection order.
    const done = batch.flatMap((item, index) =>
      uploaded.has(item.key) ? [{ key: item.key, path: targets[index].path, width: item.width, height: item.height }] : [],
    );
    if (done.length === 0) return;
    const doneKeys = done.map((d) => d.key);
    try {
      await finalizePaintingImages(
        paintingId,
        done.map(({ path, width, height }) => ({ path, width, height })),
      );
      patchMany(doneKeys, { state: "saved" });
    } catch (err) {
      // The server removes the uploaded files when it cannot save them.
      patchMany(doneKeys, { state: "failed", reason: errorText(err, "Could not save."), canRetry: true });
    }
  }

  async function addFiles(files: File[]) {
    if (files.length === 0 || busy) return;
    setBusy(true);
    try {
      // Rows from an earlier batch that are already saved are no longer needed.
      setItems((list) => {
        list.filter((i) => i.state === "saved").forEach((i) => URL.revokeObjectURL(i.preview));
        return list.filter((i) => i.state !== "saved");
      });

      const fresh: Item[] = files.map((file) => {
        const problem = imageFileProblem(file);
        return {
          key: crypto.randomUUID(),
          file,
          preview: problem ? "" : URL.createObjectURL(file),
          state: problem ? "failed" : "waiting",
          reason: problem ?? undefined,
          canRetry: false,
          width: 0,
          height: 0,
        };
      });
      setItems((list) => [...list, ...fresh]);

      const valid: Item[] = [];
      for (const item of fresh) {
        if (item.state === "failed") continue;
        const size = await measureImage(item.file);
        if (!size) {
          patch(item.key, { state: "failed", reason: "This file could not be read as an image." });
          continue;
        }
        valid.push({ ...item, ...size });
        patch(item.key, size);
      }

      for (let i = 0; i < valid.length; i += MAX_IMAGES_PER_BATCH) {
        await uploadBatch(valid.slice(i, i + MAX_IMAGES_PER_BATCH));
      }
    } finally {
      setBusy(false);
    }
  }

  async function retry(item: Item) {
    if (busy) return;
    setBusy(true);
    try {
      await uploadBatch([item]);
    } finally {
      setBusy(false);
    }
  }

  function clearList() {
    items.forEach((i) => i.preview && URL.revokeObjectURL(i.preview));
    setItems([]);
  }

  const savedCount = items.filter((i) => i.state === "saved").length;

  return (
    <div className="mb-5">
      {/* Upload area: click or drop files. */}
      <label
        onDragOver={(e) => { e.preventDefault(); if (!busy) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(Array.from(e.dataTransfer.files)); }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-6 text-center ${
          dragging ? "border-ink bg-white" : "border-ink/25 bg-white hover:border-ink"
        } ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        <span className="font-medium text-ink">Upload photos</span>
        <span className="text-xs text-ink-muted">
          Click to choose, or drop files here. JPG, PNG or WebP, up to {MAX_IMAGE_MB} MB each.
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            addFiles(Array.from(e.target.files ?? []));
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
        />
      </label>

      {items.length > 0 && (
        <div className="mt-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-sm text-ink" aria-live="polite">
              {savedCount} of {items.length} uploaded
            </p>
            {!busy && items.some((i) => i.state === "failed") && (
              <button type="button" onClick={clearList} className={`${btn.ghost} ${btn.small}`}>
                Clear list
              </button>
            )}
          </div>
          <ul className="divide-y divide-canvas-border rounded-lg border border-canvas-border bg-white">
            {items.map((item) => (
              <li key={item.key} className="flex items-center gap-3 p-2">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-mat">
                  {item.preview && (
                    <Image src={item.preview} alt="" fill unoptimized sizes="48px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink" title={item.file.name}>{item.file.name}</p>
                  <p className="text-xs text-ink-muted">{(item.file.size / (1024 * 1024)).toFixed(1)} MB</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`text-xs font-medium ${STATE_STYLE[item.state]}`}>{STATE_LABEL[item.state]}</p>
                  {item.state === "failed" && item.reason && (
                    <p className="max-w-48 truncate text-xs text-red-700" title={item.reason}>{item.reason}</p>
                  )}
                </div>
                {item.state === "failed" && item.canRetry && (
                  <button type="button" disabled={busy} onClick={() => retry(item)}
                    className={`${btn.secondary} ${btn.small}`}>
                    Retry
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
