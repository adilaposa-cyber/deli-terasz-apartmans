"use client"

import { useLanguage } from "@/lib/language-context"
import { translations } from "@/lib/translations"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Shield, Eye, Lock, FileText } from 'lucide-react'
import { LanguageSelector } from "@/components/language-selector"

export default function PrivacyPolicyPage() {
  const { language } = useLanguage()
  const t = translations[language]

  const sections = [
    {
      title: "Adatkezelő azonosítása",
      icon: <FileText className="h-6 w-6 text-blue-600" />,
      content: [
        "Adatkezelő neve: Déli Terasz Apartmanok",
        "Címe: 9012 Győr, Öreg Út 21/A",
        "E-mail címe: deliterasza@outlook.hu",
        "Telefonszáma: +36 30 149 9009",
      ],
    },
    {
      title: "Kezelt személyes adatok köre",
      icon: <Eye className="h-6 w-6 text-blue-600" />,
      content: [
        "Név (természetes személyazonosító adat)",
        "E-mail cím (kapcsolattartási adat)",
        "Telefonszám (kapcsolattartási adat)",
        "Lakcím (kapcsolattartási adat)",
        "Foglalási adatok (érkezés, távozás dátuma)",
        "Fizetési adatok (számlázási információk)",
      ],
    },
    {
      title: "Adatkezelés jogalapja és célja",
      icon: <Shield className="h-6 w-6 text-blue-600" />,
      content: [
        "Szerződés teljesítése (GDPR 6. cikk (1) bekezdés b) pont)",
        "Apartman foglalás lebonyolítása",
        "Számlázás és pénzügyi elszámolás",
        "Ügyfélszolgálati feladatok ellátása",
        "Jogos érdek (GDPR 6. cikk (1) bekezdés f) pont)",
        "Minőségbiztosítás és ügyfél-elégedettség mérése",
      ],
    },
    {
      title: "Adatok tárolásának időtartama",
      icon: <Lock className="h-6 w-6 text-blue-600" />,
      content: [
        "Foglalási adatok: 8 év (számviteli törvény alapján)",
        "Kapcsolattartási adatok: a szerződéses jogviszony megszűnéséig",
        "Marketing célú adatok: a hozzájárulás visszavonásáig",
        "Weboldalon tárolt sütik: 1 év",
      ],
    },
    {
      title: "Adatfeldolgozók (közreműködő szolgáltatók)",
      icon: <Shield className="h-6 w-6 text-blue-600" />,
      content: [
        "Stripe Payments Europe Ltd. — bankkártyás fizetés feldolgozása (kártyaadatokat kizárólag a Stripe kezel)",
        "OTP Mobil Kft. (SimplePay) — bankkártyás fizetés feldolgozása",
        "Supabase Inc. — foglalási adatok biztonságos tárolása (adatbázis)",
        "Vercel Inc. — weboldal üzemeltetés (tárhely)",
        "Resend (Plus Five Five, Inc.) — tranzakciós e-mailek küldése",
        "Booking.com B.V. — naptár-szinkronizáció (személyes adat nem kerül átadásra)",
      ],
    },
    {
      title: "Sütik (cookie-k) és webanalitika",
      icon: <Eye className="h-6 w-6 text-blue-600" />,
      content: [
        "A weboldal működéséhez elengedhetetlen sütiket használunk (pl. nyelvi beállítás)",
        "Google Analytics statisztikai sütiket KIZÁRÓLAG az Ön előzetes hozzájárulásával használunk (cookie-banner)",
        "A Google Analytics-ben az IP-címek anonimizálásra kerülnek",
        "Hozzájárulását bármikor visszavonhatja a böngésző sütijeinek törlésével",
      ],
    },
  ]

  const rights = [
    "Tájékoztatáshoz való jog",
    "Hozzáférési jog",
    "Helyesbítéshez való jog",
    'Törléshez való jog ("elfeledtetéshez való jog")',
    "Adatkezelés korlátozásához való jog",
    "Adathordozhatósághoz való jog",
    "Tiltakozáshoz való jog",
    "Panasztételi jog (NAIH-hoz)",
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SiteHeader />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Introduction */}
        <div className="bg-white rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Bevezetés</h2>
          <p className="text-gray-600 mb-4">
            A Déli Terasz Apartmanok (a továbbiakban: „Adatkezelő") elkötelezett a személyes adatok védelme iránt. Jelen
            adatvédelmi tájékoztató célja, hogy tájékoztassa Önt arról, hogyan kezeljük az Ön személyes adatait
            szolgáltatásaink nyújtása során.
          </p>
          <p className="text-gray-600">
            Az adatkezelés az EU Általános Adatvédelmi Rendeletének (GDPR) és a magyar adatvédelmi jogszabályoknak
            megfelelően történik.
          </p>
        </div>

        {/* Main Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {sections.map((section, index) => (
            <Card key={index} className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  {section.icon}
                  <span>{section.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {section.content.map((item, itemIndex) => (
                    <li key={itemIndex} className="text-sm text-gray-600 flex items-start">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Rights Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-6 w-6 text-blue-600" />
              <span>Az Ön jogai</span>
            </CardTitle>
            <CardDescription>
              A GDPR alapján Önt az alábbi jogok illetik meg személyes adataival kapcsolatban:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rights.map((right, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">{right}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Cookies Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Sütik (Cookies) használata</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-gray-600">
                Weboldalunk sütiket használ a felhasználói élmény javítása érdekében. A sütik kis szöveges fájlok,
                amelyeket a böngésző tárol az Ön eszközén.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Szükséges sütik</h4>
                  <p className="text-sm text-gray-600">A weboldal alapvető működéséhez szükségesek.</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Funkcionális sütik</h4>
                  <p className="text-sm text-gray-600">A felhasználói beállítások megjegyzésére szolgálnak.</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Analitikai sütik</h4>
                  <p className="text-sm text-gray-600">A weboldal használatának elemzésére használjuk.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Section */}
        <Card>
          <CardHeader>
            <CardTitle>Kapcsolat</CardTitle>
            <CardDescription>
              Ha kérdése van az adatkezeléssel kapcsolatban, vagy szeretné gyakorolni jogait, kérjük, vegye fel velünk a
              kapcsolatot:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Elérhetőségek</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>E-mail: deliterasza@outlook.hu</p>
                  <p>Telefon: +36 1 391 1400</p>
                  <p>Cím: 1055 Budapest, Falk Miksa utca 9-11.</p>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Hatóság</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>Nemzeti Adatvédelmi és Információszabadság Hatóság</p>
                  <p>Cím: 1055 Budapest, Falk Miksa utca 9-11.</p>
                  <p>Telefon: +36 1 391 1400</p>
                  <p>E-mail: ugyfelszolgalat@naih.hu</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>Utolsó frissítés: 2024. január 1.</p>
          <p>Ez a tájékoztató a GDPR (EU 2016/679 rendelet) előírásainak megfelelően készült.</p>
        </div>
      </div>
    </div>
  )
}
