import { type NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { getBookingById } from "@/lib/booking-store"
import { checkRateLimit, getClientKey } from "@/lib/rate-limit"

// Force dynamic rendering
export const dynamic = "force-dynamic"

function getStripe(): Stripe | null {
  if (!process.env.STRIPE_SECRET_KEY) return null
  return new Stripe(process.env.STRIPE_SECRET_KEY)
}

export async function POST(request: NextRequest) {
  try {
    // 🔒 Kérés-korlátozás: 10 fizetés-indítás / 10 perc / IP
    const rl = checkRateLimit(`payment:${getClientKey(request)}`, 10, 10 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, message: "Túl sok fizetési kísérlet. Kérjük próbálja újra pár perc múlva!" },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
      )
    }

    const stripe = getStripe()
    if (!stripe) {
      return NextResponse.json(
        { success: false, message: "A fizetési rendszer nincs konfigurálva" },
        { status: 503 },
      )
    }

    const body = await request.json()
    const { bookingId } = body
    console.log("💳 PAYMENT API - POST request for booking:", bookingId)

    if (!bookingId) {
      return NextResponse.json({ success: false, message: "Booking ID szükséges" }, { status: 400 })
    }

    // ✅ Az összeg a TÁROLT foglalásból jön — a klienstől érkező összeget nem fogadjuk el
    const booking = await getBookingById(bookingId)
    if (!booking) {
      return NextResponse.json({ success: false, message: "Foglalás nem található" }, { status: 404 })
    }

    if (booking.status === "CONFIRMED") {
      return NextResponse.json({ success: false, message: "Ez a foglalás már ki van fizetve" }, { status: 400 })
    }

    const amount = booking.totalPrice

    // Minimum összeg ellenőrzése (Stripe HUF minimum ~175 Ft)
    if (amount < 175) {
      return NextResponse.json({ success: false, message: "Minimum fizetendő összeg: 175 Ft" }, { status: 400 })
    }

    console.log("💳 PAYMENT API - Creating Stripe Checkout Session for", amount, "Ft")

    // Nincs payment_method_types megkötés: a Stripe Dashboardon engedélyezett
    // módok jelennek meg — bankkártya + Apple Pay + Google Pay (wallets)
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: "huf",
            product_data: {
              name: "Apartman foglalás",
              description: `Foglalási azonosító: ${bookingId}`,
            },
            unit_amount: amount * 100, // Forint -> fillér konverzió
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      customer_email: booking.email,
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/foglalas/sikeres?session_id={CHECKOUT_SESSION_ID}&booking_id=${bookingId}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/foglalas?cancelled=true`,
      metadata: {
        bookingId: bookingId,
        amount: amount.toString(),
      },
    })

    console.log("✅ PAYMENT API - Stripe session created:", session.id)

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      url: session.url,
    })
  } catch (error: any) {
    console.error("❌ PAYMENT API - POST error:", error)
    return NextResponse.json(
      { success: false, message: "Fizetési felület létrehozása sikertelen", error: error.message },
      { status: 500 },
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const stripe = getStripe()
    if (!stripe) {
      return NextResponse.json(
        { success: false, message: "A fizetési rendszer nincs konfigurálva" },
        { status: 503 },
      )
    }

    const url = new URL(request.url)
    const sessionId = url.searchParams.get("sessionId")

    if (!sessionId) {
      return NextResponse.json({ success: false, message: "Session ID szükséges" }, { status: 400 })
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId)

    return NextResponse.json({
      success: true,
      session: {
        id: session.id,
        paymentStatus: session.payment_status,
        customerEmail: session.customer_details?.email,
        amountTotal: session.amount_total,
        currency: session.currency,
        metadata: session.metadata,
      },
    })
  } catch (error: any) {
    console.error("❌ PAYMENT API - GET error:", error)
    return NextResponse.json(
      { success: false, message: "Fizetési adatok lekérése sikertelen", error: error.message },
      { status: 500 },
    )
  }
}
