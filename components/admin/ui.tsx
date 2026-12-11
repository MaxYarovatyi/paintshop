// Shared look for the admin area: buttons, badges and headings. Plain class strings so they
// work in server and client components alike.
import Link from "next/link";
import type { PaintingStatus } from "@/lib/types/painting";

const base =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export const btn = {
  primary: `${base} bg-ink text-canvas hover:bg-ink/85`,
  secondary: `${base} border border-ink/25 bg-white text-ink hover:border-ink hover:bg-canvas-muted`,
  danger: `${base} border border-red-700/30 bg-white text-red-700 hover:border-red-700 hover:bg-red-50`,
  ghost: `${base} px-2 text-ink-muted hover:text-ink`,
  small: "min-h-8 px-3 text-xs",
};

export const field = {
  label: "mb-1 block text-sm font-medium text-ink",
  hint: "mt-1 text-xs text-ink-muted",
  input:
    "w-full rounded-md border border-ink/20 bg-white px-3 py-2 text-ink focus:border-ink focus:outline-none",
};

export const card = "rounded-lg border border-canvas-border bg-white";

const STATUS_STYLE: Record<PaintingStatus, string> = {
  draft: "border border-dashed border-ink/40 bg-white text-ink-muted",
  available: "bg-green-100 text-green-900",
  reserved: "bg-amber-100 text-amber-900",
  sold: "bg-neutral-200 text-neutral-700",
};
const STATUS_LABEL: Record<PaintingStatus, string> = {
  draft: "Draft",
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
};

export function StatusBadge({ status }: { status: PaintingStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Small neutral or coloured pill. */
export function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "warn" | "info" | "good" }) {
  const tones = {
    neutral: "bg-neutral-200 text-neutral-800",
    warn: "bg-amber-100 text-amber-900",
    info: "bg-sky-100 text-sky-900",
    good: "bg-green-100 text-green-900",
  };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

/** Page title row with an optional back link and actions on the right. */
export function PageHeader({
  title,
  back,
  children,
}: {
  title: string;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      {back && (
        <Link href={back.href} className="mb-2 inline-block text-sm text-ink-muted hover:text-ink">
          ← {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-heading font-medium text-ink">{title}</h1>
        {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </div>
  );
}
