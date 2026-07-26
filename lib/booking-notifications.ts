import { Resend } from "resend"
import { format, parseISO } from "date-fns"
import { hu } from "date-fns/locale"
import type { Booking } from "./booking-store"

// Foglalási értesítések: email (Resend) + naptár-webhook (Make.com).
// Külön modul, mert a Next.js API route CSAK HTTP metódusokat exportálhat,
// és ezeket a /api/booking és a SimplePay IPN webhook is használja.

// Apartman-specifikus konfigurációk
export const apartmentConfig = {
  "a-apartman": {
    name: "A Apartman",
    webhookUrl: process.env.WEBHOOK_A_APARTMAN,
    ownerEmail: process.env.APARTMENT_A_EMAIL || "deliterasza@outlook.hu",
  },
  "b-apartman": {
    name: "B Apartman",
    webhookUrl: process.env.WEBHOOK_B_APARTMAN,
    ownerEmail: process.env.APARTMENT_B_EMAIL || "deliteraszb@outlook.hu",
  },
  "c-apartman": {
    name: "C Apartman",
    webhookUrl: process.env.WEBHOOK_C_APARTMAN,
    ownerEmail: process.env.APARTMENT_C_EMAIL || "deliteraszc@outlook.hu",
  },
}

// Email template-ek
function getCustomerEmailTemplate(booking: Booking, status: "PENDING" | "CONFIRMED") {
  const apartmentName = apartmentConfig[booking.apartment as keyof typeof apartmentConfig]?.name || booking.apartment
  const checkInFormatted = format(parseISO(booking.checkIn), "yyyy. MMMM dd. (EEEE)", { locale: hu })
  const checkOutFormatted = format(parseISO(booking.checkOut), "yyyy. MMMM dd. (EEEE)", { locale: hu })

  if (status === "PENDING") {
    return {
      subject: `Foglalás visszaigazolás - ${apartmentName} - ${booking.id}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Foglalás visszaigazolás</h2>
          <p>Kedves ${booking.firstName} ${booking.lastName}!</p>

          <p>Köszönjük foglalását! Az alábbi adatokkal rögzítettük:</p>

          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Foglalás részletei:</h3>
            <p><strong>Foglalás azonosító:</strong> ${booking.id}</p>
            <p><strong>Apartman:</strong> ${apartmentName}</p>
            <p><strong>Érkezés:</strong> ${checkInFormatted}</p>
            <p><strong>Távozás:</strong> ${checkOutFormatted}</p>
            <p><strong>Vendégek száma:</strong> ${booking.guests} fő</p>
            <p><strong>Fizetendő összeg:</strong> ${booking.totalPrice.toLocaleString()} Ft</p>
            <p><strong>Státusz:</strong> <span style="color: #f59e0b;">Fizetésre vár</span></p>
          </div>

          ${booking.message ? `<p><strong>Üzenet:</strong> ${booking.message}</p>` : ""}

          <p>A foglalás véglegesítéséhez kérjük fejezze be a fizetést.</p>

          <div style="background: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h4 style="margin-top: 0;">Kapcsolat:</h4>
            <p>📧 Email: deliterasza@outlook.hu</p>
            <p>📞 Telefon: +36 30 149 9009</p>
            <p>🏠 Cím: ${process.env.COMPANY_ADDRESS || "9012 Győr, Öreg Út 21/A"}</p>
          </div>

          <p>Üdvözlettel,<br>Déli Terasz Apartmanok</p>
        </div>
      `,
    }
  } else {
    return {
      subject: `Foglalás megerősítve - ${apartmentName} - ${booking.id}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #059669;">Foglalás megerősítve! ✅</h2>
          <p>Kedves ${booking.firstName} ${booking.lastName}!</p>

          <p>Örömmel értesítjük, hogy foglalása sikeresen megerősítésre került!</p>

          <div style="background: #ecfdf5; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #059669;">
            <h3 style="margin-top: 0; color: #059669;">Megerősített foglalás:</h3>
            <p><strong>Foglalás azonosító:</strong> ${booking.id}</p>
            <p><strong>Apartman:</strong> ${apartmentName}</p>
            <p><strong>Érkezés:</strong> ${checkInFormatted}</p>
            <p><strong>Távozás:</strong> ${checkOutFormatted}</p>
            <p><strong>Vendégek száma:</strong> ${booking.guests} fő</p>
            <p><strong>Fizetett összeg:</strong> ${booking.totalPrice.toLocaleString()} Ft</p>
            <p><strong>Státusz:</strong> <span style="color: #059669;">Megerősítve</span></p>
          </div>

          ${booking.message ? `<p><strong>Üzenet:</strong> ${booking.message}</p>` : ""}

          <div style="background: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h4 style="margin-top: 0;">Fontos információk:</h4>
            <p>• Check-in: 15:00 után</p>
            <p>• Check-out: 10:00 előtt</p>
            <p>• Kulcsátvétel részleteit hamarosan elküldjük</p>
            <p>• Kérdés esetén hívjon: +36 30 149 9009</p>
          </div>

          <p>Várjuk Önt szeretettel!</p>
          <p>Üdvözlettel,<br>Déli Terasz Apartmanok</p>
        </div>
      `,
    }
  }
}

