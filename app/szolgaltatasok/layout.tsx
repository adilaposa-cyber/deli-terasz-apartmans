import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Szolgáltatások, feltételek és házirend | Déli Terasz Apartmanok Győr",
  description:
    "Ingyenes parkolás és WiFi, 24/7 ügyfélszolgálat, professzionális takarítás. Foglalási feltételek, házirend, be- és kijelentkezés részletei.",
  alternates: { canonical: "/szolgaltatasok" },
  openGraph: {
    title: "Szolgáltatások, feltételek és házirend",
    description: "Ingyenes parkolás és WiFi, 24/7 ügyfélszolgálat, professzionális takarítás. Foglalási feltételek, házirend, be- és kijelentkezés részletei.",
    url: "/szolgaltatasok",
  },
}

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
