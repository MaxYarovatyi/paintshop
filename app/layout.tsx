import type { Metadata } from "next";
import { Schibsted_Grotesk, Spectral } from "next/font/google";
import { SHOP_NAME, TAGLINE, SITE_URL } from "@/lib/brand";
import "./globals.css";
import "flag-icons/css/flag-icons.min.css";

// Interface, headings, wall labels. Variable font; only 400 and 500 are used.
const sans = Schibsted_Grotesk({
  variable: "--font-sans-variable",
  subsets: ["latin"],
});

// Long reading text only.
const serif = Spectral({
  variable: "--font-serif-variable",
  subsets: ["latin"],
  weight: ["300", "400"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SHOP_NAME, template: `%s | ${SHOP_NAME}` },
  description: TAGLINE,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} h-full antialiased`}
    >
      <body className="bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
