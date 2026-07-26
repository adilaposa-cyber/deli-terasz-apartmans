"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ArrowLeft,
  Home,
  CalendarIcon,
  Users,
  Bed,
  CheckCircle,
  CreditCard,
  Phone,
  Mail,
  MapPin,
  Clock,
  AlertCircle,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useLanguage } from "@/lib/language-context"
import { LanguageSelector } from "@/components/language-selector"
import { apartmentData } from "@/lib/apartman-data"
import { APARTMENT_SHORT_DESC } from "@/lib/apartment-i18n"
import { format, addDays, differenceInDays, parseISO } from "date-fns"
import { hu, enGB, de, nl } from "date-fns/locale"

// A naptár és a dátumformázás a kiválasztott nyelvet követi
const DATE_LOCALES = { hu, en: enGB, de, nl } as const
import { useSearchParams } from "next/navigation"

interface BookingData {
  apartment: string
  checkIn: Date | null
  checkOut: Date | null
  guests: number
  firstName: string
  lastName: string
  email: string
  phone: string
  message: string
  paymentMethod: string
  website: string
}

interface BlockedDate {
  start: string
  end: string
  summary: string
  source: string
}

export default function FoglalasPage() {
  const { language, t } = useLanguage()
  const dateLocale = DATE_LOCALES[language as keyof typeof DATE_LOCALES] ?? hu
  const searchParams = useSearchParams()
  const preselectedApartment = searchParams?.get("apartman") || ""

  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bookingComplete, setBookingComplete] = useState(false)
  const [blockedDates, setBlockedDates] = useState<{ [key: string]: BlockedDate[] }>({})
  const [loadingAvailability, setLoadingAvailability] = useState(false)
  const [availabilityError, setAvailabilityError] = useState("")
  const [bookingId, setBookingId] = useState("")
  const [showPayment, setShowPayment] = useState(false)
  const [paymentError, setPaymentError] = useState("")
  const [stripeConfigured, setStripeConfigured] = useState(false)
  const [simplePayAvailable, setSimplePayAvailable] = useState(false)
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [checkOutOpen, setCheckOutOpen] = useState(false)

  const [bookingData, setBookingData] = useState<BookingData>({
    apartment: preselectedApartment,
    checkIn: null,
    checkOut: null,
    guests: 2,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
    paymentMethod: "card",
    website: "", // 🍯 bot-csapda: valódi felhasználó sosem tölti ki
  })

  // ✅ Stripe konfiguráció ellenőrzése
  useEffect(() => {
    const checkStripeConfig = () => {
      const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
      console.log("🔍 Checking Stripe config:", {
        hasPublishableKey: !!publishableKey,
        keyPrefix: publishableKey?.substring(0, 7) || "missing",
      })
      setStripeConfigured(!!publishableKey)
    }

    checkStripeConfig()

    // SimplePay elérhetőség lekérdezése
    fetch("/api/payment/simplepay")
      .then((res) => res.json())
      .then((data) => setSimplePayAvailable(!!data.configured))
      .catch(() => setSimplePayAvailable(false))
  }, [])

  // ✅ MINDEN apartman foglalt dátumainak betöltése
  useEffect(() => {
    loadAllBlockedDates()
  }, [])

  const loadAllBlockedDates = async () => {
    setLoadingAvailability(true)
    setAvailabilityError("")

    try {
      console.log("📅 Loading blocked dates for ALL apartments...")

      const response = await fetch(`/api/availability?action=all&_t=${Date.now()}`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      console.log("📅 Availability API response:", data)

      if (data.success && data.availability) {
        // JAVÍTOTT: Közvetlenül beállítjuk a blockedDates-et
        setBlockedDates(data.availability)
        console.log("📅 All apartment availability loaded:", {
          "a-apartman": Array.isArray(data.availability["a-apartman"]) ? data.availability["a-apartman"].length : 0,
          "b-apartman": Array.isArray(data.availability["b-apartman"]) ? data.availability["b-apartman"].length : 0,
          "c-apartman": Array.isArray(data.availability["c-apartman"]) ? data.availability["c-apartman"].length : 0,
        })
      } else {
        setAvailabilityError("Nem sikerült betölteni az elérhetőségi adatokat")
        console.error("❌ Availability API error:", data)
      }
    } catch (error) {
      console.error("❌ Availability fetch error:", error)
      setAvailabilityError("Hiba történt az elérhetőség ellenőrzése során")
    } finally {
      setLoadingAvailability(false)
    }
  }

  // ✅ Javított dátum blokkolás ellenőrzés - minden napot külön ellenőriz
  const isDateBlocked = (date: Date, apartmentId: string): boolean => {
    const apartmentBlockedDates = blockedDates[apartmentId] || []
    if (!Array.isArray(apartmentBlockedDates)) {
      console.warn(`⚠️ Blocked dates for ${apartmentId} is not an array:`, apartmentBlockedDates)
      return false
    }

    return apartmentBlockedDates.some((blocked) => {
      try {
        const startDate = parseISO(blocked.start)
        const endDate = parseISO(blocked.end)

        // A dátum a foglalt időszakban van-e (start <= date < end)
        return date >= startDate && date < endDate
      } catch (error) {
        console.error("Date parsing error:", error, blocked)
        return false
      }
    })
  }

  // ✅ Javított dátum tartomány ellenőrzés
  const isDateRangeBlocked = (checkIn: Date, checkOut: Date, apartmentId: string): boolean => {
    const apartmentBlockedDates = blockedDates[apartmentId] || []
    if (!Array.isArray(apartmentBlockedDates)) {
      return false
    }

    return apartmentBlockedDates.some((blocked) => {
      try {
        const blockedStart = parseISO(blocked.start)
        const blockedEnd = parseISO(blocked.end)

        // Ellenőrzi az átfedést
        return (
          (checkIn >= blockedStart && checkIn < blockedEnd) ||
          (checkOut > blockedStart && checkOut <= blockedEnd) ||
          (checkIn <= blockedStart && checkOut >= blockedEnd)
        )
      } catch (error) {
        console.error("Date range parsing error:", error, blocked)
        return false
      }
    })
  }

  // ✅ Foglalt dátumok listájának generálása a naptárhoz
  const getBlockedDatesForCalendar = (apartmentId: string): Date[] => {
    const apartmentBlockedDates = blockedDates[apartmentId] || []
    if (!Array.isArray(apartmentBlockedDates)) {
      console.warn(`⚠️ Cannot generate calendar dates for ${apartmentId}, not an array:`, apartmentBlockedDates)
      return []
    }

    const blockedDatesList: Date[] = []

    apartmentBlockedDates.forEach((blocked) => {
      try {
        const startDate = parseISO(blocked.start)
        const endDate = parseISO(blocked.end)

        // A foglalt időszak minden napját hozzáadjuk
        let currentDate = new Date(startDate)
        while (currentDate < endDate) {
          blockedDatesList.push(new Date(currentDate))
          currentDate = addDays(currentDate, 1)
        }
      } catch (error) {
        console.error("Error generating blocked dates list:", error, blocked)
      }
    })

    console.log(`📅 Generated blocked dates for ${apartmentId}:`, blockedDatesList.length, blockedDatesList.slice(0, 5))
    return blockedDatesList
  }

  // A kiválasztott tartózkodás napjai — a naptárban kiemelve látszanak,
  // így távozás választásakor is látja, mit foglalt eddig
  const getStayRange = (): Date[] => {
    if (!bookingData.checkIn || !bookingData.checkOut) return []
    const days: Date[] = []
    let d = addDays(bookingData.checkIn, 1)
    while (d < bookingData.checkOut) {
      days.push(new Date(d))
      d = addDays(d, 1)
    }
    return days
  }

  const selectedApartment = apartmentData.find((apt) => apt.id === bookingData.apartment)
  const nights =
    bookingData.checkIn && bookingData.checkOut ? differenceInDays(bookingData.checkOut, bookingData.checkIn) : 0
  const totalPrice = nights * (selectedApartment?.pricePerNight || 0)

  // ✅ Stripe minimum összeg ellenőrzése - JAVÍTVA 175 Ft-ra
  const STRIPE_MINIMUM_HUF = 175
  const isAmountTooSmall = totalPrice > 0 && totalPrice < STRIPE_MINIMUM_HUF

  const handleDateSelect = (date: Date | undefined, type: "checkIn" | "checkOut") => {
    if (!date || !bookingData.apartment) return

    // Ellenőrzi, hogy a dátum foglalt-e az adott apartmanban
    if (isDateBlocked(date, bookingData.apartment)) {
      alert("Ez a dátum már foglalt ebben az apartmanban. Kérjük válasszon másik dátumot!")
      return
    }

    if (type === "checkIn") {
      const newCheckOut = bookingData.checkOut && bookingData.checkOut <= date ? addDays(date, 1) : bookingData.checkOut

      // Ellenőrzi az új dátum tartományt
      if (newCheckOut && isDateRangeBlocked(date, newCheckOut, bookingData.apartment)) {
        alert("A kiválasztott időszak ütközik egy meglévő foglalással. Kérjük válasszon másik dátumot!")
        return
      }

      setBookingData((prev) => ({
        ...prev,
        checkIn: date,
        checkOut: newCheckOut,
      }))
      // Naptár bezárása, majd a távozás-naptár automatikus megnyitása
      setCheckInOpen(false)
      if (!newCheckOut) setTimeout(() => setCheckOutOpen(true), 150)
    } else {
      // Ellenőrzi az új dátum tartományt
      if (bookingData.checkIn && isDateRangeBlocked(bookingData.checkIn, date, bookingData.apartment)) {
        alert("A kiválasztott időszak ütközik egy meglévő foglalással. Kérjük válasszon másik dátumot!")
        return
      }

      setBookingData((prev) => ({
        ...prev,
        checkOut: date,
      }))
      setCheckOutOpen(false)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setPaymentError("")

    // ✅ A kiválasztott fizetési mód elérhetőségének ellenőrzése
    const methodAvailable = bookingData.paymentMethod === "simplepay" ? simplePayAvailable : stripeConfigured
    if (!methodAvailable) {
      setPaymentError(
        "A kiválasztott fizetési mód jelenleg nem elérhető. Kérjük próbálja később vagy vegye fel velünk a kapcsolatot!",
      )
      setIsSubmitting(false)
      return
    }

    // Végső ellenőrzés a foglalás előtt
    if (
      bookingData.checkIn &&
      bookingData.checkOut &&
      isDateRangeBlocked(bookingData.checkIn, bookingData.checkOut, bookingData.apartment)
    ) {
      alert("A kiválasztott időszak már nem elérhető. Kérjük frissítse az oldalt és válasszon másik dátumot!")
      setIsSubmitting(false)
      return
    }

    try {
      // 1. Foglalás létrehozása (PENDING státusszal)
      console.log("📝 Creating booking...")
      const bookingResponse = await fetch("/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: bookingData.firstName,
          lastName: bookingData.lastName,
          email: bookingData.email,
          phone: bookingData.phone,
          checkIn: bookingData.checkIn?.toISOString().split("T")[0],
          checkOut: bookingData.checkOut?.toISOString().split("T")[0],
          apartment: bookingData.apartment,
          guests: bookingData.guests,
          message: bookingData.message,
          website: bookingData.website, // 🍯 bot-csapda (üresen kell maradnia)
        }),
      })

      const bookingResult = await bookingResponse.json()
      console.log("📝 Booking response:", bookingResult)

      if (!bookingResult.success) {
        throw new Error(bookingResult.message || "Foglalás sikertelen")
      }

      setBookingId(bookingResult.bookingId)

      // 2. Fizetés indítása a választott módon
      if (bookingData.paymentMethod === "simplepay") {
        setShowPayment(true)
        await handleSimplePayPayment(bookingResult.bookingId)
      } else {
        setShowPayment(true)
        await handleStripePayment(bookingResult.bookingId)
      }
    } catch (error: any) {
      console.error("❌ Booking error:", error)
      setPaymentError(error.message || "Hiba történt a foglalás során")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSimplePayPayment = async (bookingId: string) => {
    try {
      console.log("💳 Starting SimplePay payment for:", bookingId)

      const paymentResponse = await fetch("/api/payment/simplepay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bookingId }),
      })

      const paymentResult = await paymentResponse.json()
      console.log("💳 SimplePay response:", paymentResult)

      if (!paymentResult.success) {
        throw new Error(paymentResult.message || "SimplePay fizetés sikertelen")
      }

      if (paymentResult.url) {
        console.log("💳 Redirecting to SimplePay:", paymentResult.url)
        window.location.href = paymentResult.url
      } else {
        throw new Error("SimplePay fizetési felület nem elérhető")
      }
    } catch (error: any) {
      console.error("❌ SimplePay payment error:", error)
      setPaymentError(error.message || "Fizetési hiba történt")
      setShowPayment(false)
    }
  }

  const handleStripePayment = async (bookingId: string) => {
    try {
      console.log("💳 Starting LIVE Stripe payment for:", bookingId)

      // Ellenőrizzük a Stripe konfigurációt
      const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
      if (!publishableKey) {
        throw new Error("Fizetési rendszer nincs konfigurálva. Kérjük vegye fel velünk a kapcsolatot!")
      }

      console.log("💳 Creating checkout session...")
      const paymentResponse = await fetch("/api/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId,
        }),
      })

      const paymentResult = await paymentResponse.json()
      console.log("💳 Payment response:", paymentResult)

      if (!paymentResult.success) {
        throw new Error(paymentResult.message || "Fizetés sikertelen")
      }

      if (paymentResult.url) {
        console.log("💳 Redirecting to Stripe Checkout URL:", paymentResult.url)
        window.location.href = paymentResult.url
      } else {
        throw new Error("Fizetési felület nem elérhető")
      }
    } catch (error: any) {
      console.error("❌ Stripe payment error:", error)
      setPaymentError(error.message || "Fizetési hiba történt")
      setShowPayment(false)
    }
  }

  const selectedMethodAvailable =
    bookingData.paymentMethod === "simplepay" ? simplePayAvailable : stripeConfigured
  const anyPaymentAvailable = stripeConfigured || simplePayAvailable

  const canProceedToStep2 =
    bookingData.apartment && bookingData.checkIn && bookingData.checkOut && bookingData.guests > 0
  const canProceedToStep3 =
    canProceedToStep2 && bookingData.firstName && bookingData.lastName && bookingData.email && bookingData.phone

  if (bookingComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-800">Foglalás sikeres!</CardTitle>
            <CardDescription>Köszönjük a foglalását! Hamarosan felvesszük Önnel a kapcsolatot.</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="font-semibold">{selectedApartment?.name}</p>
              <p className="text-sm text-gray-600">
                {bookingData.checkIn && format(bookingData.checkIn, "yyyy. MM. dd.", { locale: dateLocale })} -{" "}
                {bookingData.checkOut && format(bookingData.checkOut, "yyyy. MM. dd.", { locale: dateLocale })}
              </p>
              <p className="text-sm text-gray-600">
                {nights} éjszaka • {bookingData.guests} {t("common.guestsUnit")}
              </p>
              <p className="text-lg font-bold text-green-600">{totalPrice.toLocaleString()} Ft</p>
              {bookingId && <p className="text-xs text-gray-500 mt-2">Foglalás azonosító: {bookingId}</p>}
            </div>
            <div className="space-y-2">
              <Link href="/">
                <Button className="w-full">Vissza a főoldalra</Button>
              </Link>
              <Link href="/apartmanok">
                <Button variant="outline" className="w-full bg-transparent">
                  További apartmanok
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link href="/apartmanok">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t("common.back")}
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <Home className="h-8 w-8 text-blue-600" />
                <h1 className="text-2xl font-bold text-gray-900">Déli Terasz</h1>
              </div>
            </div>
            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-gray-700 hover:text-blue-600">
                {t("nav.home")}
              </Link>
              <Link href="/apartmanok" className="text-gray-700 hover:text-blue-600">
                {t("nav.apartments")}
              </Link>
              <Link href="/foglalas" className="text-gray-700 hover:text-blue-600 font-medium">
                {t("nav.booking")}
              </Link>
              <Link href="/galeria" className="text-gray-700 hover:text-blue-600">
                {t("nav.gallery")}
              </Link>
              <Link href="/ertekeles" className="text-gray-700 hover:text-blue-600">
                {t("nav.reviews")}
              </Link>
              <Link href="/kapcsolat" className="text-gray-700 hover:text-blue-600">
                {t("nav.contact")}
              </Link>
              <LanguageSelector />
            </nav>
            <div className="md:hidden">
              <LanguageSelector />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Payment Configuration Warning */}
          {!anyPaymentAvailable && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
                <div>
                  <div className="font-medium text-yellow-800">Fizetési rendszer konfigurálása szükséges</div>
                  <div className="text-sm text-yellow-700">
                    A Stripe environment változók nincsenek beállítva. Kérjük állítsa be a
                    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY változót.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-center space-x-4">
              {[1, 2, 3].map((stepNumber) => (
                <div key={stepNumber} className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                      step >= stepNumber ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {stepNumber}
                  </div>
                  {stepNumber < 3 && (
                    <div className={`w-16 h-1 mx-2 ${step > stepNumber ? "bg-blue-600" : "bg-gray-200"}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-center mt-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  {step === 1 && t("booking.step1Label")}
                  {step === 2 && t("booking.step2Label")}
                  {step === 3 && t("booking.step3Label")}
                </p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Form */}
            <div className="lg:col-span-2">
              {/* Step 1: Apartment and Date Selection */}
              {step === 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t("booking.step1Title")}</CardTitle>
                    <CardDescription>{t("booking.step1Sub")}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Apartment Selection */}
                    <div>
                      <Label className="text-base font-medium mb-3 block">{t("booking.chooseApartmentLabel")}</Label>
                      <div className="grid gap-4">
                        {apartmentData.map((apartment) => {
                          const apartmentBlockedDates = blockedDates[apartment.id]
                          const apartmentBlockedCount = Array.isArray(apartmentBlockedDates)
                            ? apartmentBlockedDates.length
                            : 0
                          return (
                            <div
                              key={apartment.id}
                              className={`border rounded-lg p-4 cursor-pointer transition-all ${
                                bookingData.apartment === apartment.id
                                  ? "border-blue-500 bg-blue-50"
                                  : "border-gray-200 hover:border-gray-300"
                              }`}
                              onClick={() => setBookingData((prev) => ({ ...prev, apartment: apartment.id }))}
                            >
                              <div className="flex items-start space-x-4">
                                <Image
                                  src={apartment.images[0] || "/placeholder.svg"}
                                  alt={apartment.name}
                                  width={80}
                                  height={60}
                                  className="rounded-md object-cover"
                                />
                                <div className="flex-1">
                                  <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-semibold">{apartment.name}</h3>
                                    <div className="flex items-center space-x-2">
                                      <Badge className="bg-green-600 text-white">
                                        {apartment.pricePerNight.toLocaleString()} Ft/éj
                                      </Badge>
                                      {apartmentBlockedCount > 0 && (
                                        <Badge variant="outline" className="text-xs">
                                          {apartmentBlockedCount} {t("booking.bookedPeriods")}
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                  <p className="text-sm text-gray-600 mb-2">
                                    {APARTMENT_SHORT_DESC[apartment.id]?.[language] || apartment.description}
                                  </p>
                                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                                    <div className="flex items-center">
                                      <Users className="h-4 w-4 mr-1" />
                                      {apartment.maxGuests} {t("common.guestsUnit")}
                                    </div>
                                    <div className="flex items-center">
                                      <Bed className="h-4 w-4 mr-1" />
                                      {apartment.bedrooms} {t("detail.roomsUnit")}
                                    </div>
                                    <div className="flex items-center">
                                      <MapPin className="h-4 w-4 mr-1" />
                                      {apartment.area} m²
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Availability Status */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center space-x-2">
                        {loadingAvailability ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                            <span className="text-sm text-blue-700">{t("booking.availChecking")}</span>
                          </>
                        ) : availabilityError ? (
                          <>
                            <AlertCircle className="h-4 w-4 text-red-600" />
                            <span className="text-sm text-red-700">{availabilityError}</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-sm text-green-700">
                              {t("booking.availLoaded")} • A:{" "}
                              {Array.isArray(blockedDates["a-apartman"]) ? blockedDates["a-apartman"].length : 0}, B:{" "}
                              {Array.isArray(blockedDates["b-apartman"]) ? blockedDates["b-apartman"].length : 0}, C:{" "}
                              {Array.isArray(blockedDates["c-apartman"]) ? blockedDates["c-apartman"].length : 0}{" "}
                              {t("booking.bookedPeriods")}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Date Selection */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-base font-medium mb-3 block">{t("booking.arrival")}</Label>
                        <Popover open={checkInOpen} onOpenChange={setCheckInOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal bg-transparent"
                              disabled={!bookingData.apartment}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {bookingData.checkIn ? (
                                format(bookingData.checkIn, "yyyy. MM. dd.", { locale: dateLocale })
                              ) : (
                                <span>{t("booking.chooseDate")}</span>
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            {/* Melyik apartmanhoz választ dátumot */}
                            {selectedApartment && (
                              <div className="px-3 py-2 border-b bg-blue-50">
                                <div className="text-sm font-semibold text-gray-900">{selectedApartment.name}</div>
                                <div className="text-xs text-gray-700">
                                  {selectedApartment.pricePerNight.toLocaleString()} Ft{t("common.perNight")}
                                </div>
                              </div>
                            )}
                            <Calendar
                              mode="single"
                              locale={dateLocale}
                              selected={bookingData.checkIn || undefined}
                              onSelect={(date) => handleDateSelect(date, "checkIn")}
                              disabled={(date) => {
                                // Múltbeli dátumok letiltása
                                const today = new Date()
                                today.setHours(0, 0, 0, 0)
                                if (date < today) return true

                                // Foglalt dátumok letiltása
                                if (bookingData.apartment) {
                                  return isDateBlocked(date, bookingData.apartment)
                                }
                                return false
                              }}
                              modifiers={{
                                blocked: bookingData.apartment ? getBlockedDatesForCalendar(bookingData.apartment) : [],
                              }}
                              modifiersStyles={{
                                blocked: {
                                  backgroundColor: "#fee2e2",
                                  color: "#dc2626",
                                  textDecoration: "line-through",
                                  fontWeight: "bold",
                                },
                              }}
                              initialFocus
                            />
                            <div className="p-3 border-t text-xs text-gray-600">
                              <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-red-200 rounded"></div>
                                <span>{t("booking.blockedLegend")}</span>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div>
                        <Label className="text-base font-medium mb-3 block">{t("booking.departure")}</Label>
                        <Popover open={checkOutOpen} onOpenChange={setCheckOutOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal bg-transparent"
                              disabled={!bookingData.apartment || !bookingData.checkIn}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {bookingData.checkOut ? (
                                format(bookingData.checkOut, "yyyy. MM. dd.", { locale: dateLocale })
                              ) : (
                                <span>{t("booking.chooseDate")}</span>
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            {/* Kontextus: mit választott eddig — a naptár nyitva is látszik */}
                            {selectedApartment && bookingData.checkIn && (
                              <div className="px-3 py-2 border-b bg-blue-50">
                                <div className="text-sm font-semibold text-gray-900">{selectedApartment.name}</div>
                                <div className="text-xs text-gray-700">
                                  {t("booking.arrival")}:{" "}
                                  <span className="font-medium">
                                    {format(bookingData.checkIn, "yyyy. MM. dd.", { locale: dateLocale })}
                                  </span>
                                </div>
                              </div>
                            )}
                            <Calendar
                              mode="single"
                              locale={dateLocale}
                              // Az érkezés hónapjánál nyílik, nem a mai hónapnál
                              defaultMonth={bookingData.checkIn || undefined}
                              selected={bookingData.checkOut || undefined}
                              onSelect={(date) => handleDateSelect(date, "checkOut")}
                              disabled={(date) => {
                                // Érkezés előtti dátumok letiltása
                                if (!bookingData.checkIn || date <= bookingData.checkIn) return true

                                // Foglalt dátumok letiltása
                                if (bookingData.apartment) {
                                  return isDateBlocked(date, bookingData.apartment)
                                }
                                return false
                              }}
                              modifiers={{
                                blocked: bookingData.apartment ? getBlockedDatesForCalendar(bookingData.apartment) : [],
                                arrival: bookingData.checkIn ? [bookingData.checkIn] : [],
                                stay: getStayRange(),
                              }}
                              modifiersStyles={{
                                blocked: {
                                  backgroundColor: "#fee2e2",
                                  color: "#dc2626",
                                  textDecoration: "line-through",
                                  fontWeight: "bold",
                                },
                                // A kiválasztott érkezés napja — mindig látható
                                arrival: {
                                  backgroundColor: "#2563eb",
                                  color: "#ffffff",
                                  fontWeight: "bold",
                                },
                                // A köztes éjszakák
                                stay: {
                                  backgroundColor: "#dbeafe",
                                  color: "#1e40af",
                                },
                              }}
                              initialFocus
                            />
                            <div className="p-3 border-t text-xs text-gray-600 space-y-1.5">
                              <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 rounded bg-blue-600"></div>
                                <span>{t("booking.arrival")}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 rounded bg-blue-100 border border-blue-300"></div>
                                <span>{t("booking.nightsCount").replace(":", "")}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-red-200 rounded"></div>
                                <span>{t("booking.blockedLegend")}</span>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    {/* Guests */}
                    <div>
                      <Label className="text-base font-medium mb-3 block">{t("booking.guestsCount")}</Label>
                      <Select
                        value={bookingData.guests.toString()}
                        onValueChange={(value) =>
                          setBookingData((prev) => ({ ...prev, guests: Number.parseInt(value) }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: selectedApartment?.maxGuests || 6 }, (_, i) => i + 1).map((num) => (
                            <SelectItem key={num} value={num.toString()}>
                              {num} {t("common.guestsUnit")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button onClick={() => setStep(2)} disabled={!canProceedToStep2} className="w-full" size="lg">
                      {t("booking.next1")}
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Step 2: Personal Information */}
              {step === 2 && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t("booking.step2Title")}</CardTitle>
                    <CardDescription>{t("booking.step2Sub")}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">{t("booking.firstName")}</Label>
                        <Input
                          id="firstName"
                          value={bookingData.firstName}
                          onChange={(e) => setBookingData((prev) => ({ ...prev, firstName: e.target.value }))}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">{t("booking.lastName")}</Label>
                        <Input
                          id="lastName"
                          value={bookingData.lastName}
                          onChange={(e) => setBookingData((prev) => ({ ...prev, lastName: e.target.value }))}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="email">{t("booking.email")}</Label>
                      <Input
                        id="email"
                        type="email"
                        value={bookingData.email}
                        onChange={(e) => setBookingData((prev) => ({ ...prev, email: e.target.value }))}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone">{t("booking.phone")}</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={bookingData.phone}
                        onChange={(e) => setBookingData((prev) => ({ ...prev, phone: e.target.value }))}
                        required
                      />
                    </div>

                    {/* 🍯 Bot-csapda: rejtett mező — valódi látogató sosem tölti ki,
                        az automata kitöltő robotok viszont igen. A szerver elutasítja. */}
                    <input
                      type="text"
                      name="website"
                      value={bookingData.website}
                      onChange={(e) => setBookingData((prev) => ({ ...prev, website: e.target.value }))}
                      className="hidden"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                    />

                    <div>
                      <Label htmlFor="message">{t("booking.message")}</Label>
                      <Textarea
                        id="message"
                        value={bookingData.message}
                        onChange={(e) => setBookingData((prev) => ({ ...prev, message: e.target.value }))}
                        placeholder={t("booking.messagePlaceholder")}
                        rows={3}
                      />
                    </div>

                    <div className="flex space-x-4">
                      <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                        {t("common.back")}
                      </Button>
                      <Button onClick={() => setStep(3)} disabled={!canProceedToStep3} className="flex-1">
                        {t("booking.next2")}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 3: Payment and Confirmation */}
              {step === 3 && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t("booking.step3Title")}</CardTitle>
                    <CardDescription>{t("booking.step3Sub")}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Payment Configuration Check */}
                    {!anyPaymentAvailable && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="h-4 w-4 text-red-600" />
                          <div>
                            <div className="font-medium text-red-800">Fizetési rendszer nem elérhető</div>
                            <div className="text-sm text-red-700">
                              A Stripe konfigurációja hiányzik. Kérjük vegye fel velünk a kapcsolatot a foglalás
                              véglegesítéséhez.
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Payment Method Selection */}
                    <div>
                      <Label className="text-base font-medium mb-3 block">{t("booking.paymentMethod")}</Label>
                      <div className="space-y-3">
                        <button
                          type="button"
                          onClick={() => setBookingData((prev) => ({ ...prev, paymentMethod: "card" }))}
                          disabled={!stripeConfigured}
                          className={`w-full text-left border rounded-lg p-4 transition-all ${
                            bookingData.paymentMethod === "card"
                              ? "bg-blue-50 border-blue-500 ring-1 ring-blue-500"
                              : stripeConfigured
                                ? "bg-white border-gray-200 hover:border-gray-300"
                                : "bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed"
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <CreditCard
                              className={`h-5 w-5 ${stripeConfigured ? "text-blue-600" : "text-gray-400"}`}
                            />
                            <div>
                              <div className="font-medium">{t("booking.cardOption")}</div>
                              <div className="text-sm text-gray-600">
                                {stripeConfigured
                                  ? t("booking.cardDesc")
                                  : t("booking.notAvailable")}
                              </div>
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setBookingData((prev) => ({ ...prev, paymentMethod: "simplepay" }))}
                          disabled={!simplePayAvailable}
                          className={`w-full text-left border rounded-lg p-4 transition-all ${
                            bookingData.paymentMethod === "simplepay"
                              ? "bg-green-50 border-green-500 ring-1 ring-green-500"
                              : simplePayAvailable
                                ? "bg-white border-gray-200 hover:border-gray-300"
                                : "bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed"
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <CreditCard
                              className={`h-5 w-5 ${simplePayAvailable ? "text-green-600" : "text-gray-400"}`}
                            />
                            <div>
                              <div className="font-medium">SimplePay (OTP)</div>
                              <div className="text-sm text-gray-600">
                                {simplePayAvailable
                                  ? t("booking.simpleDesc")
                                  : t("booking.notAvailable")}
                              </div>
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Payment Error */}
                    {paymentError && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="h-4 w-4 text-red-600" />
                          <span className="text-sm text-red-700">{paymentError}</span>
                        </div>
                      </div>
                    )}

                    {/* Payment Processing */}
                    {showPayment && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center space-x-2">
                          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                          <span className="text-sm text-blue-700">{t("booking.redirecting")}</span>
                        </div>
                      </div>
                    )}

                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-medium mb-2">{t("booking.summary")}</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>{t("booking.apartmentLabel")}</span>
                          <span className="font-medium">{selectedApartment?.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>{t("booking.period")}</span>
                          <span>
                            {bookingData.checkIn && format(bookingData.checkIn, "MM.dd.", { locale: dateLocale })} -{" "}
                            {bookingData.checkOut && format(bookingData.checkOut, "MM.dd.", { locale: dateLocale })}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>{t("booking.nightsCount")}</span>
                          <span>{nights}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>{t("booking.guestsLabel")}</span>
                          <span>{bookingData.guests} {t("common.guestsUnit")}</span>
                        </div>
                        <div className="border-t pt-2 flex justify-between font-semibold">
                          <span>{t("booking.payable")}</span>
                          <span className="text-green-600">
                            {totalPrice.toLocaleString()} Ft
                            {isAmountTooSmall && (
                              <span className="text-xs block text-yellow-600">(alacsony összeg)</span>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Security Info */}
                    {stripeConfigured && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-start space-x-2">
                          <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                          <div className="text-sm text-green-700">
                            <div className="font-medium mb-1">Biztonságos fizetés</div>
                            <ul className="space-y-1 text-xs">
                              <li>• SSL titkosítás és PCI DSS megfelelőség</li>
                              <li>• Kártyaadatok nem kerülnek tárolásra</li>
                              <li>• Azonnali visszaigazolás email-ben</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex space-x-4">
                      <Button variant="outline" onClick={() => setStep(2)} className="flex-1" disabled={isSubmitting}>
                        {t("common.back")}
                      </Button>
                      <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !selectedMethodAvailable}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            {t("booking.payingBtn")}
                          </>
                        ) : !selectedMethodAvailable ? (
                          <>
                            <AlertCircle className="h-4 w-4 mr-2" />
                            {t("booking.payNA")}
                          </>
                        ) : (
                          <>
                            <CreditCard className="h-4 w-4 mr-2" />
                            {t("booking.payBtn")} ({totalPrice.toLocaleString()} Ft)
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Jogi tájékoztatás — a fizetés a feltételek elfogadását jelenti */}
                    <p className="text-xs text-gray-500 text-center mt-3 leading-relaxed">
                      {t("booking.termsNotice")}{" "}
                      <Link href="/aszf" target="_blank" className="text-blue-600 hover:underline">
                        {t("booking.termsLink")}
                      </Link>{" "}
                      {t("common.and")}{" "}
                      <Link href="/adatvedelmi-tajekoztato" target="_blank" className="text-blue-600 hover:underline">
                        {t("cookie.privacyLink")}
                      </Link>
                      .
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column - Summary */}
            <div className="space-y-6">
              {selectedApartment && (
                <Card className="sticky top-6">
                  <CardHeader>
                    <CardTitle className="text-lg">{selectedApartment.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Image
                      src={selectedApartment.images[0] || "/placeholder.svg"}
                      alt={selectedApartment.name}
                      width={300}
                      height={200}
                      className="w-full h-32 object-cover rounded-md"
                    />

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-gray-500" />
                        <span>Max. {selectedApartment.maxGuests} {t("common.guestsUnit")}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Bed className="h-4 w-4 text-gray-500" />
                        <span>{selectedApartment.bedrooms} {t("apartments.bedrooms")}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span>{selectedApartment.area} m²</span>
                      </div>
                    </div>

                    {/* Availability for selected apartment */}
                    {bookingData.apartment &&
                      blockedDates[bookingData.apartment] &&
                      Array.isArray(blockedDates[bookingData.apartment]) &&
                      blockedDates[bookingData.apartment].length > 0 && (
                        <div className="border-t pt-4">
                          <div className="text-sm">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium">Foglaltság:</span>
                              <Badge variant="outline" className="text-xs">
                                {blockedDates[bookingData.apartment].length} {t("booking.bookedPeriods")}
                              </Badge>
                            </div>
                            {blockedDates[bookingData.apartment].slice(0, 3).map((blocked, index) => (
                              <div key={index} className="text-xs text-gray-600 mb-1">
                                {format(parseISO(blocked.start), "MM.dd")} - {format(parseISO(blocked.end), "MM.dd")}
                                {blocked.source === "outlook" && " (Outlook)"}
                              </div>
                            ))}
                            {blockedDates[bookingData.apartment].length > 3 && (
                              <div className="text-xs text-gray-500">
                                +{blockedDates[bookingData.apartment].length - 3} további...
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                    {bookingData.checkIn && bookingData.checkOut && (
                      <div className="border-t pt-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>{t("booking.pricePerNight")}</span>
                            <span>{selectedApartment.pricePerNight.toLocaleString()} Ft</span>
                          </div>
                          <div className="flex justify-between">
                            <span>{t("booking.nightsCount")}</span>
                            <span>{nights}</span>
                          </div>
                          <div className="border-t pt-2 flex justify-between font-semibold">
                            <span>{t("booking.totalLabel")}</span>
                            <span className="text-green-600">
                              {totalPrice.toLocaleString()} Ft
                              {isAmountTooSmall && (
                                <span className="text-xs block text-yellow-600">(alacsony összeg)</span>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="text-xs text-gray-500 space-y-1">
                      <p>✓ Éles bankkártyás fizetés</p>
                      <p>✓ Azonnali visszaigazolás</p>
                      <p>✓ Biztonságos SSL titkosítás</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t("booking.needHelp")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start bg-transparent" size="sm">
                    <Phone className="h-4 w-4 mr-2" />
                    <a href="tel:+36301499009">+36 30 149 9009</a>
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent" size="sm">
                    <Mail className="h-4 w-4 mr-2" />
                    <a href="mailto:deliterasza@outlook.hu">deliterasza@outlook.hu</a>
                  </Button>
                  <div className="text-xs text-gray-500 flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    {t("booking.openHours")}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
