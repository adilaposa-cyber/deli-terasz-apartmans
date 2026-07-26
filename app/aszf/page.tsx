"use client"

import Link from "next/link"
import { FileText, CreditCard, CalendarX, Home, AlertTriangle, Scale } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SiteHeader } from "@/components/site-header"
import { ScrollReveal } from "@/components/scroll-reveal"

// Általános Szerződési Feltételek.
// FIGYELEM: a ⚠️ jelöléssel ellátott adatokat a szolgáltatónak pontosítania kell.
export default function AszfPage() {
  const sections = [
    {
      icon: <FileText className="h-5 w-5 text-blue-600" />,
      title: "1. A szolgáltató adatai és az ÁSZF hatálya",
      items: [
        "Szolgáltató: Déli Terasz Apartmanok",
        "Szálláshely címe: 9012 Győr, Öreg út 21/A, 21/B, 21/C",
        "Kapcsolat: +36 30 149 9009, deliterasza@outlook.hu",
        "Szálláshely-üzemeltetési engedély száma: MA22054355",
        "Jelen ÁSZF a weboldalon (a továbbiakban: Weboldal) leadott foglalásokra vonatkozik, és a foglalás leadásával a Vendég elfogadja azt.",
        "A szerződés nyelve magyar, a szerződés nem minősül írásba foglalt szerződésnek, azt a Szolgáltató nem iktatja.",
      ],
    },
    {
      icon: <CalendarX className="h-5 w-5 text-blue-600" />,
      title: "2. A foglalás menete és létrejötte",
      items: [
        "A Vendég a Weboldalon kiválasztja az apartmant, az érkezés és távozás dátumát, valamint a vendégek számát.",
        "A foglalás a személyes adatok megadása és a fizetés sikeres teljesítése után válik véglegessé.",
        "A szerződés a Szolgáltató által e-mailben küldött visszaigazolás megérkezésével jön létre.",
        "A megadott adatok helyességéért a Vendég felel. Hibás e-mail cím esetén a visszaigazolás nem kézbesíthető.",
        "A minimális tartózkodási idő 1 éjszaka.",
      ],
    },
    {
      icon: <CreditCard className="h-5 w-5 text-blue-600" />,
      title: "3. Árak és fizetés",
      items: [
        "Az árak forintban (HUF) értendők és tartalmazzák az általános forgalmi adót.",
        "Az ár nem tartalmazza az idegenforgalmi adót (IFA): 450 Ft/fő/éjszaka, illetve 1,5 EUR/fő/éjszaka. A 18 év alatti vendégek mentesülnek. Az IFA a helyszínen fizetendő.",
        "A szállásdíj a foglaláskor, online fizetendő bankkártyával, Apple Pay-jel, Google Pay-jel vagy SimplePay-jel.",
        "A bankkártyás fizetést a Stripe Payments Europe Ltd., illetve az OTP Mobil Kft. (SimplePay) biztosítja. A kártyaadatokat a Szolgáltató nem ismeri meg és nem tárolja.",
        "A Weboldalon feltüntetett ár az adott időszakra vonatkozó teljes szállásdíj, amelyet a rendszer az éjszakák száma alapján számol ki.",
      ],
    },
    {
      icon: <CalendarX className="h-5 w-5 text-blue-600" />,
      title: "4. Lemondás és módosítás",
      items: [
        "⚠️ Díjmentes lemondás: az érkezés napját megelőző 48 óráig. Ezen belül a Szolgáltató az első éjszaka díját felszámíthatja. (A Szolgáltató által pontosítandó feltétel.)",
        "Lemondási szándékát a Vendég telefonon (+36 30 149 9009) vagy e-mailben (deliterasza@outlook.hu) jelezheti, a foglalási azonosító megadásával.",
        "Meg nem jelenés (no-show) esetén a Szolgáltató a teljes szállásdíjat felszámíthatja.",
        "A foglalás módosítása (dátum, létszám) a szabad kapacitás függvényében, egyeztetés alapján lehetséges.",
        "A Szolgáltató elháríthatatlan külső ok (vis maior) esetén jogosult a foglalást lemondani; ilyenkor a befizetett díjat maradéktalanul visszatéríti.",
        "A visszatérítés a fizetéskor használt fizetési módra, a lemondástól számított ⚠️ 14 napon belül történik.",
      ],
    },
    {
      icon: <Home className="h-5 w-5 text-blue-600" />,
      title: "5. Be- és kijelentkezés",
      items: [
        "Bejelentkezés: 15:00 órától. Kijelentkezés: 10:00 óráig.",
        "Önálló bejelentkezés (self check-in) kulcsszéffel, a kódot a Szolgáltató a foglalás visszaigazolásában vagy az érkezés előtt küldi meg.",
        "A Vendég köteles érkezésének várható időpontját előre jelezni.",
        "A jogszabály szerint kötelező vendégadat-felvétel (VIZA rendszer) az érkezéskor történik; ehhez a Vendég azonosító okmányának bemutatása szükséges.",
        "A kulcsszéf kódját harmadik személlyel megosztani tilos.",
      ],
    },
    {
      icon: <AlertTriangle className="h-5 w-5 text-blue-600" />,
      title: "6. Házirend",
      items: [
        "Az apartmanokban a dohányzás tilos. A teraszon és az udvaron megengedett.",
        "Háziállat nem hozható.",
        "Csendes pihenőidő: 20:00 és 09:00 között.",
        "Bulik, rendezvények, legény- és leánybúcsúk tartása tilos.",
        "A foglaláskor megadott létszámnál több személy nem tartózkodhat az apartmanban.",
        "A Vendég köteles az apartmant és berendezéseit rendeltetésszerűen használni.",
        "A házirend súlyos megsértése esetén a Szolgáltató jogosult a szerződést azonnali hatállyal felmondani, visszatérítés nélkül.",
      ],
    },
    {
      icon: <Scale className="h-5 w-5 text-blue-600" />,
      title: "7. Kártérítés és felelősség",
      items: [
        "A Vendég felel az általa okozott károkért. A Szolgáltató a tartózkodás során keletkezett kár esetén legfeljebb 100 EUR összegű kártérítést érvényesíthet a kijelentkezés után.",
        "A 100 EUR-t meghaladó kár esetén a Szolgáltató a tényleges kár megtérítését követelheti.",
        "A Szolgáltató nem vállal felelősséget az apartmanban hagyott értéktárgyakért.",
        "A Vendég a szolgáltatással kapcsolatos panaszát a helyszínen, illetve a fenti elérhetőségeken jelezheti; a Szolgáltató azt kivizsgálja.",
      ],
    },
    {
      icon: <Scale className="h-5 w-5 text-blue-600" />,
      title: "8. Panaszkezelés és jogorvoslat",
      items: [
        "Panasz esetén elsődlegesen a Szolgáltatóhoz lehet fordulni a megadott elérhetőségeken.",
        "Békéltető testület: Győr-Moson-Sopron Vármegyei Békéltető Testület, 9021 Győr, Szent István út 10/a.",
        "Fogyasztóvédelmi hatóság: Győr-Moson-Sopron Vármegyei Kormányhivatal Fogyasztóvédelmi Osztálya.",
        "Online vitarendezési platform: ec.europa.eu/odr",
        "A jelen ÁSZF-ben nem szabályozott kérdésekben a magyar jog, különösen a Polgári Törvénykönyv rendelkezései irányadók.",
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SiteHeader />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3 animate-fade-in-up">
            Általános Szerződési Feltételek
          </h1>
          <p className="text-gray-600 animate-fade-in-up animation-delay-100">
            Hatályos: 2026. július 1-től · Déli Terasz Apartmanok, Győr-Ménfőcsanak
          </p>
        </div>

        <div className="space-y-6">
          {sections.map((s, i) => (
            <ScrollReveal key={i} delay={Math.min(i, 4) * 60}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    {s.icon}
                    <span>{s.title}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {s.items.map((item, j) => (
                      <li key={j} className="flex items-start text-sm text-gray-700 leading-relaxed">
                        <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 mr-3 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-8 text-center text-sm text-gray-600">
          <p>
            Kérdése van a feltételekkel kapcsolatban?{" "}
            <Link href="/kapcsolat" className="text-blue-600 hover:underline">
              Vegye fel velünk a kapcsolatot
            </Link>{" "}
            ·{" "}
            <Link href="/adatvedelmi-tajekoztato" className="text-blue-600 hover:underline">
              Adatvédelmi tájékoztató
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
