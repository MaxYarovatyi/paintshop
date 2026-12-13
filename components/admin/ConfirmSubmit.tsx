"use client";
import { useFormStatus } from "react-dom";

/**
 * Submit button for a destructive form: asks before submitting and shows progress.
 * Use inside a <form action={...}>.
 */
export default function ConfirmSubmit({
  message,
  className,
  children,
  pendingLabel = "Deleting…",
}: {
  message: string;
  className?: string;
  children: React.ReactNode;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}

/** Plain submit button that shows progress while its form is sending. */
export function SubmitButton({
  className,
  children,
  pendingLabel = "Saving…",
}: {
  className?: string;
  children: React.ReactNode;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingLabel : children}
    </button>
  );
}
