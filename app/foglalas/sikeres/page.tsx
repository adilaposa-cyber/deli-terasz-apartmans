"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, Home, ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { useLanguage } from "@/lib/language-context"
import { hu } from "date-fns/locale"

interface BookingDetails {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  checkIn: string
  checkOut: string
  apartment: string
  guests: number
  message: string
  totalPrice: number
  status: string
  createdAt: string
}

export default function SikeresPage() {
  const { t } = useLanguage()
  const searchParams = useSearchParams()
  const sessionId = searchParams?.get("session_id")
  const bookingId = searchParams?.get("booking_id")
  const provider = searchParams?.get("provider") || "stripe"
  const simplePayR = searchParams?.get("r")
  const simplePayS = searchParams?.get("s")

  const [booking, setBooking] = useState<BookingDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const hasStripeParams = provider === "stripe" && sessionId && bookingId
    const hasSimplePayParams = provider === "simplepay" && simplePayR && simplePayS && bookingId

    if (hasStripeParams || hasSimplePayParams) {
      // Fizetés után a szerver ellenőrzi és megerősíti a foglalást
      loadBookingDetails()
    } else {
      setError("Hiányzó paraméterek")
      setLoading(false)
    }
  }, [sessionId, bookingId, provider, simplePayR, simplePayS])

  const loadBookingDetails = async () => {
    try {
      console.log("📋 Loading booking details for:", bookingId, "provider:", provider)

      const updateResponse = await fetch("/api/booking", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          provider === "simplepay"
            ? {
                bookingId: bookingId,
                status: "CONFIRMED",
                provider: "simplepay",
                r: simplePayR,
                s: simplePayS,
              }
            : {
                bookingId: bookingId,
                status: "CONFIRMED",
                paymentId: sessionId,
              },
        ),
      })

      const updateData = await updateResponse.json()

      if (updateData.success) {
        console.log("✅ Booking status updated to CONFIRMED")
      } else {
        // A szerver ellenőrzi a Stripe fizetést — ha nem érvényes, nem mutatunk sikert
        console.error("❌ Failed to update booking status:", updateData.message)
        setError(updateData.message || "A fizetés ellenőrzése sikertelen")
        setLoading(false)
        return
      }

      // Majd betöltjük a foglalás részleteit
      const response = await fetch(`/api/booking?bookingId=${bookingId}`)
      const data = await response.json()

      if (data.success && data.booking) {
        setBooking(data.booking)
        console.log("✅ Booking details loaded:", data.booking)
      } else {
        setError("Foglalás nem található")
      }
    } catch (error) {
      console.error("❌ Error loading booking:", error)
      setError("Hiba történt a foglalás betöltése során")
    } finally {
      setLoading(false)
    }
  }

  const getApartmentName = (apartmentId: string) => {
    const names: { [key: string]: string } = {
      "a-apartman": "A Apartman",
      "b-apartman": "B Apartman",
      "c-apartman": "C Apartman",
    }
    return names[apartmentId] || apartmentId
  }

  const calculateNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="flex flex-col items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
            <p className="text-gray-600">{t("success.loading")}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-red-800">{t("success.errorTitle")}</CardTitle>
            <CardDescription>{error || t("success.notFound")}</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link href="/apartmanok">
              <Button className="w-full">{t("success.backToApartments")}</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const nights = calculateNights(booking.checkIn, booking.checkOut)

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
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
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-lg">
            <CardHeader className="text-center bg-green-50">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-3xl text-green-800">{t("success.title")}</CardTitle>
              <CardDescription className="text-lg">
                {t("success.subtitle")}
              </CardDescription>
            </CardHeader>

            <CardContent className="p-8 space-y-6">
              {/* Booking Summary */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-4 text-gray-800">{t("success.detailsTitle")}</h3>
                <div className="grid gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t("success.bookingId")}</span>
                    <span className="font-mono font-medium">{booking.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t("success.apartment")}</span>
                    <span className="font-medium">{getApartmentName(booking.apartment)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t("success.guest")}</span>
                    <span className="font-medium">
                      {booking.firstName} {booking.lastName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t("success.emailLabel")}</span>
                    <span className="font-medium">{booking.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t("success.phoneLabel")}</span>
                    <span className="font-medium">{booking.phone}</span>
                  </div>
                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t("success.checkIn")}</span>
                      <span className="font-medium">
                        {format(new Date(booking.checkIn), "yyyy. MMMM dd. (EEEE)", { locale: hu })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t("success.checkOut")}</span>
                      <span className="font-medium">
                        {format(new Date(booking.checkOut), "yyyy. MMMM dd. (EEEE)", { locale: hu })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t("success.nights")}</span>
                      <span className="font-medium">{nights} {t("success.nightsUnit")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t("success.guests")}</span>
                      <span className="font-medium">{booking.guests} {t("success.guestsUnit")}</span>
                    </div>
                  </div>
                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between text-lg">
                      <span className="font-semibold text-gray-800">{t("success.paid")}</span>
                      <span className="font-bold text-green-600">{booking.totalPrice.toLocaleString()} Ft</span>
                    </div>
                  </div>
                  {booking.message && (
                    <div className="border-t pt-3 mt-3">
                      <div className="text-gray-600 text-sm">{t("success.messageLabel")}</div>
                      <div className="text-gray-800 italic">"{booking.message}"</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Next Steps */}
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3 text-blue-800">{t("success.nextTitle")}</h3>
                <ul className="space-y-2 text-sm text-blue-700">
                  <li className="flex items-start">
                    <span className="font-bold mr-2">1.</span>
                    <span>{t("success.step1")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold mr-2">2.</span>
                    <span>{t("success.step2")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-bold mr-2">3.</span>
                    <span>{t("success.step3")}</span>
                  </li>
                </ul>
              </div>

              {/* Contact Info */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3 text-gray-800">{t("success.contact")}</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>📧 Email: deliterasza@outlook.hu</p>
                  <p>📞 Telefon: +36 30 149 9009</p>
                  <p>{t("success.availability")}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <Link href="/">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700" size="lg">
                    {t("success.backHome")}
                  </Button>
                </Link>
                <Link href="/apartmanok">
                  <Button variant="outline" className="w-full bg-transparent" size="lg">
                    {t("success.moreApartments")}
                  </Button>
                </Link>
              </div>

              {/* Booking Date */}
              <div className="text-center text-xs text-gray-500 pt-4 border-t">
                Foglalás időpontja: {format(new Date(booking.createdAt), "yyyy. MM. dd. HH:mm", { locale: hu })}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
