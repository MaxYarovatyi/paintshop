import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";
import { DESIGNERS_CTA, DESIGNERS_HEADING, DESIGNERS_HREF, DESIGNERS_LINES } from "@/lib/home";

/** Rendered only once the designers copy exists. */
export default function DesignersBlock() {
  const lines = DESIGNERS_LINES?.filter((l) => l.trim()) ?? [];
  if (!DESIGNERS_HEADING && lines.length === 0) return null;

  return (
    <section className="bg-canvas-muted py-16 md:py-24">
      <PageContainer>
        <div className="max-w-[60ch]">
          {DESIGNERS_HEADING && <h2 className="text-heading font-medium text-ink">{DESIGNERS_HEADING}</h2>}
          {lines.length > 0 && (
            <div className="mt-6 space-y-3 text-ink">
              {lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
          {DESIGNERS_CTA && (
            <Link
              href={DESIGNERS_HREF}
              className="mt-8 inline-flex min-h-11 items-center text-ink underline underline-offset-4"
            >
              {DESIGNERS_CTA}
            </Link>
          )}
        </div>
      </PageContainer>
    </section>
  );
}
