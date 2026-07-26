"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, MapPin, Wifi, Car, Key, ChefHat, Snowflake, Tv, Phone, Mail, MapIcon, Menu, X } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { LanguageSelector } from "@/components/language-selector"
import { useLanguage } from "@/lib/language-context"
import { ScrollReveal } from "@/components/scroll-reveal"

const heroImages = ["/c-8.jpg", "/a-3.jpg", "/b-6.jpg", "/b-1.jpg"]

export default function HomePage() {
  const { t } = useLanguage()
  const [heroIndex, setHeroIndex] = useState(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Váltakozó hero-háttér: 6 másodpercenként finom áttűnés a következő fotóra
  useEffect(() => {
    const id = setInterval(() => setHeroIndex((i) => (i + 1) % heroImages.length), 6000)
    return () => clearInterval(id)
  }, [])

  const apartments = [
    {
      id: "a",
      name: t("apartments.apartmentA"),
      guests: 6,
      bedrooms: 2,
      rating: 9.3,
      reviews: 234,
      image: "/a-3.jpg",
      bookingUrl: "https://www.booking.com/hotel/hu/zuiderterras-apartement-a.hu.html",
      features: ["WiFi", "Parkolás", "Klíma", "Akadálymentes"],
      price: "28.000",
    },
    {
      id: "b",
      name: t("apartments.apartmentB"),
      guests: 5,
      bedrooms: 2,
      rating: 9.5,
      reviews: 229,
      image: "/b-1.jpg",
      bookingUrl: "https://www.booking.com/hotel/hu/deli-terasz.hu.html",
      features: ["WiFi", "Parkolás", "Klíma", "Akadálymentes"],
      price: "27.000",
    },
    {
      id: "c",
      name: t("apartments.apartmentC"),
      guests: 5,
      bedrooms: 2,
      rating: 9.1,
      reviews: 149,
      image: "/c-8.jpg",
      bookingUrl: "https://www.booking.com/hotel/hu/deli-terasz-c-apartman-free-parking-self-check-in-anytime.hu.html",
      features: ["WiFi", "Parkolás", "Klíma", "Terasz"],
      price: "26.000",
    },
  ]

  const services = [
    {
      icon: Car,
      title: t("services.parking"),
      description: t("services.parkingDesc"),
    },
    {
      icon: Wifi,
      title: t("services.wifi"),
      description: t("services.wifiDesc"),
    },
    {
      icon: Key,
      title: t("services.checkin"),
      description: t("services.checkinDesc"),
    },
    {
      icon: ChefHat,
      title: t("services.kitchen"),
      description: t("services.kitchenDesc"),
    },
    {
      icon: Snowflake,
      title: t("services.ac"),
      description: t("services.acDesc"),
    },
    {
      icon: Tv,
      title: t("services.netflix"),
      description: t("services.netflixDesc"),
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">DT</span>
              </div>
              <span className="font-bold text-xl text-gray-900">Déli Terasz Apartmanok</span>
            </div>

            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-gray-700 hover:text-blue-600 transition-colors">
                {t("nav.home")}
              </Link>
              <Link href="/apartmanok" className="text-gray-700 hover:text-blue-600 transition-colors">
                {t("nav.apartments")}
              </Link>
              <Link href="/szolgaltatasok" className="text-gray-700 hover:text-blue-600 transition-colors">
                {t("nav.services")}
              </Link>
              <Link href="/galeria" className="text-gray-700 hover:text-blue-600 transition-colors">
                {t("nav.gallery")}
              </Link>
              <Link href="/ertekeles" className="text-gray-700 hover:text-blue-600 transition-colors">
                {t("nav.reviews")}
              </Link>
              <Link href="/kapcsolat" className="text-gray-700 hover:text-blue-600 transition-colors">
                {t("nav.contact")}
              </Link>
            </nav>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <LanguageSelector />
              {/* Hamburger menü — csak mobilon */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden p-2 -mr-1 text-gray-700 hover:text-blue-600 transition-colors"
                aria-label={mobileMenuOpen ? "Menü bezárása" : "Menü megnyitása"}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
              <Button asChild className="bg-blue-600 hover:bg-blue-700">
                <Link href="/foglalas">{t("nav.booking")}</Link>
              </Button>
            </div>
          </div>

          {/* Lenyíló mobil menü */}
          {mobileMenuOpen && (
            <nav className="md:hidden mt-4 pb-2 border-t pt-3 animate-fade-in-up">
              <div className="flex flex-col space-y-1">
                {[
                  { href: "/", label: t("nav.home") },
                  { href: "/apartmanok", label: t("nav.apartments") },
                  { href: "/szolgaltatasok", label: t("nav.services") },
                  { href: "/galeria", label: t("nav.gallery") },
                  { href: "/ertekeles", label: t("nav.reviews") },
                  { href: "/kapcsolat", label: t("nav.contact") },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-2 py-2.5 rounded-md text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-28 md:py-36 overflow-hidden">
        {heroImages.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt="Déli Terasz Apartmanok"
            fill
            priority={i === 0}
            className={`object-cover transition-opacity duration-[2000ms] ease-in-out ${
              i === heroIndex ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900/70 via-gray-900/55 to-gray-900/70" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 animate-fade-in-up drop-shadow-lg">
              {t("hero.title")}
            </h1>
            <p className="text-xl text-gray-100 mb-8 max-w-2xl mx-auto animate-fade-in-up animation-delay-100 drop-shadow">
              {t("hero.description")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up animation-delay-200">
              <Button size="lg" asChild className="bg-blue-600 hover:bg-blue-700 btn-hover">
                <Link href="/foglalas">{t("hero.bookNow")}</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="btn-hover bg-white/10 text-white border-white/60 hover:bg-white hover:text-gray-900 backdrop-blur-sm"
              >
                <Link href="/apartmanok">{t("hero.viewApartments")}</Link>
              </Button>
            </div>

            <div className="flex items-center justify-center mt-8 text-gray-200 animate-fade-in animation-delay-400">
              <MapPin className="w-5 h-5 mr-2" />
              <span>9012 Győr, Öreg Út 21/A</span>
            </div>
          </div>
        </div>
      </section>

      {/* Video Section */}
      <section className="py-20 bg-gray-900">
        <div className="container mx-auto px-4">
          <ScrollReveal>
            <div className="text-center mb-10">
              <h2 className="text-4xl font-bold text-white mb-4">{t("home.videoTitle")}</h2>
              <p className="text-xl text-gray-300">{t("home.videoSubtitle")}</p>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={150}>
            <div className="max-w-4xl mx-auto rounded-xl overflow-hidden shadow-2xl">
              <video
                controls
                loop
                playsInline
                preload="metadata"
                poster="/c-8.jpg"
                className="w-full h-auto"
              >
                <source src="/bemutato.mp4" type="video/mp4" />
                A böngészője nem támogatja a videó lejátszást.
              </video>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Apartments Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">{t("apartments.title")}</h2>
              <p className="text-xl text-gray-600">{t("apartments.subtitle")}</p>
            </div>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-8">
            {apartments.map((apartment, index) => (
              <ScrollReveal key={apartment.id} delay={index * 120}>
                <Card className="overflow-hidden hover-lift img-zoom h-full">
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={apartment.image || "/placeholder.svg"}
                      alt={apartment.name}
                      fill
                      className="object-cover"
                    />
                    <Badge className="absolute top-4 left-4 bg-blue-600">
                      {apartment.guests} {t("apartments.guests")}
                    </Badge>
                  </div>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-semibold">{apartment.name}</h3>
                    <a
                      href={apartment.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center hover:opacity-70 transition-opacity"
                      title="Értékelések megtekintése a Booking.com-on"
                    >
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mr-1" />
                      <span className="font-medium">{apartment.rating}</span>
                      <span className="text-gray-500 text-sm ml-1">({apartment.reviews})</span>
                    </a>
                  </div>

                  <p className="text-gray-600 mb-4">
                    {apartment.bedrooms} {t("apartments.bedrooms")} • {apartment.guests} {t("apartments.guests")}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {apartment.features.map((feature) => (
                      <Badge key={feature} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-blue-600">{apartment.price} Ft</span>
                      <span className="text-gray-500">{t("common.perNight")}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/apartmanok/${apartment.id}-apartman`}>{t("apartments.viewDetails")}</Link>
                      </Button>
                      <Button size="sm" asChild className="bg-blue-600 hover:bg-blue-700">
                        <Link href="/foglalas">{t("apartments.bookNow")}</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">{t("services.title")}</h2>
              <p className="text-xl text-gray-600">{t("services.subtitle")}</p>
            </div>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <ScrollReveal key={index} delay={(index % 3) * 120}>
                <Card className="text-center p-6 hover-lift h-full">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 icon-pop">
                    <service.icon className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{service.title}</h3>
                  <p className="text-gray-600">{service.description}</p>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <ScrollReveal>
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">{t("contact.title")}</h2>
                <p className="text-xl text-gray-600">{t("contact.subtitle")}</p>
              </div>
            </ScrollReveal>

            <div className="grid md:grid-cols-3 gap-8">
              <ScrollReveal delay={0}>
                <Card className="text-center p-6 hover-lift h-full">
                  <Phone className="w-8 h-8 text-blue-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{t("contact.phone")}</h3>
                  <p className="text-gray-600">+36 30 149 9009</p>
                </Card>
              </ScrollReveal>

              <ScrollReveal delay={120}>
                <Card className="text-center p-6 hover-lift h-full">
                  <Mail className="w-8 h-8 text-blue-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{t("contact.email")}</h3>
                  <p className="text-gray-600">deliterasza@outlook.hu</p>
                </Card>
              </ScrollReveal>

              <ScrollReveal delay={240}>
                <Card className="text-center p-6 hover-lift h-full">
                  <MapIcon className="w-8 h-8 text-blue-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{t("contact.address")}</h3>
                  <p className="text-gray-600">9012 Győr, Öreg Út 21/A</p>
                </Card>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">DT</span>
                </div>
                <span className="font-bold text-xl">Déli Terasz Apartmanok</span>
              </div>
              <p className="text-gray-400">{t("footer.description")}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">{t("footer.quickLinks")}</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/apartmanok" className="text-gray-400 hover:text-white transition-colors">
                    {t("nav.apartments")}
                  </Link>
                </li>
                <li>
                  <Link href="/szolgaltatasok" className="text-gray-400 hover:text-white transition-colors">
                    {t("nav.services")}
                  </Link>
                </li>
                <li>
                  <Link href="/galeria" className="text-gray-400 hover:text-white transition-colors">
                    {t("nav.gallery")}
                  </Link>
                </li>
                <li>
                  <Link href="/ertekeles" className="text-gray-400 hover:text-white transition-colors">
                    {t("nav.reviews")}
                  </Link>
                </li>
                <li>
                  <Link href="/gyik" className="text-gray-400 hover:text-white transition-colors">
                    {t("nav.faq")}
                  </Link>
                </li>
                <li>
                  <Link href="/aszf" className="text-gray-400 hover:text-white transition-colors">
                    ÁSZF
                  </Link>
                </li>
                <li>
                  <Link href="/impresszum" className="text-gray-400 hover:text-white transition-colors">
                    Impresszum
                  </Link>
                </li>
                <li>
                  <Link href="/adatvedelmi-tajekoztato" className="text-gray-400 hover:text-white transition-colors">
                    {t("cookie.privacyLink")}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">{t("footer.contactInfo")}</h3>
              <ul className="space-y-2 text-gray-400">
                <li>+36 30 149 9009</li>
                <li>deliterasza@outlook.hu</li>
                <li>9012 Győr, Öreg Út 21/A</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Déli Terasz Apartmanok. {t("footer.rights")}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
