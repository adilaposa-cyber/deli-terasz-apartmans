import { type NextRequest, NextResponse } from "next/server"
import { confirmBooking, BookingOverlapError } from "@/lib/booking-store"
import { signSimplePay, verifySimplePaySignature } from "@/lib/simplepay"
import { runConfirmationSideEffects } from "@/lib/booking-notifications"

export const dynamic = "force-dynamic"

// SimplePay IPN (Instant Payment Notification) webhook.
// A SimplePay szerver-szerver hívásban értesít a sikeres fizetésről —
// ez a megbízható megerősítés akkor is, ha a vendég be sem várja a visszairányítást.
// A SimplePay admin felületén az IPN URL-t erre kell állítani:
//   https://<domain>/api/payment/simplepay/ipn
export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text()
    const signature = request.headers.get("signature") || ""

    // ✅ Aláírás-ellenőrzés — csak hiteles SimplePay üzenetet fogadunk el
    if (!verifySimplePaySignature(rawBody, signature)) {
      console.warn("⚠️ SIMPLEPAY IPN - Invalid signature, rejecting")
      return NextResponse.json({ success: false, message: "Érvénytelen aláírás" }, { status: 401 })
    }

    const ipn = JSON.parse(rawBody)
    console.log("📥 SIMPLEPAY IPN:", { orderRef: ipn.orderRef, status: ipn.status, transactionId: ipn.transactionId })

    // orderRef formátum: bookingId~időbélyeg
    const bookingId = String(ipn.orderRef || "").split("~")[0]

    // FINISHED = sikeres fizetés. Atomi megerősítés, és ha MI váltottunk,
    // futtatjuk az emailt + naptár-webhookot (akkor is, ha a vendég nem tért vissza).
    if (ipn.status === "FINISHED" && bookingId) {
      try {
        const { booking, transitioned } = await confirmBooking(bookingId, `simplepay:${ipn.transactionId}`)
        if (booking && transitioned) {
          console.log(`✅ SIMPLEPAY IPN - Booking confirmed: ${bookingId}`)
          await runConfirmationSideEffects(booking)
        }
      } catch (err) {
        if (err instanceof BookingOverlapError) {
          console.error(`❌ SIMPLEPAY IPN - Overlap on confirm for ${bookingId} (manuális visszatérítés szükséges)`)
        } else {
          throw err
        }
      }
    }

    // A SimplePay elvárt visszaigazolása: az üzenet + receiveDate, aláírva
    const confirmation = JSON.stringify({
      ...ipn,
      receiveDate: new Date().toISOString().slice(0, 19) + "+00:00",
    })

    return new NextResponse(confirmation, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        Signature: signSimplePay(confirmation),
      },
    })
  } catch (error: any) {
    console.error("❌ SIMPLEPAY IPN - Error:", error.message)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
