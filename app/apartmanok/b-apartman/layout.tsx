import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "B Apartman – 5 fő, 61 m² | Déli Terasz Apartmanok Győr",
  description:
    "B Apartman: 61 m², 5 fő részére, 2 hálószoba (3 ágy), amerikai konyhával, konyhaszigettel és belső udvari terasszal. Ingyenes parkolás és WiFi, klíma, önálló bejelentkezés. 27 000 Ft/éjszaka. Győr-Ménfőcsanak.",
  alternates: { canonical: "/apartmanok/b-apartman" },
  openGraph: {
    title: "B Apartman – Déli Terasz Apartmanok Győr",
    description: "61 m², 5 fő, 27 000 Ft/éjszaka. Ingyenes parkolás, WiFi, klíma.",
    url: "/apartmanok/b-apartman",
    images: [{ url: "/b-1.jpg", width: 1200, height: 630, alt: "B Apartman" }],
  },
}

// Strukturált adat: a Google így értheti meg, hogy ez egy konkrét szálláshely
const apartmentSchema = {
  "@context": "https://schema.org",
  "@type": "Accommodation",
  name: "B Apartman – Déli Terasz Apartmanok",
  description: "B Apartman: 61 m², 5 fő részére, 2 hálószoba (3 ágy), amerikai konyhával, konyhaszigettel és belső udvari terasszal. Ingyenes parkolás és WiFi, klíma, önálló bejelentkezés. 27 000 Ft/éjszaka. Győr-Ménfőcsanak.",
  occupancy: { "@type": "QuantitativeValue", maxValue: 5, unitCode: "C62" },
  floorSize: { "@type": "QuantitativeValue", value: 61, unitCode: "MTK" },
  numberOfBedrooms: 2,
  numberOfBathroomsTotal: 1,
  petsAllowed: false,
  smokingAllowed: false,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Öreg út 21",
    addressLocality: "Győr",
    postalCode: "9012",
    addressCountry: "HU",
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "9.5",
    bestRating: "10",
    reviewCount: "229",
  },
  amenityFeature: [
    { "@type": "LocationFeatureSpecification", name: "Ingyenes WiFi", value: true },
    { "@type": "LocationFeatureSpecification", name: "Ingyenes parkolás", value: true },
    { "@type": "LocationFeatureSpecification", name: "Légkondicionálás", value: true },
    { "@type": "LocationFeatureSpecification", name: "Felszerelt konyha", value: true },
  ],
}

export default function ApartmentLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(apartmentSchema) }} />
      {children}
    </>
  )
}
