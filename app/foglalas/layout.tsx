import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Foglalás – Szabad időpontok és azonnali online fizetés | Déli Terasz Apartmanok",
  description:
    "Foglaljon online apartmant Győr-Ménfőcsanakon. Valós idejű szabad időpontok, azonnali visszaigazolás, biztonságos bankkártyás fizetés (Apple Pay, Google Pay, SimplePay). Ingyenes parkolás.",
  alternates: { canonical: "/foglalas" },
  openGraph: {
    title: "Foglalás – Szabad időpontok és azonnali online fizetés",
    description: "Foglaljon online apartmant Győr-Ménfőcsanakon. Valós idejű szabad időpontok, azonnali visszaigazolás, biztonságos bankkártyás fizetés (Apple Pay, Goog",
    url: "/foglalas",
  },
}

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
