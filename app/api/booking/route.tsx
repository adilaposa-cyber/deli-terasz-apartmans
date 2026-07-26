import { type NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"
import Stripe from "stripe"
import { format, differenceInDays, parseISO, isValid } from "date-fns"
import { hu } from "date-fns/locale"
import { apartmentData } from "@/lib/apartman-data"
import {
  type Booking,
  generateBookingId,
  saveBooking,
  getBookingById,
  confirmBooking,
  hasOverlappingBooking,
  BookingOverlapError,
} from "@/lib/booking-store"
import { verifySimplePayBack } from "@/lib/simplepay"
import { getExternalBlockedDates, overlapsAny } from "@/lib/external-calendar"
import { checkRateLimit, getClientKey } from "@/lib/rate-limit"
import {
  apartmentConfig,
  sendWebhook,
  sendEmails,
  sendOwnerNewBookingEmail,
  runConfirmationSideEffects,
} from "@/lib/booking-notifications"

// Force dynamic rendering
export const dynamic = "force-dynamic"

// Stripe fizetés szerveroldali ellenőrzése
async function verifyStripePayment(sessionId: string, bookingId: string): Promise<{ valid: boolean; reason?: string }> {
  if (!process.env.STRIPE_SECRET_KEY) {
    return { valid: false, reason: "Stripe nincs konfigurálva" }
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
    const session = await stripe.checkout.sessions.retrieve(sessionId)

    if (session.payment_status !== "paid") {
      return { valid: false, reason: `A fizetés nincs teljesítve (státusz: ${session.payment_status})` }
    }

    if (session.metadata?.bookingId !== bookingId) {
      return { valid: false, reason: "A fizetés nem ehhez a foglaláshoz tartozik" }
    }

    return { valid: true }
  } catch (error: any) {
    console.error("❌ BOOKING API - Stripe verification error:", error.message)
    return { valid: false, reason: "A fizetés ellenőrzése sikertelen" }
  }
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
// Egyszerű, de hatékony email-ellenőrzés
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/
// Telefonszám: számjegyek, szóköz, +, -, zárójel — legalább 6 számjegy
const PHONE_PATTERN = /^[+\d][\d\s\-()/]{5,25}$/

// Mezőhosszak felső korlátja (túl hosszú adat elutasítása)
const MAX_LENGTHS: Record<string, number> = {
  firstName: 60,
  lastName: 60,
  email: 120,
  phone: 30,
  message: 1000,
}

// POST - Új foglalás létrehozása
export async function POST(request: NextRequest) {
  try {
    // 🔒 Kérés-korlátozás: 12 foglalási kísérlet / 10 perc / IP.
    // Bőven elég a valódi vendégnek (elgépelés, meggondolás), de a tömeges
    // spam-foglalást megállítja.
    const rl = checkRateLimit(`booking:${getClientKey(request)}`, 12, 10 * 60 * 1000)
    if (!rl.allowed) {
      console.warn("⚠️ BOOKING API - Rate limit túllépve")
      return NextResponse.json(
        { success: false, message: "Túl sok foglalási kísérlet. Kérjük próbálja újra pár perc múlva!" },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
      )
    }

    const body = await request.json()
    console.log("📝 BOOKING API - POST request for:", body?.apartment)

    // 🍯 Bot-csapda: ha a rejtett mező ki van töltve, automata küldte
    if (body.website) {
      console.warn("🤖 BOOKING API - Honeypot kitöltve, kérés elutasítva")
      return NextResponse.json({ success: false, message: "Érvénytelen kérés" }, { status: 400 })
    }

    // Kötelező mezők
    const requiredFields = ["firstName", "lastName", "email", "phone", "checkIn", "checkOut", "apartment", "guests"]
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ success: false, message: `Hiányzó mező: ${field}` }, { status: 400 })
      }
    }

    // Mezőhosszak ellenőrzése
    for (const [field, max] of Object.entries(MAX_LENGTHS)) {
      if (body[field] && String(body[field]).length > max) {
        return NextResponse.json(
          { success: false, message: `A(z) "${field}" mező túl hosszú (max. ${max} karakter)` },
          { status: 400 },
        )
      }
    }

    // Email és telefonszám formátuma
    if (!EMAIL_PATTERN.test(String(body.email).trim())) {
      return NextResponse.json({ success: false, message: "Érvénytelen e-mail cím" }, { status: 400 })
    }
    if (!PHONE_PATTERN.test(String(body.phone).trim())) {
      return NextResponse.json({ success: false, message: "Érvénytelen telefonszám" }, { status: 400 })
    }

    // Apartman ellenőrzése
    const apartment = apartmentData.find((apt) => apt.id === body.apartment)
    if (!apartment || !apartmentConfig[body.apartment as keyof typeof apartmentConfig]) {
      return NextResponse.json({ success: false, message: "Érvénytelen apartman azonosító" }, { status: 400 })
    }

    // Dátumok ellenőrzése
    if (!DATE_PATTERN.test(body.checkIn) || !DATE_PATTERN.test(body.checkOut)) {
      return NextResponse.json({ success: false, message: "Érvénytelen dátumformátum (YYYY-MM-DD)" }, { status: 400 })
    }

    const checkInDate = parseISO(body.checkIn)
    const checkOutDate = parseISO(body.checkOut)
    if (!isValid(checkInDate) || !isValid(checkOutDate)) {
      return NextResponse.json({ success: false, message: "Érvénytelen dátum" }, { status: 400 })
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (checkInDate < today) {
      return NextResponse.json({ success: false, message: "Az érkezés dátuma nem lehet a múltban" }, { status: 400 })
    }

    const nights = differenceInDays(checkOutDate, checkInDate)
    if (nights < 1) {
      return NextResponse.json(
        { success: false, message: "A távozásnak az érkezés után kell lennie (min. 1 éjszaka)" },
        { status: 400 },
      )
    }

    // Vendégszám ellenőrzése
    const guests = Number(body.guests)
    if (!Number.isInteger(guests) || guests < 1 || guests > apartment.maxGuests) {
      return NextResponse.json(
        { success: false, message: `A vendégek száma 1 és ${apartment.maxGuests} fő között lehet (${apartment.name})` },
        { status: 400 },
      )
    }

    // 1) Átfedés-ellenőrzés a SAJÁT (weboldalas) foglalásokkal
    const overlapping = await hasOverlappingBooking(body.apartment, body.checkIn, body.checkOut)
    if (overlapping) {
      return NextResponse.json(
        { success: false, message: "A kiválasztott időszak már foglalt. Kérjük válasszon másik dátumot!" },
        { status: 409 },
      )
    }

    // 2) ✅ Átfedés-ellenőrzés a KÜLSŐ naptárakkal (Booking.com / Google) —
    // szerveroldalon is, nem csak a böngésző naptárában, hogy ne lehessen
    // közvetlen API-hívással vagy elavult böngészőállapottal túlfoglalni.
    const external = await getExternalBlockedDates(body.apartment)
    if (overlapsAny(external.events, body.checkIn, body.checkOut)) {
      return NextResponse.json(
        { success: false, message: "A kiválasztott időszak már foglalt. Kérjük válasszon másik dátumot!" },
        { status: 409 },
      )
    }
    // Ha a külső naptár nem volt elérhető, azt naplózzuk: a foglalás létrejön,
    // de érdemes kézzel ellenőrizni a Booking.com-on (ritka eset).
    if (external.calendarUnavailable) {
      console.warn(
        `⚠️ BOOKING API - Külső naptár nem elérhető (${body.apartment}) — kérjük ellenőrizze kézzel a Booking.com-on!`,
      )
    }

    // ✅ Ár SZERVEROLDALI számítása — a klienstől érkező árat nem fogadjuk el
    const totalPrice = nights * apartment.pricePerNight

    const booking: Booking = {
      id: generateBookingId(),
      firstName: String(body.firstName).trim(),
      lastName: String(body.lastName).trim(),
      email: String(body.email).trim(),
      phone: String(body.phone).trim(),
      checkIn: body.checkIn,
      checkOut: body.checkOut,
      apartment: body.apartment,
      guests,
      message: body.message ? String(body.message).trim() : "",
      totalPrice,
      status: "PENDING",
      createdAt: new Date().toISOString(),
    }

    try {
      await saveBooking(booking)
    } catch (err) {
      if (err instanceof BookingOverlapError) {
        return NextResponse.json(
          { success: false, message: "A kiválasztott időszak már foglalt. Kérjük válasszon másik dátumot!" },
          { status: 409 },
        )
      }
      throw err
    }
    console.log(`✅ BOOKING API - Booking created: ${booking.id} for ${body.apartment} (${totalPrice} Ft)`)

    // Azonnali tulajdonosi értesítő — a foglalás létrejön akkor is, ha az email nem megy ki
    const ownerNotify = await sendOwnerNewBookingEmail(booking)
    if (!ownerNotify.success) {
      console.warn(`⚠️ BOOKING API - Owner notification failed for ${booking.id}: ${ownerNotify.message}`)
    }

    return NextResponse.json({
      success: true,
      bookingId: booking.id,
      totalPrice,
      message: "Foglalás sikeresen létrehozva",
      apartment: body.apartment,
    })
  } catch (error: any) {
    console.error("❌ BOOKING API - POST error:", error)
    return NextResponse.json(
      { success: false, message: "Foglalás létrehozása sikertelen", error: error.message },
      { status: 500 },
    )
  }
}

