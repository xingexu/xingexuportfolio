import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "./midnight.css";
import { SITE, LINKS } from "./data";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PageTransitions from "@/components/PageTransitions";
import MidnightBackground from "@/components/MidnightBackground";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-je",
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Xinge Xu",
    template: "%s · Xinge Xu",
  },
  description: SITE.description,
  applicationName: "Xinge Xu",
  authors: [{ name: "Xinge Xu" }],
  creator: "Xinge Xu",
  keywords: [
    "Xinge Xu",
    "Fullstack Software Developer",
    "Web Developer",
    "Next.js",
    "React",
    "TypeScript",
    "Western CS",
    "Ivey AEO",
    "Portfolio",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Xinge Xu",
    title: "Xinge Xu",
    description: SITE.description,
    url: SITE.url,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Xinge Xu",
    description: SITE.description,
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#050611",
  width: "device-width",
  initialScale: 1,
};

// Structured data (JSON-LD) so Google can understand "this site is a person"
// and show a richer result — none of this is visible to human visitors.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Xinge Xu",
  url: SITE.url,
  jobTitle: "Fullstack Software Developer",
  description: SITE.description,
  image: `${SITE.url}/images/photo.png`,
  alumniOf: { "@type": "EducationalOrganization", name: "Bayview Secondary School" },
  sameAs: [LINKS.github, LINKS.linkedin],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={jetbrainsMono.variable}
      data-scroll-behavior="smooth"
    >
      <body className="site-shell">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <MidnightBackground />
        <PageTransitions>
          <Nav />
          <main id="page-content">{children}</main>
          <Footer />
        </PageTransitions>
      </body>
    </html>
  );
}
