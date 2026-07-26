import crypto from "crypto"

// OTP SimplePay v2 API integráció
// Dokumentáció: https://simplepay.hu/fejlesztoknek
const SANDBOX_START_URL = "https://sandbox.simplepay.hu/payment/v2/start"
const LIVE_START_URL = "https://secure.simplepay.hu/payment/v2/start"

export function isSimplePayConfigured(): boolean {
  return !!(process.env.SIMPLEPAY_MERCHANT_ID && process.env.SIMPLEPAY_SECRET_KEY)
}

// HMAC-SHA384 aláírás (base64) — a SimplePay minden üzenetet így hitelesít
export function signSimplePay(body: string): string {
  return crypto
    .createHmac("sha384", process.env.SIMPLEPAY_SECRET_KEY || "")
    .update(body, "utf8")
    .digest("base64")
}

export function verifySimplePaySignature(body: string, signature: string): boolean {
  try {
    const expected = Buffer.from(signSimplePay(body))
    const received = Buffer.from(signature)
    return expected.length === received.length && crypto.timingSafeEqual(expected, received)
  } catch {
    return false
  }
}

// A visszairányítás (back) r+s paramétereinek ellenőrzése.
// r: base64-kódolt JSON, s: a dekódolt JSON HMAC-SHA384 aláírása.
export function verifySimplePayBack(
  r: string,
  s: string,
): { valid: boolean; data?: { r: number; t: number; e: string; m: string; o: string } } {
  try {
    const decoded = Buffer.from(r, "base64").toString("utf8")
    // URL-ben a + jel szóközzé alakulhat
    const signature = s.replace(/ /g, "+")
    if (!verifySimplePaySignature(decoded, signature)) {
      return { valid: false }
    }
    return { valid: true, data: JSON.parse(decoded) }
  } catch {
    return { valid: false }
  }
}

export interface SimplePayStartResult {
  success: boolean
  paymentUrl?: string
  transactionId?: number
  message?: string
}

// Tranzakció indítása — visszaadja a SimplePay fizetőoldal URL-jét
export async function startSimplePayPayment(options: {
  orderRef: string
  total: number
  customerEmail: string
  baseUrl: string
}): Promise<SimplePayStartResult> {
  if (!isSimplePayConfigured()) {
    return { success: false, message: "SimplePay nincs konfigurálva" }
  }

  const sandbox = process.env.SIMPLEPAY_SANDBOX !== "false"
  const startUrl = sandbox ? SANDBOX_START_URL : LIVE_START_URL

  // Időkorlát ISO8601 formátumban, időzónával (pl. 2026-07-18T20:51:13+00:00)
  const timeout = new Date(Date.now() + 30 * 60 * 1000).toISOString().slice(0, 19) + "+00:00"

  const requestBody = JSON.stringify({
    salt: crypto.randomBytes(16).toString("hex"),
    merchant: process.env.SIMPLEPAY_MERCHANT_ID,
    orderRef: options.orderRef,
    currency: "HUF",
    customerEmail: options.customerEmail,
    language: "HU",
    sdkVersion: "DeliTeraszApartmans_1.0",
    methods: ["CARD"],
    total: String(options.total),
    timeout,
    url: `${options.baseUrl}/foglalas/sikeres?provider=simplepay&booking_id=${encodeURIComponent(
      options.orderRef.split("~")[0],
    )}`,
  })

  try {
    console.log("💳 SIMPLEPAY - Starting transaction:", options.orderRef, options.total, "Ft", sandbox ? "(SANDBOX)" : "(ÉLES)")

    const response = await fetch(startUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Signature: signSimplePay(requestBody),
      },
      body: requestBody,
    })

    const responseText = await response.text()

    // A válasz aláírásának ellenőrzése
    const responseSignature = response.headers.get("signature") || ""
    if (!verifySimplePaySignature(responseText, responseSignature)) {
      console.error("❌ SIMPLEPAY - Invalid response signature")
      return { success: false, message: "Érvénytelen SimplePay válasz-aláírás" }
    }

    const data = JSON.parse(responseText)

    if (data.errorCodes?.length) {
      console.error("❌ SIMPLEPAY - Error codes:", data.errorCodes)
      return { success: false, message: `SimplePay hiba: ${data.errorCodes.join(", ")}` }
    }

    if (!data.paymentUrl) {
      return { success: false, message: "SimplePay nem adott vissza fizetési URL-t" }
    }

    console.log("✅ SIMPLEPAY - Transaction started:", data.transactionId)
    return { success: true, paymentUrl: data.paymentUrl, transactionId: data.transactionId }
  } catch (error: any) {
    console.error("❌ SIMPLEPAY - Start error:", error.message)
    return { success: false, message: `SimplePay hiba: ${error.message}` }
  }
}
