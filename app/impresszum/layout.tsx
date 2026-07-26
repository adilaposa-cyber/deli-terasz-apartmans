import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Impresszum | Déli Terasz Apartmanok Győr",
  description:
    "A Déli Terasz Apartmanok üzemeltetőjének adatai: név, székhely, elérhetőség, szálláshely-üzemeltetési engedély száma és tárhelyszolgáltató.",
  alternates: { canonical: "/impresszum" },
  robots: { index: true, follow: true },
}

export default function ImpresszumLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
