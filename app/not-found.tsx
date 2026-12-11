import Link from "next/link";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import PageContainer from "@/components/layout/PageContainer";

export const metadata = { title: "Page not found" };

// Root not-found: renders for unmatched URLs and notFound(), outside the (site) layout,
// so it brings its own header and footer.
export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <main className="flex-1">
        <PageContainer className="py-16 md:py-24">
          <h1 className="mb-4 text-heading font-medium text-ink">Page not found</h1>
          <p className="mb-6 max-w-[60ch] text-ink">This page does not exist or has moved.</p>
          <Link href="/gallery" className="inline-flex min-h-11 items-center text-ink underline underline-offset-4">
            See the works
          </Link>
        </PageContainer>
      </main>
      <Footer />
    </div>
  );
}
