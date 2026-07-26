"use client"

import Link from "next/link"
import { ChevronDown, Phone, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { ScrollReveal } from "@/components/scroll-reveal"
import { useLanguage } from "@/lib/language-context"
import { FAQ_ITEMS, FAQ_TEXT } from "@/lib/faq"

export default function GyikPage() {
  const { language } = useLanguage()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SiteHeader />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3 animate-fade-in-up">{FAQ_TEXT.title[language]}</h1>
          <p className="text-lg text-gray-600 animate-fade-in-up animation-delay-100">
            {FAQ_TEXT.subtitle[language]}
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, i) => (
            <ScrollReveal key={i} delay={Math.min(i, 5) * 60}>
              {/* Natív <details>: billentyűzettel is kezelhető, JavaScript nélkül is működik */}
              <details className="group bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 font-medium text-gray-900">
                  <span>{item.q[language]}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-blue-600 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <div className="px-5 pb-5 -mt-1 text-gray-600 leading-relaxed">{item.a[language]}</div>
              </details>
            </ScrollReveal>
          ))}
        </div>

        {/* További kérdés esetén */}
        <ScrollReveal delay={200}>
          <div className="mt-10 bg-white rounded-lg p-6 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{FAQ_TEXT.stillQuestions[language]}</h2>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild variant="outline">
                <a href="tel:+36301499009">
                  <Phone className="h-4 w-4 mr-2" />
                  +36 30 149 9009
                </a>
              </Button>
              <Button asChild>
                <Link href="/kapcsolat">
                  <Mail className="h-4 w-4 mr-2" />
                  {FAQ_TEXT.contactUs[language]}
                </Link>
              </Button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  )
}