function getOwnerEmailTemplate(booking: Booking, status: "PENDING" | "CONFIRMED") {
  const apartmentName = apartmentConfig[booking.apartment as keyof typeof apartmentConfig]?.name || booking.apartment
  const checkInFormatted = format(parseISO(booking.checkIn), "yyyy. MM. dd. (EEEE)", { locale: hu })
  const checkOutFormatted = format(parseISO(booking.checkOut), "yyyy. MM. dd. (EEEE)", { locale: hu })

  return {
    subject: `${status === "PENDING" ? "ÚJ" : "MEGERŐSÍTETT"} Foglalás - ${apartmentName} - ${booking.id}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${status === "PENDING" ? "#f59e0b" : "#059669"};">
          ${status === "PENDING" ? "🔔 Új foglalás érkezett" : "✅ Foglalás megerősítve"}
        </h2>

        <div style="background: ${status === "PENDING" ? "#fef3c7" : "#ecfdf5"}; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Foglalás adatok:</h3>
          <p><strong>ID:</strong> ${booking.id}</p>
          <p><strong>Apartman:</strong> ${apartmentName}</p>
          <p><strong>Vendég:</strong> ${booking.firstName} ${booking.lastName}</p>
          <p><strong>Email:</strong> ${booking.email}</p>
          <p><strong>Telefon:</strong> ${booking.phone}</p>
          <p><strong>Érkezés:</strong> ${checkInFormatted}</p>
          <p><strong>Távozás:</strong> ${checkOutFormatted}</p>
          <p><strong>Vendégek:</strong> ${booking.guests} fő</p>
          <p><strong>Összeg:</strong> ${booking.totalPrice.toLocaleString()} Ft</p>
          <p><strong>Státusz:</strong> ${status === "PENDING" ? "Fizetésre vár" : "Megerősítve"}</p>
        </div>

        ${booking.message ? `<p><strong>Vendég üzenete:</strong><br>${booking.message}</p>` : ""}

        <p>Foglalás időpontja: ${format(new Date(booking.createdAt), "yyyy. MM. dd. HH:mm", { locale: hu })}</p>
      </div>
    `,
  }
}

