import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Általános Szerződési Feltételek (ÁSZF) | Déli Terasz Apartmanok",
  description:
    "Foglalási és tartózkodási feltételek: fizetés, lemondás, be- és kijelentkezés, házirend, kártérítés, idegenforgalmi adó. Déli Terasz Apartmanok, Győr-Ménfőcsanak.",
  alternates: { canonical: "/aszf" },
  robots: { index: true, follow: true },
}

export default function AszfLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
