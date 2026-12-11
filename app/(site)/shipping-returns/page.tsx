import PageContainer from "@/components/layout/PageContainer";

export const metadata = {
  title: "Shipping and returns",
  description: "Shipping zones, timelines, and returns policy for original paintings.",
};

export default function ShippingReturnsPage() {
  return (
    <PageContainer className="py-10 md:py-16">
      <div className="max-w-[68ch]">
      <h1 className="mb-8 text-heading font-medium text-ink">Shipping and returns</h1>

      <section className="mb-12">
        <h2 className="mb-3 text-title font-medium text-ink">Shipping</h2>
        <p className="reading mb-3 text-ink">
          Each painting is an original, one-of-a-kind piece, carefully packaged to protect it in transit.
          Shipping costs and timelines vary by destination:
        </p>
        <ul className="reading list-disc space-y-1 pl-5 text-ink">
          <li>Ukraine — via Nova Poshta, typically 1–3 business days</li>
          <li>Europe — international courier, typically 7–14 business days</li>
          <li>United States — international courier, typically 10–21 business days</li>
        </ul>
        <p className="reading mt-3 text-ink">
          Exact shipping cost is confirmed with you directly after your inquiry, based on destination and
          package size. Customs fees or import duties, if applicable, are the buyer&apos;s responsibility.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-title font-medium text-ink">Returns</h2>
        <p className="reading mb-3 text-ink">
          Because each piece is a unique original, we generally do not accept returns for change of mind.
        </p>
        <p className="reading text-ink">
          If your painting arrives damaged in transit, contact us within 48 hours of delivery with photos
          of the damage and packaging. We will work with you on a resolution.
        </p>
      </section>
      </div>
    </PageContainer>
  );
}