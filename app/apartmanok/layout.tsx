import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Apartmanjaink – A, B és C apartman | Déli Terasz Apartmanok Győr",
  description:
    "Három modern, teljesen felszerelt apartman Győr-Ménfőcsanakon: 5–6 fő részére, 2-2 hálószobával, ingyenes parkolással, klímával és önálló bejelentkezéssel. Már 26.000 Ft/éjszakától.",
  alternates: { canonical: "/apartmanok" },
  openGraph: {
    title: "Apartmanjaink – Déli Terasz Apartmanok",
    description: "Három modern apartman Győr-Ménfőcsanakon, 26.000 Ft/éjszakától.",
    url: "/apartmanok",
  },
}

export default function ApartmanokLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
