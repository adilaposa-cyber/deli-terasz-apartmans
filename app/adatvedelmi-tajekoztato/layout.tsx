import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Adatvédelmi tájékoztató (GDPR) | Déli Terasz Apartmanok",
  description:
    "Adatkezelési tájékoztatónk: milyen adatokat kezelünk, milyen jogalapon, meddig tároljuk őket, kik az adatfeldolgozók, és milyen jogok illetik meg Önt.",
  alternates: { canonical: "/adatvedelmi-tajekoztato" },
  openGraph: {
    title: "Adatvédelmi tájékoztató (GDPR)",
    description: "Adatkezelési tájékoztatónk: milyen adatokat kezelünk, milyen jogalapon, meddig tároljuk őket, kik az adatfeldolgozók, és milyen jogok illetik meg Önt.",
    url: "/adatvedelmi-tajekoztato",
  },
}

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
