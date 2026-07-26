"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { translations } from "@/lib/translations"
import { localizeTerm, APARTMENT_DESCRIPTIONS } from "@/lib/apartment-i18n"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Users, Bed, Bath, Square, Star, Wifi, Car, Coffee, Tv, Baseline as Washing } from "lucide-react"
import { LanguageSelector } from "@/components/language-selector"

export default function AApartmanPage() {
  const { language } = useLanguage()
  const t = translations[language]
  const [selectedImage, setSelectedImage] = useState(0)

  const apartment = {
    id: "a-apartman",
    name: "A Apartman",
    description:
      "Tágas, légkondicionált, erkélyes-teraszos apartman 6 fő részére, csendes utcára néző kilátással. 2 hálószoba (5 ágy), nappali kanapéággyal, mosogatógéppel és sütővel felszerelt konyha, zuhanyzós fürdőszoba. Külön bejárat, hangszigetelés, akadálymentesített.",
    pricePerNight: 28000,
    maxGuests: 6,
    bedrooms: 2,
    bathrooms: 1,
    area: 61,
    rating: 4.7,
    reviews: 234,
    bookingUrl: "https://www.booking.com/hotel/hu/zuiderterras-apartement-a.hu.html",
    images: [
      "/a-1.jpg", "/a-2.jpg", "/a-3.jpg", "/a-4.jpg", "/a-5.jpg",
      "/a-6.jpg", "/a-7.jpg", "/a-8.jpg", "/a-9.jpg", "/a-10.jpg",
      "/a-11.jpg", "/a-12.jpg", "/a-13.jpg", "/a-14.jpg", "/a-15.jpg",
      "/a-16.jpg", "/a-17.jpg", "/a-18.jpg", "/a-19.jpg",
    ],
    features: [
      { icon: <Wifi className="h-5 w-5" />, name: "Ingyenes WiFi" },
      { icon: <Car className="h-5 w-5" />, name: "Ingyenes magánparkoló" },
      { icon: <Coffee className="h-5 w-5" />, name: "Felszerelt konyha" },
      { icon: <Tv className="h-5 w-5" />, name: "TV + streaming" },
      { icon: <Washing className="h-5 w-5" />, name: "Mosogatógép" },
    ],
    amenities: [
      "Légkondicionáló",
      "Erkély",
      "Terasz",
      "Akadálymentes",
      "Külön bejárat",
      "Hangszigetelés",
      "Kávéfőző",
      "Elektromos vízforraló",
      "Sütő",
      "Étkezőasztal",
      "Törölközők",
      "Ágynemű",
      "Önálló bejelentkezés (kulcsszéf)",
      "Nemdohányzó",
    ],
    roomDetails: {
      bedroom1: "2 egyszemélyes ágy",
      bedroom2: "2 egyszemélyes ágy",
      livingRoom: "1 kanapéágy",
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/apartmanok">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t.detail.backToApartments}
                </Link>
              </Button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">DT</span>
                </div>
                <span className="font-bold text-xl text-gray-900">Déli Terasz Apartmanok</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <LanguageSelector />
              <Button asChild>
                <Link href="/foglalas">{t.nav.booking}</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div>
            <div className="relative aspect-video mb-4 rounded-lg overflow-hidden">
              <Image
                src={apartment.images[selectedImage] || "/placeholder.svg"}
                alt={`${apartment.name} - ${selectedImage + 1}. kép`}
                fill
                className="object-cover"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {apartment.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative aspect-video rounded-lg overflow-hidden ${
                    selectedImage === index ? "ring-2 ring-blue-500" : ""
                  }`}
                >
                  <Image
                    src={image || "/placeholder.svg"}
                    alt={`${apartment.name} - ${index + 1}. kép`}
                    fill
                    className="object-cover hover:scale-105 transition-transform"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Apartment Details */}
          <div>
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-3xl font-bold text-gray-900">{apartment.name}</h2>
                <Badge variant="secondary" className="text-lg px-3 py-1">
                  {apartment.pricePerNight.toLocaleString()} {t.apartments.pricePerNight}
                </Badge>
              </div>
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.floor(apartment.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {apartment.rating} ({apartment.reviews} {t.detail.reviewsWord})
                  </span>
                </div>
                <a
                  href={apartment.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 underline"
                >
                  {t.detail.viewOnBooking}
                </a>
              </div>
              <p className="text-gray-600 mb-6">{APARTMENT_DESCRIPTIONS[apartment.id][language]}</p>
            </div>

            {/* Apartment Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="text-center p-4 bg-white rounded-lg">
                <Users className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <div className="font-semibold">{apartment.maxGuests} {t.common.guestsUnit}</div>
                <div className="text-sm text-gray-500">{t.detail.maxGuests}</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <Bed className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <div className="font-semibold">{apartment.bedrooms} {t.detail.roomsUnit}</div>
                <div className="text-sm text-gray-500">{t.detail.bedroomsLabel}</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <Bath className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <div className="font-semibold">{apartment.bathrooms} {t.detail.pcs}</div>
                <div className="text-sm text-gray-500">{t.detail.bathroomsLabel}</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <Square className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <div className="font-semibold">{apartment.area} m²</div>
                <div className="text-sm text-gray-500">{t.detail.areaLabel}</div>
              </div>
            </div>

            {/* Features */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>{t.detail.mainFeatures}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {apartment.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="text-blue-600">{feature.icon}</div>
                      <span className="text-gray-700">{localizeTerm(feature.name, language)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Amenities */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>{t.detail.moreAmenities}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {apartment.amenities.map((amenity, index) => (
                    <Badge key={index} variant="outline" className="justify-center">
                      {localizeTerm(amenity, language)}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Room Details */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>{t.detail.roomLayout}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Bed className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <div className="font-semibold">{t.detail.bedroom1}</div>
                      <div className="text-gray-600">{localizeTerm(apartment.roomDetails.bedroom1, language)}</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Bed className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <div className="font-semibold">{t.detail.bedroom2}</div>
                      <div className="text-gray-600">{localizeTerm(apartment.roomDetails.bedroom2, language)}</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Bed className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <div className="font-semibold">{t.detail.livingRoom}</div>
                      <div className="text-gray-600">{localizeTerm(apartment.roomDetails.livingRoom, language)}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Alaprajz */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>{t.detail.floorPlan}</CardTitle>
              </CardHeader>
              <CardContent>
                <Image
                  src="/alaprajz-a.jpg"
                  alt="A Apartman alaprajz - 60 m²"
                  width={1600}
                  height={1131}
                  className="w-full h-auto rounded-lg border"
                />
                <div className="grid grid-cols-2 gap-2 mt-4 text-sm text-gray-600">
                  <div>• Konyha-nappali: 32 m²</div>
                  <div>• Szoba: 9,5 m²</div>
                  <div>• Szoba: 7,75 m²</div>
                  <div>• Mosó-gardróbszoba: 5,8 m²</div>
                  <div>• Fürdő: 5,1 m²</div>
                  <div className="font-semibold text-gray-800">Összesen: kb. 60 m²</div>
                </div>
              </CardContent>
            </Card>

            {/* Booking CTA */}
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-2">{t.detail.readyTitle}</h3>
                  <p className="text-gray-600 mb-4">{t.detail.readyText}</p>
                  <Button size="lg" asChild className="w-full">
                    <Link href="/foglalas">{t.detail.startBooking}</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="w-full mt-2 bg-transparent">
                    <a href={apartment.bookingUrl} target="_blank" rel="noopener noreferrer">
                      {t.detail.bookOnBooking}
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

    </div>
  )
}
