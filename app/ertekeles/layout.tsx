import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Vendégértékelések – Mit mondanak rólunk? | Déli Terasz Apartmanok Győr",
  description:
    "Olvassa el korábbi vendégeink értékeléseit, vagy írja meg saját véleményét. Apartmanjaink 9,1–9,5 pontos átlaggal szerepelnek a Booking.com-on.",
  alternates: { canonical: "/ertekeles" },
  openGraph: {
    title: "Vendégértékelések – Mit mondanak rólunk?",
    description: "Olvassa el korábbi vendégeink értékeléseit, vagy írja meg saját véleményét. Apartmanjaink 9,1–9,5 pontos átlaggal szerepelnek a Booking.com-on.",
    url: "/ertekeles",
  },
}

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
