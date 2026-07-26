import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Gyakori kérdések – Bejelentkezés, parkolás, IFA, házirend | Déli Terasz Apartmanok",
  description:
    "Válaszok a leggyakoribb kérdésekre: mikor lehet bejelentkezni, hogyan működik a kulcsszéf, van-e ingyenes parkolás, mennyi az idegenforgalmi adó, vihetek-e kutyát, van-e gyerekágy.",
  alternates: { canonical: "/gyik" },
  openGraph: {
    title: "Gyakori kérdések – Déli Terasz Apartmanok",
    description: "Bejelentkezés, parkolás, idegenforgalmi adó, házirend — minden, amit tudni érdemes.",
    url: "/gyik",
  },
}

// A kérdés-válasz párok magyarul a Google "kiemelt találat" (FAQ rich result) számára.
// FONTOS: ennek egyeznie kell az oldalon látható szöveggel.
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Mikor lehet bejelentkezni és kijelentkezni?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A bejelentkezés 15:00 órától lehetséges, a kijelentkezés 10:00 óráig tart. Önálló bejelentkezés (self check-in) működik kulcsszéffel, így bármikor megérkezhet — a kódot a foglalás visszaigazolásában küldjük el.",
      },
    },
    {
      "@type": "Question",
      name: "Van ingyenes parkolás?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Igen, minden apartmanhoz ingyenes, saját parkolóhely tartozik közvetlenül az épület előtt. Nem kell előre foglalni, és nem kerül semmibe.",
      },
    },
    {
      "@type": "Question",
      name: "Mennyi az idegenforgalmi adó (IFA)?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Az idegenforgalmi adó 450 Ft fő/éjszaka, vagy 1,5 EUR fő/éjszaka. A 18 év alattiaknak ingyenes. Az IFA nem része a szállásdíjnak, a helyszínen fizetendő.",
      },
    },
    {
      "@type": "Question",
      name: "Vihetek magammal háziállatot?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sajnos háziállatot nem tudunk fogadni az apartmanokban.",
      },
    },
    {
      "@type": "Question",
      name: "Van WiFi az apartmanokban?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Igen, minden apartmanban ingyenes, nagy sebességű WiFi érhető el (kb. 42 Mbps). A TV-ken streaming szolgáltatások (Netflix, YouTube) és számos TV-csatorna is elérhető.",
      },
    },
    {
      "@type": "Question",
      name: "Kérhető gyerekágy vagy kiságy?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Igen, 0–3 éves korig ingyenesen kérhető kiságy, elérhetőség függvényében. Kérjük, foglaláskor jelezze a megjegyzés rovatban. Pótágyat nem tudunk biztosítani.",
      },
    },
    {
      "@type": "Question",
      name: "Hogyan és mikor kell fizetni?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A weboldalon azonnal, biztonságosan fizethet bankkártyával, Apple Pay-jel, Google Pay-jel vagy SimplePay-jel. A foglalás a sikeres fizetés után válik véglegessé, és azonnal küldjük az e-mailes visszaigazolást.",
      },
    },
    {
      "@type": "Question",
      name: "Lehet dohányozni az apartmanban?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Az apartmanok nemdohányzók, belül tilos a dohányzás. A teraszon és az udvaron lehetőség van rá.",
      },
    },
    {
      "@type": "Question",
      name: "Milyen messze van a városközpont?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Az apartmanok Győr-Ménfőcsanakon találhatók, csendes környéken. A győri városháza kb. 10 km-re, a bazilika 11 km-re van. A Ménfőcsanak vasútállomás gyalog kb. 950 méterre található, az autópálya közel van.",
      },
    },
    {
      "@type": "Question",
      name: "Hány fő fér el az apartmanokban?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Az A apartmanban 6 fő, a B apartmanban 5 fő, a C apartmanban 5 fő fér el. Mindegyik apartman 2 hálószobás, 60–61 m² alapterületű.",
      },
    },
    {
      "@type": "Question",
      name: "Van csendes pihenőidő?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Igen, 20:00 és 09:00 között kérjük a csend megtartását. Bulit, rendezvényt, legény- vagy leánybúcsút nem tartunk lehetségesnek az apartmanokban.",
      },
    },
    {
      "@type": "Question",
      name: "Lemondható a foglalás?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A lemondási feltételek a választott ajánlattól függenek. Kérjük, lemondási szándékát mielőbb jelezze telefonon (+36 30 149 9009) vagy e-mailben (deliterasza@outlook.hu).",
      },
    },
  ],
}

export default function GyikLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      {children}
    </>
  )
}
