import { type NextRequest, NextResponse } from "next/server"
import { getBookingById } from "@/lib/booking-store"
import { checkRateLimit, getClientKey } from "@/lib/rate-limit"
import { isSimplePayConfigured, startSimplePayPayment } from "@/lib/simplepay"

export const dynamic = "force-dynamic"

// GET - elérhetőség ellenőrzése (a frontend ez alapján mutatja a fizetési módot)
export async function GET() {
  return NextResponse.json({ success: true, configured: isSimplePayConfigured() })
}

// POST - SimplePay tranzakció indítása egy foglaláshoz
export async function POST(request: NextRequest) {
  try {
    // 🔒 Kérés-korlátozás: 10 fizetés-indítás / 10 perc / IP
    const rl = checkRateLimit(`simplepay:${getClientKey(request)}`, 10, 10 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, message: "Túl sok fizetési kísérlet. Kérjük próbálja újra pár perc múlva!" },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
      )
    }

    if (!isSimplePayConfigured()) {
      return NextResponse.json(
        { success: false, message: "A SimplePay fizetés jelenleg nem elérhető" },
        { status: 503 },
      )
    }

    const { bookingId } = await request.json()
    if (!bookingId) {
      return NextResponse.json({ success: false, message: "Booking ID szükséges" }, { status: 400 })
    }

    // ✅ Az összeg a TÁROLT foglalásból jön — a klienstől nem fogadunk el összeget
    const booking = await getBookingById(bookingId)
    if (!booking) {
      return NextResponse.json({ success: false, message: "Foglalás nem található" }, { status: 404 })
    }

    if (booking.status === "CONFIRMED") {
      return NextResponse.json({ success: false, message: "Ez a foglalás már ki van fizetve" }, { status: 400 })
    }

    // Egyedi orderRef újrapróbálkozáshoz: bookingId~időbélyeg
    const orderRef = `${booking.id}~${Date.now()}`
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"

    const result = await startSimplePayPayment({
      orderRef,
      total: booking.totalPrice,
      customerEmail: booking.email,
      baseUrl,
    })

    if (!result.success) {
      return NextResponse.json({ success: false, message: result.message }, { status: 502 })
    }

    return NextResponse.json({
      success: true,
      url: result.paymentUrl,
      transactionId: result.transactionId,
    })
  } catch (error: any) {
    console.error("❌ SIMPLEPAY API - POST error:", error)
    return NextResponse.json(
      { success: false, message: "SimplePay fizetés indítása sikertelen", error: error.message },
      { status: 500 },
    )
  }
}
