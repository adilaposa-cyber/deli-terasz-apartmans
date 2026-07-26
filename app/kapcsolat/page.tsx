"use client"

import { LanguageSelector } from "@/components/language-selector"
import { useLanguage } from "@/lib/language-context"
import { translations } from "@/lib/translations"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Phone, Mail, MapPin, Clock, Calendar } from 'lucide-react'

export default function ContactPage() {
  const { language } = useLanguage()
  const t = translations[language]

  const contactInfo = [
    { icon: <Phone className="h-6 w-6 text-blue-600" />, title: t.contactPage.phoneTitle, content: "+36 30 149 9009", description: t.contactPage.phoneDesc, href: "tel:+36301499009" },
    { icon: <Mail className="h-6 w-6 text-blue-600" />, title: t.contactPage.emailTitle, content: "deliterasza@outlook.hu", description: t.contactPage.emailDesc, href: "mailto:deliterasza@outlook.hu" },
    { icon: <MapPin className="h-6 w-6 text-blue-600" />, title: t.contactPage.addressTitle, content: "9012 Győr, Öreg Út 21/A", description: t.contactPage.addressDesc, href: "https://maps.google.com/?q=9012+Győr,+Öreg+Út+21/A" },
    { icon: <Clock className="h-6 w-6 text-blue-600" />, title: t.contactPage.hoursTitle, content: t.contactPage.hoursContent, description: t.contactPage.hoursDesc },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SiteHeader />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Contact Information */}
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.contactPage.heading}</h2>
          <p className="text-lg text-gray-600">
            {t.contactPage.sub}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          {contactInfo.map((info, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                {info.href ? (
                  <a href={info.href} className="block">
                    <div className="flex items-start space-x-4">
                      <div className="bg-blue-100 rounded-lg p-3">{info.icon}</div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">{info.title}</h3>
                        <p className="text-gray-900 font-medium hover:text-blue-600 transition-colors">{info.content}</p>
                        <p className="text-sm text-gray-500">{info.description}</p>
                      </div>
                    </div>
                  </a>
                ) : (
                  <div className="flex items-start space-x-4">
                    <div className="bg-blue-100 rounded-lg p-3">{info.icon}</div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{info.title}</h3>
                      <p className="text-gray-900 font-medium">{info.content}</p>
                      <p className="text-sm text-gray-500">{info.description}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Map Placeholder */}
        <Card className="mb-8">
          <CardContent className="p-0">
            <a 
              href="https://maps.google.com/?q=9012+Győr,+Öreg+Út+21/A" 
              target="_blank" 
              rel="noopener noreferrer"
              className="block"
            >
              <div className="relative h-64 sm:h-80 rounded-lg overflow-hidden group">
                {/* Beágyazott térkép — a látogató rögtön látja, hol vagyunk */}
                <iframe
                  title="Déli Terasz Apartmanok térkép"
                  src="https://www.google.com/maps?q=9012+Gy%C5%91r,+%C3%96reg+%C3%BAt+21&output=embed"
                  className="absolute inset-0 w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                {/* Rákattintva a teljes Google Térkép nyílik meg */}
                <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur px-3 py-2 rounded-md shadow-sm pointer-events-none">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
                    <MapPin className="h-4 w-4 text-blue-600" />
                    9012 Győr, Öreg Út 21/A
                  </div>
                </div>
              </div>
            </a>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Button variant="outline" asChild className="h-auto p-6 bg-white hover:bg-blue-50">
            <Link href="/foglalas">
              <div className="text-center">
                <Calendar className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <div className="font-semibold text-lg">{t.contactPage.bookTitle}</div>
                <div className="text-sm text-gray-500">{t.contactPage.bookDesc}</div>
              </div>
            </Link>
          </Button>
          <Button variant="outline" asChild className="h-auto p-6 bg-white hover:bg-green-50">
            <a href="tel:+36301499009">
              <div className="text-center">
                <Phone className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <div className="font-semibold text-lg">{t.contactPage.callTitle}</div>
                <div className="text-sm text-gray-500">+36 30 149 9009</div>
              </div>
            </a>
          </Button>
        </div>
      </div>
    </div>
  )
}
