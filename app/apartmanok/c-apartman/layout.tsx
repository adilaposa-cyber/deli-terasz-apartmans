import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "C Apartman – 5 fő, 60 m² | Déli Terasz Apartmanok Győr",
  description:
    "C Apartman: 60 m², 5 fő részére, 2 hálószoba (4 ágy), teraszos, belső udvari kilátással, minden ablakon redőnnyel. Ingyenes parkolás és WiFi, klíma, önálló bejelentkezés. 26 000 Ft/éjszaka. Győr-Ménfőcsanak.",
  alternates: { canonical: "/apartmanok/c-apartman" },
  openGraph: {
    title: "C Apartman – Déli Terasz Apartmanok Győr",
    description: "60 m², 5 fő, 26 000 Ft/éjszaka. Ingyenes parkolás, WiFi, klíma.",
    url: "/apartmanok/c-apartman",
    images: [{ url: "/c-8.jpg", width: 1200, height: 630, alt: "C Apartman" }],
  },
}

// Strukturált adat: a Google így értheti meg, hogy ez egy konkrét szálláshely
const apartmentSchema = {
  "@context": "https://schema.org",
  "@type": "Accommodation",
  name: "C Apartman – Déli Terasz Apartmanok",
  description: "C Apartman: 60 m², 5 fő részére, 2 hálószoba (4 ágy), teraszos, belső udvari kilátással, minden ablakon redőnnyel. Ingyenes parkolás és WiFi, klíma, önálló bejelentkezés. 26 000 Ft/éjszaka. Győr-Ménfőcsanak.",
  occupancy: { "@type": "QuantitativeValue", maxValue: 5, unitCode: "C62" },
  floorSize: { "@type": "QuantitativeValue", value: 60, unitCode: "MTK" },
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
    ratingValue: "9.1",
    bestRating: "10",
    reviewCount: "149",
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
