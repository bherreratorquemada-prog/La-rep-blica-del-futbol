import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import AnalyticsGate from "@/components/AnalyticsGate";
import InstalarApp from "@/components/InstalarApp";
import { site } from "@/lib/site";

const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", weight: ["400", "500", "600", "700"], display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const viewport: Viewport = {
  themeColor: "#0b0b0d",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  applicationName: "La República del Fútbol",
  appleWebApp: { capable: true, title: "República", statusBarStyle: "black-translucent" },
  metadataBase: new URL(site.url),
  title: { default: "LA REPÚBLICA DEL FÚTBOL — El fútbol pertenece a quienes lo sienten", template: "%s | LA REPÚBLICA DEL FÚTBOL" },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "LA REPÚBLICA DEL FÚTBOL",
    description: site.description,
    url: "/",
    siteName: site.name,
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "LA REPÚBLICA DEL FÚTBOL — El fútbol pertenece a quienes lo sienten" }],
  },
  twitter: { card: "summary_large_image", title: "LA REPÚBLICA DEL FÚTBOL", description: site.description, images: ["/opengraph-image"] },
  robots: { index: true, follow: true },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/icon", sizes: "64x64", type: "image/png" }], apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "La República del Fútbol",
      alternateName: ["LA REPÚBLICA DEL FÚTBOL", "La Republica del Futbol"],
      url: site.url,
      description: site.description,
      inLanguage: "es-ES",
      publisher: { "@id": `${site.url}/#organizacion` },
    },
    {
      "@type": "Organization",
      "@id": `${site.url}/#organizacion`,
      name: "La República del Fútbol",
      url: site.url,
      logo: `${site.url}/favicon.svg`,
      sameAs: [
        "https://www.instagram.com/larepublicadelfutbol.es",
        "https://www.tiktok.com/@larepublicadelfutbol",
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${oswald.variable} ${inter.variable}`}>
      <body className="min-h-screen antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#d4af37] focus:px-4 focus:py-2 focus:font-bold focus:text-black">
          Saltar al contenido
        </a>
        <Header />
        <main id="contenido">{children}</main>
        <Footer />
        <CookieConsent />
        <AnalyticsGate />
        <InstalarApp />
      </body>
    </html>
  );
}
