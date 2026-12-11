import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";

export const metadata = { title: "Inquiry received" };

export default function InquiryReceivedPage() {
  return (
    <PageContainer className="py-16 md:py-24">
      <h1 className="mb-4 text-heading font-medium text-ink">Thank you</h1>
      <p className="mb-6 max-w-[60ch] text-ink">
        We have received your inquiry and will be in touch soon via your preferred contact method.
      </p>
      <Link href="/gallery" className="inline-flex min-h-11 items-center text-ink underline underline-offset-4">
        Back to the works
      </Link>
    </PageContainer>
  );
}
