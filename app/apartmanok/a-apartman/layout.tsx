import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "A Apartman – 6 fő, 61 m² | Déli Terasz Apartmanok Győr",
  description:
    "A Apartman: 61 m², 6 fő részére, 2 hálószoba (5 ágy), erkéllyel és terasszal, külön bejárattal, akadálymentesítve. Ingyenes parkolás és WiFi, klíma, önálló bejelentkezés. 28 000 Ft/éjszaka. Győr-Ménfőcsanak.",
  alternates: { canonical: "/apartmanok/a-apartman" },
  openGraph: {
    title: "A Apartman – Déli Terasz Apartmanok Győr",
    description: "61 m², 6 fő, 28 000 Ft/éjszaka. Ingyenes parkolás, WiFi, klíma.",
    url: "/apartmanok/a-apartman",
    images: [{ url: "/a-3.jpg", width: 1200, height: 630, alt: "A Apartman" }],
  },
}

// Strukturált adat: a Google így értheti meg, hogy ez egy konkrét szálláshely
const apartmentSchema = {
  "@context": "https://schema.org",
  "@type": "Accommodation",
  name: "A Apartman – Déli Terasz Apartmanok",
  description: "A Apartman: 61 m², 6 fő részére, 2 hálószoba (5 ágy), erkéllyel és terasszal, külön bejárattal, akadálymentesítve. Ingyenes parkolás és WiFi, klíma, önálló bejelentkezés. 28 000 Ft/éjszaka. Győr-Ménfőcsanak.",
  occupancy: { "@type": "QuantitativeValue", maxValue: 6, unitCode: "C62" },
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
    ratingValue: "9.3",
    bestRating: "10",
    reviewCount: "234",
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