// PUT - Foglalás megerősítése SIKERES FIZETÉS UTÁN (Stripe vagy SimplePay)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { bookingId, status, paymentId, provider, r, s } = body
    console.log("📝 BOOKING API - PUT request:", { bookingId, status, provider: provider || "stripe" })

    if (!bookingId || !status) {
      return NextResponse.json({ success: false, message: "Hiányzó bookingId vagy status" }, { status: 400 })
    }

    // Ezen a végponton csak fizetés utáni megerősítés lehetséges
    if (status !== "CONFIRMED") {
      return NextResponse.json({ success: false, message: "Érvénytelen státusz" }, { status: 400 })
    }

    const booking = await getBookingById(bookingId)
    if (!booking) {
      return NextResponse.json({ success: false, message: "Foglalás nem található" }, { status: 404 })
    }

    // Ha már megerősített (pl. az IPN gyorsabb volt), ne küldjünk újra emailt/webhookot
    if (booking.status === "CONFIRMED") {
      return NextResponse.json({
        success: true,
        booking,
        message: "A foglalás már megerősítve",
      })
    }

    // ✅ Fizetés SZERVEROLDALI ellenőrzése — enélkül nincs megerősítés
    let verifiedPaymentId: string
    if (provider === "simplepay") {
      // SimplePay: az aláírt visszairányítási adatok (r+s) ellenőrzése
      if (!r || !s) {
        return NextResponse.json({ success: false, message: "Hiányzó SimplePay paraméterek" }, { status: 400 })
      }
      const back = verifySimplePayBack(String(r), String(s))
      if (!back.valid || !back.data) {
        console.warn(`⚠️ BOOKING API - SimplePay signature verification failed for ${bookingId}`)
        return NextResponse.json(
          { success: false, message: "A SimplePay fizetés ellenőrzése sikertelen" },
          { status: 402 },
        )
      }
      if (back.data.e !== "SUCCESS") {
        return NextResponse.json(
          { success: false, message: `A fizetés nem teljesült (${back.data.e})` },
          { status: 402 },
        )
      }
      if (String(back.data.o || "").split("~")[0] !== bookingId) {
        return NextResponse.json(
          { success: false, message: "A fizetés nem ehhez a foglaláshoz tartozik" },
          { status: 402 },
        )
      }
      verifiedPaymentId = `simplepay:${back.data.t}`
    } else {
      // Stripe Checkout session ellenőrzése
      if (!paymentId) {
        return NextResponse.json({ success: false, message: "Hiányzó fizetési azonosító" }, { status: 400 })
      }
      const verification = await verifyStripePayment(paymentId, bookingId)
      if (!verification.valid) {
        console.warn(`⚠️ BOOKING API - Payment verification failed for ${bookingId}: ${verification.reason}`)
        return NextResponse.json(
          { success: false, message: verification.reason || "A fizetés ellenőrzése sikertelen" },
          { status: 402 },
        )
      }
      verifiedPaymentId = paymentId
    }

    // Atomi megerősítés — csak az a hívás küld emailt/webhookot, amelyik ténylegesen váltott
    let result: { booking: Booking | null; transitioned: boolean }
    try {
      result = await confirmBooking(bookingId, verifiedPaymentId)
    } catch (err) {
      if (err instanceof BookingOverlapError) {
        // Ritka: két fizetetlen foglalás ugyanarra a dátumra, a másik előbb fizetett
        return NextResponse.json(
          {
            success: false,
            message:
              "Sajnáljuk, ezt az időszakot időközben lefoglalták. Kérjük vegye fel velünk a kapcsolatot a visszatérítéshez!",
          },
          { status: 409 },
        )
      }
      throw err
    }

    if (!result.booking) {
      return NextResponse.json({ success: false, message: "Foglalás nem található" }, { status: 404 })
    }

    if (result.transitioned) {
      console.log(`✅ BOOKING API - Booking confirmed after verified payment: ${bookingId}`)
      // Megvárjuk, mert a Vercel a válasz után leállíthatja a függvényt
      await runConfirmationSideEffects(result.booking)
    } else {
      console.log(`ℹ️ BOOKING API - Booking already confirmed (no duplicate emails): ${bookingId}`)
    }

    return NextResponse.json({
      success: true,
      booking: result.booking,
      message: "Foglalás megerősítve",
    })
  } catch (error: any) {
    console.error("❌ BOOKING API - PUT error:", error)
    return NextResponse.json(
      { success: false, message: "Státusz frissítése sikertelen", error: error.message },
      { status: 500 },
    )
  }
}

// GET - EGY foglalás lekérése azonosító alapján
// (A korábbi "összes foglalás" listázást adatvédelmi okból eltávolítottuk.)
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const bookingId = url.searchParams.get("bookingId")

    if (!bookingId) {
      return NextResponse.json({ success: false, message: "bookingId paraméter szükséges" }, { status: 400 })
    }

    const booking = await getBookingById(bookingId)
    if (!booking) {
      return NextResponse.json({ success: false, message: "Foglalás nem található" }, { status: 404 })
    }

    return NextResponse.json({ success: true, booking })
  } catch (error: any) {
    console.error("❌ BOOKING API - GET error:", error)
    return NextResponse.json(
      { success: false, message: "Foglalás lekérése sikertelen", error: error.message },
      { status: 500 },
    )
  }
}
