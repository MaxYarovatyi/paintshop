import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicPaintingBySlug, getPublicPaintings } from "@/lib/supabase/publicQueries";
import ImageViewer from "@/components/painting-detail/ImageViewer";
import WallLabel from "@/components/WallLabel";
import InquiryForm from "@/components/inquiry/InquiryForm";
import PageContainer from "@/components/layout/PageContainer";
import { getPaintingImageUrl } from "@/lib/utils/imageUrl";
import ShareButtons from "@/components/painting-detail/ShareButtons";
import { SITE_URL, SHOP_NAME, ARTIST_NAME, RESERVED_NOTE, SOLD_COMMISSION_LINK, paintingSummary } from "@/lib/brand";

// Known works are prerendered at build time. Other slugs render on first request and are
// then cached. At least one param is required, so an empty catalog gets a placeholder
// that resolves to a 404.
export async function generateStaticParams() {
  const paintings = await getPublicPaintings();
  const params = paintings.map((p) => ({ slug: p.slug }));
  return params.length > 0 ? params : [{ slug: "_" }];
}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}): Promise<Metadata> {
  const {slug} = await params;
  const painting = await getPublicPaintingBySlug(slug);
  if(!painting) return {title: "Painting not found"};

  const primaryImage = painting.images.find((i)=> i.isPrimary) ?? painting.images[0];

  return {
    title: `${painting.title} – Original ${painting.medium}`,
    description: painting.description || `${painting.title}, ${painting.medium}, ${painting.widthCm}x${painting.heightCm} cm. Original painting shipping from Ukraine`,
    openGraph: {
      title: painting.title,
      description: painting.description || paintingSummary(painting),
      images: primaryImage? [{url: getPaintingImageUrl(primaryImage.storagePath)}] : [],
    }
  }
}

export default async function PaintingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const painting = await getPublicPaintingBySlug(slug);
  if (!painting) notFound();
  const shareImage = painting.images.find((i) => i.isPrimary) ?? painting.images[0];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: painting.title,
  description: painting.description,
  image: painting.images.map((img) => getPaintingImageUrl(img.storagePath)),
  brand: { "@type": "Brand", name: SHOP_NAME },
  creator: { "@type": "Person", name: ARTIST_NAME },
  url: `${SITE_URL}/paintings/${painting.slug}`,
  // Sold works carry no price anywhere, including structured data.
  ...(painting.status === "sold"
    ? {}
    : {
        offers: {
          "@type": "Offer",
          priceCurrency: "USD",
          price: painting.priceUsd,
          availability:
            painting.status === "available"
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
        },
      }),
};

  return (
    <PageContainer className="py-6 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_420px]">
        <ImageViewer images={painting.images} title={painting.title} />

        <div className="lg:pt-2">
          <WallLabel painting={painting} size="large" as="h1" />

          {painting.description && (
            <p className="reading mt-8 whitespace-pre-line text-ink">{painting.description}</p>
          )}

          {painting.status === "available" && (
            <section aria-labelledby="inquire" className="mt-10">
              <h2 id="inquire" className="mb-4 text-lead font-medium text-ink">
                Inquire about this work
              </h2>
              <InquiryForm variant={{ kind: "purchase", productId: painting.id }} />
            </section>
          )}
          {painting.status === "reserved" && (
            <section aria-labelledby="waitlist" className="mt-10 max-w-[60ch]">
              <p id="waitlist" className="mb-4 text-ink">{RESERVED_NOTE}</p>
              <InquiryForm variant={{ kind: "waitlist", productId: painting.id }} />
            </section>
          )}
          {painting.status === "sold" && (
            <p className="mt-10 text-ink">
              <Link
                href={`/contact?topic=commission&ref=${encodeURIComponent(painting.slug)}`}
                className="inline-flex min-h-11 items-center underline underline-offset-4"
              >
                {SOLD_COMMISSION_LINK}
              </Link>
            </p>
          )}

          <div className="mt-10">
            <ShareButtons
              url={`${SITE_URL}/paintings/${painting.slug}`}
              title={painting.title}
              imageUrl={shareImage ? getPaintingImageUrl(shareImage.storagePath) : undefined}
              description={painting.description || paintingSummary(painting)}
            />
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
