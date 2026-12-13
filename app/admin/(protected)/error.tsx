"use client"; // Error boundaries must be Client Components
import Link from "next/link";
import { useEffect } from "react";
import { btn, card } from "@/components/admin/ui";

/** Shown when an admin page or action fails, instead of a blank error page. */
export default function AdminError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className={`${card} max-w-xl p-6`}>
      <h1 className="text-title font-medium text-ink">That did not work</h1>
      <p className="mt-2 text-ink-muted">
        The page or the last action could not be completed. Check the form and try again. If it keeps
        happening, note the time and the reference below.
      </p>
      <p className="mt-4 rounded-md bg-canvas-muted px-3 py-2 text-sm text-ink">{error.message}</p>
      {error.digest && <p className="mt-2 text-xs text-ink-muted">Reference: {error.digest}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className={btn.primary}>
          Try again
        </button>
        <Link href="/admin" className={btn.secondary}>
          Back to paintings
        </Link>
      </div>
    </div>
  );
}
