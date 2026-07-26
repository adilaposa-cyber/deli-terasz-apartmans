import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Galéria – Fotók az apartmanokról | Déli Terasz Apartmanok Győr",
  description:
    "Nézze meg apartmanjaink fotóit: nappalik, hálószobák, konyhák, fürdőszobák, terasz és udvar. Mind a három apartman valódi képekkel, Győr-Ménfőcsanakon.",
  alternates: { canonical: "/galeria" },
  openGraph: {
    title: "Galéria – Fotók az apartmanokról",
    description: "Nézze meg apartmanjaink fotóit: nappalik, hálószobák, konyhák, fürdőszobák, terasz és udvar. Mind a három apartman valódi képekkel, Győr-Ménfőcsanakon",
    url: "/galeria",
  },
}

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
