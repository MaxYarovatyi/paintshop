import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";
import { DESIGNERS_CTA, DESIGNERS_HEADING, DESIGNERS_HREF, DESIGNERS_LINES } from "@/lib/home";

/** Rendered only once the designers copy exists. */
export default function DesignersBlock() {
  const lines = DESIGNERS_LINES?.filter((l) => l.trim()) ?? [];
  if (!DESIGNERS_HEADING && lines.length === 0) return null;

  return (
    <section className="snap-block flex items-center bg-canvas-muted py-12 md:py-16 lg:min-h-[100svh]">
      <PageContainer className="w-full">
        <div className="max-w-2xl">
          {DESIGNERS_HEADING && (
            <h2 className="mb-6 font-serif text-2xl text-ink md:text-4xl">{DESIGNERS_HEADING}</h2>
          )}
          {lines.length > 0 && (
            <div className="mb-8 space-y-3 leading-relaxed text-ink-muted">
              {lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
          {DESIGNERS_CTA && (
            <Link
              href={DESIGNERS_HREF}
              className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:underline"
            >
              {DESIGNERS_CTA}
            </Link>
          )}
        </div>
      </PageContainer>
    </section>
  );
}
