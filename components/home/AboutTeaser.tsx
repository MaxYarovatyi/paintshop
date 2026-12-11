import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";
import { ARTIST_NAME } from "@/lib/brand";
import { ABOUT_PORTRAIT_PATH, ABOUT_TEASER } from "@/lib/home";
import PortraitPlaceholder from "./PortraitPlaceholder";

/** Rendered only once the statement exists. */
export default function AboutTeaser() {
  if (!ABOUT_TEASER) return null;
  return (
    <section className="py-16 md:py-24">
      <PageContainer className="w-full">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div className="lg:w-full lg:max-w-md lg:justify-self-end">
            <PortraitPlaceholder imagePath={ABOUT_PORTRAIT_PATH} />
          </div>
          <div className="max-w-lg">
            <h2 className="mb-4 text-heading font-medium text-ink">{ARTIST_NAME}</h2>
            <p className="reading mb-6 text-lead text-ink font-light">{ABOUT_TEASER}</p>
            <Link
              href="/about"
              className="inline-flex min-h-11 items-center text-ink underline underline-offset-4"
            >
              About
            </Link>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
