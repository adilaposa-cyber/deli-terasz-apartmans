import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Kapcsolat – Telefon, e-mail és cím | Déli Terasz Apartmanok Győr",
  description:
    "Vegye fel velünk a kapcsolatot: +36 30 149 9009, deliterasza@outlook.hu. Cím: 9012 Győr, Öreg Út 21/A. Telefonos elérhetőség minden nap 8:00-22:00 között.",
  alternates: { canonical: "/kapcsolat" },
  openGraph: {
    title: "Kapcsolat – Telefon, e-mail és cím",
    description: "Vegye fel velünk a kapcsolatot: +36 30 149 9009, deliterasza@outlook.hu. Cím: 9012 Győr, Öreg Út 21/A. Telefonos elérhetőség minden nap 8:00-22:00 köz",
    url: "/kapcsolat",
  },
}

export default function PageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
