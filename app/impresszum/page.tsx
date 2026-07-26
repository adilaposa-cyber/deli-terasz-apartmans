"use client"

import Link from "next/link"
import { Building2, Phone, Mail, MapPin, Server, FileCheck } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SiteHeader } from "@/components/site-header"
import { ScrollReveal } from "@/components/scroll-reveal"

// Impresszum. A ⚠️ jelölésű mezőket a szolgáltatónak ki kell töltenie
// a saját cégadataival (adószám, nyilvántartási szám, pontos név/forma).
export default function ImpresszumPage() {
  const blocks = [
    {
      icon: <Building2 className="h-5 w-5 text-blue-600" />,
      title: "A szolgáltató adatai",
      rows: [
        ["Szolgáltatás neve", "Déli Terasz Apartmanok"],
        ["Üzemeltető neve", "⚠️ KITÖLTENDŐ – az üzemeltető (egyéni vállalkozó / cég) hivatalos neve"],
        ["Székhely", "9012 Győr, Öreg út 21."],
        ["Adószám", "⚠️ KITÖLTENDŐ – adószám"],
        ["Nyilvántartási szám", "⚠️ KITÖLTENDŐ – egyéni vállalkozói nyilvántartási szám vagy cégjegyzékszám"],
      ],
    },
    {
      icon: <FileCheck className="h-5 w-5 text-blue-600" />,
      title: "Szálláshely-szolgáltatás",
      rows: [
        ["Szálláshely megnevezése", "Déli Terasz A, B és C Apartman"],
        ["Szálláshely címe", "9012 Győr, Öreg út 21/A, 21/B, 21/C"],
        ["Üzemeltetési engedély száma", "MA22054355"],
        ["Nyilvántartásba vevő hatóság", "Győr Megyei Jogú Város Jegyzője"],
        ["NTAK regisztrációs szám", "⚠️ KITÖLTENDŐ – NTAK szám"],
      ],
    },
    {
      icon: <Phone className="h-5 w-5 text-blue-600" />,
      title: "Kapcsolat",
      rows: [
        ["Telefon", "+36 30 149 9009"],
        ["E-mail", "deliterasza@outlook.hu"],
        ["Ügyfélszolgálat", "Hétfő–Vasárnap 8:00–22:00"],
      ],
    },
    {
      icon: <Server className="h-5 w-5 text-blue-600" />,
      title: "Tárhelyszolgáltató",
      rows: [
        ["Név", "Vercel Inc."],
        ["Székhely", "440 N Barranca Ave #4133, Covina, CA 91723, Amerikai Egyesült Államok"],
        ["Kapcsolat", "privacy@vercel.com"],
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SiteHeader />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3 animate-fade-in-up">Impresszum</h1>
          <p className="text-gray-600 animate-fade-in-up animation-delay-100">
            A weboldal üzemeltetőjének adatai
          </p>
        </div>

        <div className="space-y-6">
          {blocks.map((b, i) => (
            <ScrollReveal key={i} delay={Math.min(i, 4) * 70}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    {b.icon}
                    <span>{b.title}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="divide-y divide-gray-100">
                    {b.rows.map(([label, value], j) => (
                      <div key={j} className="py-2.5 sm:grid sm:grid-cols-3 sm:gap-4">
                        <dt className="text-sm font-medium text-gray-500">{label}</dt>
                        <dd
                          className={`text-sm sm:col-span-2 ${
                            value.startsWith("⚠️") ? "text-amber-700 font-medium" : "text-gray-900"
                          }`}
                        >
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-8 text-center text-sm text-gray-600 space-y-1">
          <p>
            <Link href="/aszf" className="text-blue-600 hover:underline">
              Általános Szerződési Feltételek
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
