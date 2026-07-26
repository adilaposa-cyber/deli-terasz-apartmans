import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { LanguageProvider } from "@/lib/language-context"
import Chatbot from "@/components/chatbot" // Fixed import to match default export
import CookieConsent from "@/components/cookie-consent"
import BackToTop from "@/components/back-to-top"

// Strukturált adat (JSON-LD) a Google találati megjelenéshez
const structuredData = {
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  name: "Déli Terasz Apartmanok",
  description:
    "Modern, teljesen felszerelt apartmanok Győr-Ménfőcsanakon, ingyenes parkolással és önálló bejelentkezéssel.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Öreg út 21",
    addressLocality: "Győr",
    postalCode: "9012",
    addressCountry: "HU",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 47.6297,
    longitude: 17.6157,
  },
  telephone: "+36301499009",
  email: "deliterasza@outlook.hu",
  priceRange: "26000-28000 HUF",
  checkinTime: "15:00",
  checkoutTime: "10:00",
  amenityFeature: [
    { "@type": "LocationFeatureSpecification", name: "Ingyenes WiFi", value: true },
    { "@type": "LocationFeatureSpecification", name: "Ingyenes parkolás", value: true },
    { "@type": "LocationFeatureSpecification", name: "Légkondicionálás", value: true },
    { "@type": "LocationFeatureSpecification", name: "Önálló bejelentkezés", value: true },
  ],
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "9.3",
    bestRating: "10",
    reviewCount: "612",
  },
}

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"),
  title: "Déli Terasz Apartmanok - Modern Apartmanok Győrben",
  description:
    "Kényelmes és modern apartmanok Győr-Ménfőcsanakon, csendes környezetben. Teljesen felszerelt lakások, ingyenes WiFi és parkolás.",
  keywords:
    "apartman, Győr, Ménfőcsanak, szállás, foglalás, ingyenes parkolás, wifi, önálló bejelentkezés, Déli Terasz",
  authors: [{ name: "Déli Terasz Apartmanok" }],
  alternates: {
    canonical: "/",
    // Nyelvi változatok — a Google így tudja, hogy ugyanaz az oldal 4 nyelven érhető el
    languages: {
      hu: "/?lang=hu",
      en: "/?lang=en",
      de: "/?lang=de",
      nl: "/?lang=nl",
      "x-default": "/",
    },
  },
  openGraph: {
    title: "Déli Terasz Apartmanok",
    description: "Modern apartmanok Győr-Ménfőcsanakon",
    url: "/",
    siteName: "Déli Terasz Apartmanok",
    images: [
      {
        url: "/c-8.jpg",
        width: 1200,
        height: 630,
        alt: "Déli Terasz Apartmanok",
      },
    ],
    locale: "hu_HU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Déli Terasz Apartmanok",
    description: "Modern apartmanok Győr-Ménfőcsanakon",
    images: ["/c-8.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="hu">
      <body className={inter.className}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <LanguageProvider>
          {children}
          <Chatbot />
          <BackToTop />
          <CookieConsent />
        </LanguageProvider>
      </body>
    </html>
  )
}
