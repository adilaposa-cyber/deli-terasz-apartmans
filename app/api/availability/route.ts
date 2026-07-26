import { type NextRequest, NextResponse } from "next/server"
import { getActiveBookingsForApartment } from "@/lib/booking-store"
import { APARTMENTS, type CalendarEvent, getExternalBlockedDates } from "@/lib/external-calendar"

// Force dynamic rendering
export const dynamic = "force-dynamic"

// Egy apartman összes blokkolt időszaka: külső naptárak + helyi foglalások.
// A calendarUnavailable jelzi, ha egy külső naptár nem volt elérhető —
// ilyenkor a foglaltság hiányos lehet, ezt a felület jelzi a vendégnek.
async function collectBlockedDates(
  apartment: string,
): Promise<{ blockedDates: CalendarEvent[]; calendarUnavailable: boolean }> {
  const [external, localBookings] = await Promise.all([
    getExternalBlockedDates(apartment),
    getActiveBookingsForApartment(apartment),
  ])

  return {
    blockedDates: [...external.events, ...localBookings],
    calendarUnavailable: external.calendarUnavailable,
  }
}

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const apartment = url.searchParams.get("apartment")
    const action = url.searchParams.get("action")

    console.log("📅 AVAILABILITY API - GET request:", { apartment, action })

    // Minden apartman elérhetősége
    if (action === "all") {
      const results = await Promise.all(
        APARTMENTS.map(async (apt) => ({ apt, ...(await collectBlockedDates(apt)) })),
      )

      const allAvailability: { [key: string]: CalendarEvent[] } = {}
      let anyCalendarUnavailable = false

      for (const { apt, blockedDates, calendarUnavailable } of results) {
        allAvailability[apt] = blockedDates
        if (calendarUnavailable) anyCalendarUnavailable = true
        console.log(`📅 AVAILABILITY API - ${apt}: ${blockedDates.length} blokkolt időszak`)
      }

      return NextResponse.json({
        success: true,
        availability: allAvailability,
        totalApartments: APARTMENTS.length,
        calendarUnavailable: anyCalendarUnavailable,
        lastUpdated: new Date().toISOString(),
      })
    }

    // Egyetlen apartman elérhetősége
    if (!apartment) {
      return NextResponse.json({ success: false, message: "Apartment parameter szükséges" }, { status: 400 })
    }

    if (!APARTMENTS.includes(apartment as (typeof APARTMENTS)[number])) {
      return NextResponse.json({ success: false, message: "Érvénytelen apartman azonosító" }, { status: 400 })
    }

    const { blockedDates, calendarUnavailable } = await collectBlockedDates(apartment)
    console.log(`✅ AVAILABILITY API - ${apartment}: ${blockedDates.length} blokkolt időszak`)

    return NextResponse.json({
      success: true,
      apartment,
      blockedDates,
      bookingEvents: blockedDates.filter((d) => d.source === "booking").length,
      googleEvents: blockedDates.filter((d) => d.source === "google").length,
      localBookings: blockedDates.filter((d) => d.source === "local").length,
      calendarUnavailable,
      lastUpdated: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error("❌ AVAILABILITY API - GET error:", error)
    return NextResponse.json(
      { success: false, message: "Elérhetőség lekérése sikertelen", error: error.message },
      { status: 500 },
    )
  }
}
