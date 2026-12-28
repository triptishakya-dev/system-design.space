import type { Metadata } from "next";
import { site } from "@/data/site";
import "./fonts.css";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: { default: site.name, template: `%s — ${site.name}` },
  applicationName: site.name,
  description: site.description,
  category: site.category,
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: site.name,
    url: "./",
    description: `${site.motto} ${site.description}`,
  },
  twitter: { card: "summary_large_image" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth">
    <head>
      <link rel="preload" href="/fonts/geist/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <link rel="preload" href="/fonts/geist/geist-mono-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    </head>
    <body id="stratum-page-top">{children}</body>
  </html>;
}