// Webhook küldés apartman-specifikus URL-re (Make.com → Google Naptár)
export async function sendWebhook(booking: Booking, status: "PENDING" | "CONFIRMED") {
  const config = apartmentConfig[booking.apartment as keyof typeof apartmentConfig]

  if (!config?.webhookUrl) {
    console.warn(`⚠️ BOOKING API - No webhook URL configured for ${booking.apartment}`)
    return { success: false, message: "No webhook URL configured" }
  }

  const webhookPayload = {
    bookingId: booking.id,
    status: status,
    apartment: booking.apartment,
    apartmentName: config.name,

    customer: {
      firstName: booking.firstName,
      lastName: booking.lastName,
      fullName: `${booking.firstName} ${booking.lastName}`,
      email: booking.email,
      phone: booking.phone,
    },

    dates: {
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      checkInFormatted: format(parseISO(booking.checkIn), "yyyy. MMMM dd. (EEEE)", { locale: hu }),
      checkOutFormatted: format(parseISO(booking.checkOut), "yyyy. MMMM dd. (EEEE)", { locale: hu }),
    },

    details: {
      guests: booking.guests,
      totalPrice: booking.totalPrice,
      message: booking.message || "",
      createdAt: booking.createdAt,
    },

    calendar: {
      title: `Foglalás: ${booking.firstName} ${booking.lastName}`,
      description: `Apartman: ${config.name}\nVendégek: ${booking.guests} fő\nÖsszeg: ${booking.totalPrice.toLocaleString()} Ft\nTelefon: ${booking.phone}\nEmail: ${booking.email}${booking.message ? `\nÜzenet: ${booking.message}` : ""}`,
      startDate: booking.checkIn,
      endDate: booking.checkOut,
      location: `${config.name}, ${process.env.COMPANY_ADDRESS || "9012 Győr, Öreg Út 21/A"}`,
    },

    email: {
      to: booking.email,
      subject: `Foglalás ${status === "PENDING" ? "visszaigazolás" : "megerősítve"} - ${config.name}`,
      customerName: `${booking.firstName} ${booking.lastName}`,
    },

    customerEmail: getCustomerEmailTemplate(booking, status),

    ownerEmail: {
      to: config.ownerEmail,
      ...getOwnerEmailTemplate(booking, status),
    },

    system: {
      timestamp: new Date().toISOString(),
      source: "booking-system",
    },
  }

  try {
    console.log(`📤 BOOKING API - Sending webhook for ${booking.apartment}`)

    const response = await fetch(config.webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Deli-Terasz-Booking/1.0",
      },
      body: JSON.stringify(webhookPayload),
    })

    if (response.ok) {
      console.log(`✅ BOOKING API - Webhook sent successfully for ${booking.apartment}`)
      return { success: true, message: "Webhook sent successfully" }
    } else {
      console.error(`❌ BOOKING API - Webhook failed for ${booking.apartment}:`, response.status)
      return { success: false, message: `Webhook failed: ${response.status}` }
    }
  } catch (error: any) {
    console.error(`❌ BOOKING API - Webhook error for ${booking.apartment}:`, error.message)
    return { success: false, message: `Webhook error: ${error.message}` }
  }
}

// Feladó cím: Resend-en IGAZOLT domainről kell mennie!
// Amíg nincs saját igazolt domain, az onboarding@resend.dev-ről küldünk
// (a RESEND_FROM env változóval állítható át, pl. "Déli Terasz <foglalas@deliterasz.hu>")
const RESEND_FROM = process.env.RESEND_FROM || "Déli Terasz Apartmanok <onboarding@resend.dev>"

// Egyszerű szöveges változat a HTML mellé (spamszűrők kedvelik)
function bookingPlainText(booking: Booking, status: "PENDING" | "CONFIRMED") {
  const apartmentName = apartmentConfig[booking.apartment as keyof typeof apartmentConfig]?.name || booking.apartment
  return [
    status === "PENDING" ? "ÚJ FOGLALÁS (fizetésre vár)" : "FOGLALÁS MEGERŐSÍTVE",
    "",
    `Foglalás azonosító: ${booking.id}`,
    `Apartman: ${apartmentName}`,
    `Vendég: ${booking.firstName} ${booking.lastName}`,
    `Email: ${booking.email}`,
    `Telefon: ${booking.phone}`,
    `Érkezés: ${booking.checkIn}`,
    `Távozás: ${booking.checkOut}`,
    `Vendégek: ${booking.guests} fő`,
    `Összeg: ${booking.totalPrice.toLocaleString()} Ft`,
    booking.message ? `Üzenet: ${booking.message}` : "",
  ]
    .filter(Boolean)
    .join("\n")
}

