"use client";
import { useState, useTransition } from "react";
import { updateInquiryStatus } from "@/lib/actions/inquiries";
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABELS } from "@/lib/inquiries/status";

export default function InquiryStatusSelect({
  inquiryId,
  status,
}: {
  inquiryId: string;
  status: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div>
      <label htmlFor={`status-${inquiryId}`} className="mb-1 block text-xs text-ink-muted">
        Status
      </label>
      <select
        id={`status-${inquiryId}`}
        defaultValue={status}
        disabled={isPending}
        onChange={(e) => {
          const next = e.target.value;
          setSaved(false);
          setFailed(false);
          startTransition(async () => {
            try {
              await updateInquiryStatus(inquiryId, next);
              setSaved(true);
            } catch {
              setFailed(true);
            }
          });
        }}
        className="min-h-10 w-full rounded-md border border-ink/20 bg-white px-3 text-sm text-ink disabled:opacity-50 sm:w-44"
      >
        {INQUIRY_STATUSES.map((s) => (
          <option key={s} value={s}>
            {INQUIRY_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      <p className="mt-1 h-4 text-xs" aria-live="polite">
        {isPending ? <span className="text-ink-muted">Saving…</span> : failed ? <span className="text-red-700">Not saved, try again</span> : saved ? <span className="text-green-800">Saved</span> : null}
      </p>
    </div>
  );
}
