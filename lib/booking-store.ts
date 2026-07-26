import { randomBytes } from "crypto"
import { getSupabase } from "./supabase"

export type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED"

export interface Booking {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  checkIn: string // YYYY-MM-DD
  checkOut: string // YYYY-MM-DD
  apartment: string
  guests: number
  message: string
  totalPrice: number
  status: BookingStatus
  createdAt: string
  paymentId?: string
}

// Memóriás fallback (csak fejlesztéshez — élesben Supabase kell!)
const memoryBookings: Booking[] = []

const TABLE = "bookings"

// Meddig tartsuk fenn ("puha zárolás") egy fizetetlen (PENDING) foglalás dátumait.
// Ennyi idő után az elhagyott foglalás már NEM blokkolja a naptárt.
const PENDING_HOLD_MS = 60 * 60 * 1000 // 60 perc

// Speciális hiba, amit a POST 409-re fordít (dátumütközés a DB-constraintből)
export class BookingOverlapError extends Error {
  constructor() {
    super("OVERLAP")
    this.name = "BookingOverlapError"
  }
}

// Egy foglalás blokkolja-e a naptárt? CONFIRMED mindig; PENDING csak ha friss.
function isBlocking(b: Booking): boolean {
  if (b.status === "CONFIRMED") return true
  if (b.status === "PENDING") {
    return Date.now() - new Date(b.createdAt).getTime() < PENDING_HOLD_MS
  }
  return false
}

// Supabase sor -> Booking objektum
function fromRow(row: any): Booking {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    checkIn: row.check_in,
    checkOut: row.check_out,
    apartment: row.apartment,
    guests: row.guests,
    message: row.message || "",
    totalPrice: row.total_price,
    status: row.status,
    createdAt: row.created_at,
    paymentId: row.payment_id || undefined,
  }
}

function toRow(booking: Booking) {
  return {
    id: booking.id,
    first_name: booking.firstName,
    last_name: booking.lastName,
    email: booking.email,
    phone: booking.phone,
    check_in: booking.checkIn,
    check_out: booking.checkOut,
    apartment: booking.apartment,
    guests: booking.guests,
    message: booking.message,
    total_price: booking.totalPrice,
    status: booking.status,
    created_at: booking.createdAt,
    payment_id: booking.paymentId ?? null,
  }
}

export function generateBookingId(): string {
  // Nem kitalálható azonosító: BK-<idő>-<véletlen>
  return `BK-${Date.now()}-${randomBytes(4).toString("hex").toUpperCase()}`
}

export async function saveBooking(booking: Booking): Promise<Booking> {
  const supabase = getSupabase()
  if (!supabase) {
    memoryBookings.push(booking)
    return booking
  }

  const { error } = await supabase.from(TABLE).insert(toRow(booking))
  if (error) {
    // 23P01 = exclusion_violation (dátumütközés a DB-constraintből), 23505 = unique_violation
    if (error.code === "23P01" || error.code === "23505") {
      throw new BookingOverlapError()
    }
    throw new Error(`Supabase mentési hiba: ${error.message}`)
  }
  return booking
}

export async function getBookingById(id: string): Promise<Booking | null> {
  const supabase = getSupabase()
  if (!supabase) {
    return memoryBookings.find((b) => b.id === id) || null
  }

  const { data, error } = await supabase.from(TABLE).select("*").eq("id", id).maybeSingle()
  if (error) {
    throw new Error(`Supabase lekérdezési hiba: ${error.message}`)
  }
  return data ? fromRow(data) : null
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
  paymentId?: string,
): Promise<Booking | null> {
  const supabase = getSupabase()
  if (!supabase) {
    const booking = memoryBookings.find((b) => b.id === id)
    if (!booking) return null
    booking.status = status
    if (paymentId) booking.paymentId = paymentId
    return booking
  }

  const update: Record<string, unknown> = { status }
  if (paymentId) update.payment_id = paymentId

  const { data, error } = await supabase.from(TABLE).update(update).eq("id", id).select("*").maybeSingle()
  if (error) {
    throw new Error(`Supabase frissítési hiba: ${error.message}`)
  }
  return data ? fromRow(data) : null
}

// Atomi megerősítés: CSAK akkor állítja CONFIRMED-re, ha még nem az.
// Így a párhuzamos megerősítés (pl. IPN + visszairányítás egyszerre) nem küld dupla emailt.
// transitioned=true csak annál a hívásnál, amelyik ténylegesen végrehajtotta a váltást.
export async function confirmBooking(
  id: string,
  paymentId: string,
): Promise<{ booking: Booking | null; transitioned: boolean }> {
  const supabase = getSupabase()
  if (!supabase) {
    const booking = memoryBookings.find((b) => b.id === id)
    if (!booking) return { booking: null, transitioned: false }
    if (booking.status === "CONFIRMED") return { booking, transitioned: false }
    booking.status = "CONFIRMED"
    booking.paymentId = paymentId
    return { booking, transitioned: true }
  }

  // Feltételes update: csak ha a státusz még NEM CONFIRMED (atomi a DB-ben)
  const { data, error } = await supabase
    .from(TABLE)
    .update({ status: "CONFIRMED", payment_id: paymentId })
    .eq("id", id)
    .neq("status", "CONFIRMED")
    .select("*")
    .maybeSingle()

  if (error) {
    // Ha a megerősítés dátumütközésbe fut (két PENDING ugyanarra a dátumra, a másik már fizetett)
    if (error.code === "23P01" || error.code === "23505") {
      throw new BookingOverlapError()
    }
    throw new Error(`Supabase megerősítési hiba: ${error.message}`)
  }

  if (data) {
    return { booking: fromRow(data), transitioned: true }
  }
  // Nem történt váltás → vagy nincs ilyen foglalás, vagy már CONFIRMED volt: lekérjük az aktuálisat
  const current = await getBookingById(id)
  return { booking: current, transitioned: false }
}

// Aktív (nem törölt) foglalások egy apartmanhoz — naptár-blokkoláshoz
export async function getActiveBookingsForApartment(
  apartmentId: string,
): Promise<Array<{ start: string; end: string; summary: string; source: string }>> {
  const supabase = getSupabase()

  let bookings: Booking[]
  if (!supabase) {
    bookings = memoryBookings.filter((b) => b.apartment === apartmentId)
  } else {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("apartment", apartmentId)
      .neq("status", "CANCELLED")
    if (error) {
      console.error("❌ BOOKING STORE - Supabase lekérdezési hiba:", error.message)
      return []
    }
    bookings = (data || []).map(fromRow)
  }

  // Csak a ténylegesen blokkoló foglalások: CONFIRMED, vagy friss (fizetés alatt álló) PENDING.
  // Az elhagyott, régi PENDING foglalások NEM blokkolják a naptárt.
  return bookings
    .filter(isBlocking)
    .map((b) => ({
      start: b.checkIn,
      end: b.checkOut,
      summary: "Foglalt",
      source: "local",
    }))
}

// Átfedés-ellenőrzés: van-e ütköző aktív foglalás az adott időszakra
export async function hasOverlappingBooking(
  apartmentId: string,
  checkIn: string,
  checkOut: string,
): Promise<boolean> {
  const existing = await getActiveBookingsForApartment(apartmentId)
  return existing.some((b) => checkIn < b.end && checkOut > b.start)
}
