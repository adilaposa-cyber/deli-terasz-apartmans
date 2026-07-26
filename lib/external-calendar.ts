// Külső naptárak (Booking.com / Google / Outlook) ICS-feed olvasása.
// Közös modul: az /api/availability ÉS az /api/booking (POST) is ezt használja,
// hogy a szerver is lássa a külső foglalásokat — ne csak a böngésző naptára.

export type CalendarEvent = { start: string; end: string; summary: string; source: string }

export const APARTMENTS = ["a-apartman", "b-apartman", "c-apartman"] as const
export type ApartmentId = (typeof APARTMENTS)[number]

const BOOKING_ICS_URLS: Record<string, string | undefined> = {
  "a-apartman": process.env.BOOKING_ICS_URL_A || process.env.OUTLOOK_ICS_URL_A,
  "b-apartman": process.env.BOOKING_ICS_URL_B || process.env.OUTLOOK_ICS_URL_B,
  "c-apartman": process.env.BOOKING_ICS_URL_C || process.env.OUTLOOK_ICS_URL_C,
}

const GOOGLE_ICS_URLS: Record<string, string | undefined> = {
  "a-apartman": process.env.GOOGLE_CALENDAR_ICS_URL_A,
  "b-apartman": process.env.GOOGLE_CALENDAR_ICS_URL_B,
  "c-apartman": process.env.GOOGLE_CALENDAR_ICS_URL_C,
}

// ICS dátum -> YYYY-MM-DD
export function parseICSDate(icsDate: string): string | null {
  try {
    const dateStr = icsDate.replace(/[TZ]/g, "").substring(0, 8)
    if (dateStr.length !== 8) return null
    return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`
  } catch {
    return null
  }
}

// ICS tartalom feldolgozása. Kezeli a "line folding"-ot (a szabvány szerint a
// hosszú sorokat szóközzel/tabbal kezdve tördelik több sorba).
export function parseICS(icsContent: string, source = "calendar"): CalendarEvent[] {
  const events: CalendarEvent[] = []

  // Összefűzzük a tördelt sorokat
  const rawLines = icsContent.split(/\r?\n/)
  const lines: string[] = []
  for (const raw of rawLines) {
    if ((raw.startsWith(" ") || raw.startsWith("\t")) && lines.length > 0) {
      lines[lines.length - 1] += raw.slice(1)
    } else {
      lines.push(raw)
    }
  }

  let current: { start?: string; end?: string; summary?: string } = {}
  let inEvent = false

  for (const line of lines.map((l) => l.trim())) {
    if (line === "BEGIN:VEVENT") {
      inEvent = true
      current = {}
    } else if (line === "END:VEVENT" && inEvent) {
      if (current.start && current.end) {
        const start = parseICSDate(current.start)
        const end = parseICSDate(current.end)
        if (start && end) {
          events.push({ start, end, summary: current.summary || "Foglalt", source })
        }
      }
      inEvent = false
    } else if (inEvent) {
      // A property és az érték az ELSŐ kettőspontnál válik el
      // (pl. "DTSTART;VALUE=DATE:20260101" vagy "DTSTART:20260101T150000Z")
      const idx = line.indexOf(":")
      if (idx === -1) continue
      const name = line.substring(0, idx)
      const value = line.substring(idx + 1)

      if (name.startsWith("DTSTART")) current.start = value
      else if (name.startsWith("DTEND")) current.end = value
      else if (name.startsWith("SUMMARY")) current.summary = value
    }
  }

  return events
}

export type CalendarFetch = { events: CalendarEvent[]; failed: boolean }

// Naptár lekérése időtúllépéssel. Hiba esetén failed=true — ilyenkor NEM tudjuk,
// mely napok foglaltak, és a "szabad" válasz túlfoglaláshoz vezetne.
export async function fetchCalendarICS(icsUrl: string, source: string): Promise<CalendarFetch> {
  try {
    const response = await fetch(icsUrl, {
      headers: { "User-Agent": "Deli-Terasz-Booking-System/1.0" },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 300 }, // 5 perc gyorsítótár
    })

    if (!response.ok) {
      console.error(`❌ CALENDAR - ${source} fetch failed:`, response.status)
      return { events: [], failed: true }
    }

    const events = parseICS(await response.text(), source)
    console.log(`✅ CALENDAR - ${events.length} ${source} esemény`)
    return { events, failed: false }
  } catch (error: any) {
    console.error(`❌ CALENDAR - ${source} fetch error:`, error?.message || error)
    return { events: [], failed: true }
  }
}

// Egy apartman KÜLSŐ (Booking.com + Google) foglalt időszakai
export async function getExternalBlockedDates(
  apartment: string,
): Promise<{ events: CalendarEvent[]; calendarUnavailable: boolean }> {
  const bookingUrl = BOOKING_ICS_URLS[apartment]
  const googleUrl = GOOGLE_ICS_URLS[apartment]

  const fetches: Promise<CalendarFetch>[] = []
  if (bookingUrl) fetches.push(fetchCalendarICS(bookingUrl, "booking"))
  if (googleUrl) fetches.push(fetchCalendarICS(googleUrl, "google"))

  if (fetches.length === 0) {
    return { events: [], calendarUnavailable: false }
  }

  const results = await Promise.all(fetches)
  return {
    events: results.flatMap((r) => r.events),
    calendarUnavailable: results.some((r) => r.failed),
  }
}

// Ütközik-e a kért időszak egy külső naptári foglalással?
// A dátumok félig nyílt intervallumként számítanak: [checkIn, checkOut)
// — így az ugyanaznapi ki-/bejelentkezés NEM ütközik.
export function overlapsAny(
  events: CalendarEvent[],
  checkIn: string,
  checkOut: string,
): boolean {
  return events.some((e) => checkIn < e.end && checkOut > e.start)
}
