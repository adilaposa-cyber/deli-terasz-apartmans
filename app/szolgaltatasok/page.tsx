"use client"

import { useLanguage } from "@/lib/language-context"
import { translations } from "@/lib/translations"
import { LanguageSelector } from "@/components/language-selector"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import Link from "next/link"
import { ArrowLeft, Shield, Clock, Users, Star, CheckCircle } from 'lucide-react'

export default function ServicesPage() {
  const { language } = useLanguage()
  const t = translations[language]

  const services = t.servicesPage.services.map((sv, i) => ({
    ...sv,
    icon: [<Users className="h-8 w-8 text-blue-600" />, <Clock className="h-8 w-8 text-blue-600" />, <Shield className="h-8 w-8 text-blue-600" />][i],
  }))

  const policies = t.servicesPage.policies

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SiteHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Services Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.servicesPage.servicesHeading}</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              {t.servicesPage.servicesSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card key={index} className="h-full">
                <CardHeader className="text-center">
                  <div className="flex justify-center mb-4">{service.icon}</div>
                  <CardTitle>{service.title}</CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {service.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        <span className="text-sm text-gray-600">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Policies Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.servicesPage.policiesHeading}</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">{t.servicesPage.policiesSub}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {policies.map((policy, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-500 mr-2" />
                    {policy.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {policy.items.map((item, itemIndex) => (
                      <li key={itemIndex} className="flex items-start">
                        <Badge variant="outline" className="mr-2 mt-0.5 text-xs">
                          {itemIndex + 1}
                        </Badge>
                        <span className="text-sm text-gray-600">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section className="bg-white rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.servicesPage.contactHeading}</h2>
          <p className="text-gray-600 mb-6">
            {t.servicesPage.contactSub}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild>
              <Link href="/kapcsolat">{t.servicesPage.contactBtn}</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/foglalas">{t.servicesPage.bookBtn}</Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
