"use client"

import { useLanguage } from "@/lib/language-context"
import { translations } from "@/lib/translations"
import { LanguageSelector } from "@/components/language-selector"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Users, Bed, Bath, Square, Star, MapPin } from "lucide-react"
import { ScrollReveal } from "@/components/scroll-reveal"
import { APARTMENT_SHORT_DESC } from "@/lib/apartment-i18n"

export default function ApartmentsPage() {
  const { language } = useLanguage()
  const t = translations[language]

  const apartments = [
    {
      id: "a-apartman",
      name: "A Apartman",
      description:
        "Tágas, légkondicionált apartman 6 fő részére: 2 hálószoba, 5 ágy, erkély és terasz. Külön bejárat, hangszigetelés, akadálymentesített.",
      pricePerNight: 28000,
      maxGuests: 6,
      bedrooms: 2,
      bathrooms: 1,
      area: 61,
      rating: 4.7,
      reviews: 234,
      bookingUrl: "https://www.booking.com/hotel/hu/zuiderterras-apartement-a.hu.html",
      image: "/a-3.jpg",
      features: ["WiFi", "Parkolás", "Klíma", "Erkély", "Akadálymentes"],
    },
    {
      id: "b-apartman",
      name: "B Apartman",
      description:
        "Tágas, világos apartman 5 fő részére: 2 hálószoba, amerikai konyha konyhaszigettel, belső udvarra néző terasz. Allergiamentes, akadálymentesített.",
      pricePerNight: 27000,
      maxGuests: 5,
      bedrooms: 2,
      bathrooms: 1,
      area: 61,
      rating: 4.8,
      reviews: 229,
      bookingUrl: "https://www.booking.com/hotel/hu/deli-terasz.hu.html",
      image: "/b-1.jpg",
      features: ["WiFi", "Parkolás", "Klíma", "Terasz", "Akadálymentes"],
    },
    {
      id: "c-apartman",
      name: "C Apartman",
      description:
        "Légkondicionált, teraszos apartman 5 fő részére: 2 hálószoba, terasz, minden ablakon redőny. Csendes, nyugodt környezet.",
      pricePerNight: 26000,
      maxGuests: 5,
      bedrooms: 2,
      bathrooms: 1,
      area: 60,
      rating: 4.6,
      reviews: 149,
      bookingUrl: "https://www.booking.com/hotel/hu/deli-terasz-c-apartman-free-parking-self-check-in-anytime.hu.html",
      image: "/c-8.jpg",
      features: ["WiFi", "Parkolás", "Klíma", "Terasz", "Redőnyök"],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <SiteHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4 animate-fade-in-up">{t.apartments.pageTitle}</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8 animate-fade-in-up animation-delay-100">
            {t.apartments.pageSubtitle}
          </p>
          <div className="flex items-center justify-center space-x-2 animate-fade-in animation-delay-300">
            <MapPin className="h-5 w-5 text-blue-600" />
            <span className="text-gray-600">{t.apartments.location}</span>
          </div>
        </div>

        {/* Apartments Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {apartments.map((apartment, index) => (
            <ScrollReveal key={apartment.id} delay={index * 120}>
            <Card className="overflow-hidden hover-lift img-zoom h-full">
              <div className="relative">
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={apartment.image || "/placeholder.svg"}
                    alt={apartment.name}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{apartment.name}</CardTitle>
                  <Badge variant="outline" className="text-lg font-semibold">
                    {apartment.pricePerNight.toLocaleString()} {t.apartments.pricePerNight}
                  </Badge>
                </div>
                <a
                  href={apartment.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1 hover:opacity-70 transition-opacity"
                  title="Értékelések megtekintése a Booking.com-on"
                >
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.floor(apartment.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {apartment.rating} ({apartment.reviews} {t.apartments.reviews}) · Booking.com ↗
                  </span>
                </a>
                <CardDescription className="text-base">
                  {APARTMENT_SHORT_DESC[apartment.id]?.[language] || apartment.description}
                </CardDescription>
              </CardHeader>

              <CardContent>
                {/* Apartment Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {apartment.maxGuests} {t.apartments.guests}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Bed className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {apartment.bedrooms} {t.apartments.bedrooms}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Bath className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {apartment.bathrooms} {t.apartments.bathrooms}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Square className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {apartment.area} {t.apartments.area}
                    </span>
                  </div>
                </div>

                {/* Features */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {apartment.features.map((feature, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  <Button variant="outline" asChild className="flex-1 bg-transparent">
                    <Link href={`/apartmanok/${apartment.id}`}>{t.apartments.viewDetails}</Link>
                  </Button>
                  <Button asChild className="flex-1">
                    <Link href="/foglalas">{t.apartments.bookNow}</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
            </ScrollReveal>
          ))}
        </div>

        {/* Features Section */}
        <div className="bg-white rounded-lg p-8">
          <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">{t.apartments.featuresTitle}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                <span className="text-2xl">📶</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">{t.apartments.freeWifi}</h4>
              <p className="text-sm text-gray-600">{t.apartments.freeWifiDesc}</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                <span className="text-2xl">🚗</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">{t.apartments.freeParking}</h4>
              <p className="text-sm text-gray-600">{t.apartments.freeParkingDesc}</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                <span className="text-2xl">🍳</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">{t.apartments.equippedKitchen}</h4>
              <p className="text-sm text-gray-600">{t.apartments.equippedKitchenDesc}</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                <span className="text-2xl">📺</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">{t.apartments.smartTV}</h4>
              <p className="text-sm text-gray-600">{t.apartments.smartTVDesc}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