// Tulajdonosi értesítő ÚJ foglaláskor (még fizetés előtt) —
// hogy azonnal lásd az Outlook-fiókodban, hogy foglaltak
export async function sendOwnerNewBookingEmail(booking: Booking) {
  const config = apartmentConfig[booking.apartment as keyof typeof apartmentConfig]

  if (!process.env.RESEND_API_KEY) {
    console.warn("⚠️ BOOKING API - No Resend API key configured")
    return { success: false, message: "Email service not configured" }
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const ownerTemplate = getOwnerEmailTemplate(booking, "PENDING")

    await resend.emails.send({
      from: RESEND_FROM,
      to: config?.ownerEmail || "deliterasza@outlook.hu",
      reply_to: booking.email, // válasz gombbal rögtön a vendégnek írhatsz
      subject: ownerTemplate.subject,
      html: ownerTemplate.html,
      text: bookingPlainText(booking, "PENDING"),
    })

    console.log(`✅ BOOKING API - Owner notification sent for new booking ${booking.id}`)
    return { success: true }
  } catch (error: any) {
    console.error(`❌ BOOKING API - Owner notification error:`, error.message)
    return { success: false, message: error.message }
  }
}

// Email küldés (vendég + tulajdonos)
export async function sendEmails(booking: Booking, status: "PENDING" | "CONFIRMED") {
  const config = apartmentConfig[booking.apartment as keyof typeof apartmentConfig]

  if (!process.env.RESEND_API_KEY) {
    console.warn("⚠️ BOOKING API - No Resend API key configured")
    return { success: false, message: "Email service not configured" }
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY)

    // Vendég email — válaszcím a te címed, hogy a vendég neked tudjon válaszolni
    const customerTemplate = getCustomerEmailTemplate(booking, status)
    await resend.emails.send({
      from: RESEND_FROM,
      to: booking.email,
      reply_to: process.env.COMPANY_EMAIL || "deliterasza@outlook.hu",
      subject: customerTemplate.subject,
      html: customerTemplate.html,
      text: bookingPlainText(booking, status),
    })

    // Tulajdonos email — válaszcím a vendég címe
    const ownerTemplate = getOwnerEmailTemplate(booking, status)
    await resend.emails.send({
      from: RESEND_FROM,
      to: config?.ownerEmail || "deliterasza@outlook.hu",
      reply_to: booking.email,
      subject: ownerTemplate.subject,
      html: ownerTemplate.html,
      text: bookingPlainText(booking, status),
    })

    console.log(`✅ BOOKING API - Emails sent for ${booking.apartment}`)
    return { success: true, message: "Emails sent successfully" }
  } catch (error: any) {
    console.error(`❌ BOOKING API - Email error for ${booking.apartment}:`, error.message)
    return { success: false, message: `Email error: ${error.message}` }
  }
}

// Megerősítés utáni mellékhatások (email + naptár-webhook) — a PUT és az IPN is ezt hívja.
// Exportált, hogy a SimplePay IPN webhook is le tudja futtatni, ha a vendég nem tér vissza.
export async function runConfirmationSideEffects(booking: Booking) {
  const [webhookResult, emailResult] = await Promise.all([
    sendWebhook(booking, "CONFIRMED"),
    sendEmails(booking, "CONFIRMED"),
  ])
  console.log(`📊 BOOKING API - Confirmation tasks for ${booking.id}:`, {
    webhook: webhookResult.success,
    email: emailResult.success,
  })
  return { webhook: webhookResult.success, email: emailResult.success }
}
