import Link from "next/link";

type Filters = { tag?: string; available?: string };

function buildHref(current: Filters, overrides: Filters) {
  const params = new URLSearchParams();
  const merged = { ...current, ...overrides };
  if (merged.tag) params.set("tag", merged.tag);
  if (merged.available) params.set("available", merged.available);
  const qs = params.toString();
  return qs ? `/gallery?${qs}` : "/gallery";
}

/** Plain text toggles. The active one is ink with a hairline underline. */
function Toggle({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`inline-flex min-h-11 min-w-11 items-center ${
        active ? "text-ink underline decoration-1 underline-offset-4" : "text-ink-muted hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}

export default function FilterBar({
  tags,
  activeTag,
  availableOnly,
}: {
  tags: string[];
  activeTag?: string;
  availableOnly: boolean;
}) {
  const current: Filters = { tag: activeTag, available: availableOnly ? "true" : undefined };

  return (
    <nav aria-label="Filter works" className="mb-12 flex flex-wrap items-center gap-x-8 md:mb-16">
      <div className="flex gap-6">
        <Toggle href={buildHref(current, { available: undefined })} active={!availableOnly}>
          All
        </Toggle>
        <Toggle href={buildHref(current, { available: "true" })} active={availableOnly}>
          Available
        </Toggle>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-x-6 border-l border-canvas-border pl-8">
          {tags.map((tag) => (
            <Toggle
              key={tag}
              href={buildHref(current, { tag: activeTag === tag ? undefined : tag })}
              active={activeTag === tag}
            >
              {tag.charAt(0).toUpperCase() + tag.slice(1)}
            </Toggle>
          ))}
        </div>
      )}
    </nav>
  );
}

export { buildHref };
