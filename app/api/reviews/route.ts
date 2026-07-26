import { type NextRequest, NextResponse } from "next/server"
import { writeFile, readFile } from "fs/promises"
import { existsSync } from "fs"
import path from "path"
import { getSupabase } from "@/lib/supabase"
import { checkRateLimit, getClientKey } from "@/lib/rate-limit"

export const dynamic = "force-dynamic"

interface Review {
  id: string
  name: string
  rating: number
  comment: string
  date: string
  apartment: string
  verified: boolean
}

const DEFAULT_REVIEWS: Review[] = [
  {
    id: "1",
    name: "Kovács Anna",
    rating: 5,
    comment: "Fantasztikus apartman, minden tökéletes volt! Tiszta, modern és remek helyen található.",
    date: "2024-01-15",
    apartment: "A Apartman",
    verified: true,
  },
  {
    id: "2",
    name: "Nagy Péter",
    rating: 5,
    comment: "Kiváló szolgáltatás, kedves tulajdonos. Minden igényünket kielégítette.",
    date: "2024-01-10",
    apartment: "B Apartman",
    verified: true,
  },
  {
    id: "3",
    name: "Szabó Mária",
    rating: 4,
    comment: "Nagyon jó apartman, csak a parkolás volt kicsit nehézkes. De összességében ajánlom!",
    date: "2024-01-05",
    apartment: "C Apartman",
    verified: true,
  },
  {
    id: "4",
    name: "Tóth János",
    rating: 5,
    comment: "Minden várakozásunkat felülmúlta. Tiszta, kényelmes és jó ár-érték arány.",
    date: "2023-12-28",
    apartment: "A Apartman",
    verified: true,
  },
  {
    id: "5",
    name: "Horváth Éva",
    rating: 5,
    comment: "Tökéletes választás volt! A tulajdonos nagyon segítőkész és az apartman gyönyörű.",
    date: "2023-12-20",
    apartment: "B Apartman",
    verified: true,
  },
]

const REVIEWS_FILE = path.join(process.cwd(), "data", "reviews.json")

// --- Fájl alapú fallback (csak fejlesztéshez — Vercelen a fájlrendszer nem írható!) ---

async function getReviewsFromFile(): Promise<Review[]> {
  try {
    if (!existsSync(REVIEWS_FILE)) return [...DEFAULT_REVIEWS]
    const data = await readFile(REVIEWS_FILE, "utf-8")
    return JSON.parse(data)
  } catch (error) {
    console.error("❌ REVIEWS - Error reading reviews file:", error)
    return [...DEFAULT_REVIEWS]
  }
}

async function saveReviewToFile(review: Review): Promise<void> {
  const reviews = await getReviewsFromFile()
  reviews.unshift(review)
  await writeFile(REVIEWS_FILE, JSON.stringify(reviews, null, 2), "utf-8")
}

// --- Supabase tárolás ---

function fromRow(row: any): Review {
  return {
    id: row.id,
    name: row.name,
    rating: row.rating,
    comment: row.comment,
    apartment: row.apartment,
    date: row.review_date,
    verified: row.verified,
  }
}

async function getAllReviews(): Promise<Review[]> {
  const supabase = getSupabase()
  if (!supabase) return getReviewsFromFile()

  const { data, error } = await supabase.from("reviews").select("*").order("review_date", { ascending: false })
  if (error) {
    console.error("❌ REVIEWS - Supabase error:", error.message)
    return getReviewsFromFile()
  }

  const reviews = (data || []).map(fromRow)
  // Ha az adatbázis üres, az alap értékeléseket mutatjuk
  return reviews.length > 0 ? reviews : [...DEFAULT_REVIEWS]
}

async function saveReview(review: Review): Promise<void> {
  const supabase = getSupabase()
  if (!supabase) {
    await saveReviewToFile(review)
    return
  }

  const { error } = await supabase.from("reviews").insert({
    id: review.id,
    name: review.name,
    rating: review.rating,
    comment: review.comment,
    apartment: review.apartment,
    review_date: review.date,
    verified: review.verified,
  })
  if (error) {
    throw new Error(`Supabase mentési hiba: ${error.message}`)
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const apartment = searchParams.get("apartment")
    const limit = Number.parseInt(searchParams.get("limit") || "50")

    const allReviews = await getAllReviews()
    let filteredReviews = allReviews

    if (apartment) {
      filteredReviews = allReviews.filter((review) => review.apartment.toLowerCase().includes(apartment.toLowerCase()))
    }

    filteredReviews.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    const limitedReviews = filteredReviews.slice(0, limit)

    const averageRating =
      filteredReviews.length > 0
        ? filteredReviews.reduce((sum, review) => sum + review.rating, 0) / filteredReviews.length
        : 0

    return NextResponse.json({
      success: true,
      reviews: limitedReviews,
      totalReviews: filteredReviews.length,
      averageRating: Math.round(averageRating * 10) / 10,
    })
  } catch (error) {
    console.error("❌ REVIEWS - Fetch error:", error)
    return NextResponse.json(
      { success: false, message: "Hiba történt az értékelések lekérdezése során" },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // 🔒 Kérés-korlátozás: 3 értékelés / óra / IP
    const rl = checkRateLimit(`review:${getClientKey(request)}`, 3, 60 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, message: "Túl sok értékelés-küldés. Kérjük próbálja újra később!" },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
      )
    }

    const body = await request.json()
    // 🍯 Bot-csapda
    if (body.website) {
      return NextResponse.json({ success: false, message: "Érvénytelen kérés" }, { status: 400 })
    }
    const { name, email, rating, comment, apartment, bookingId } = body

    console.log("📝 REVIEWS - New review submission:", { name, apartment, rating })

    if (!name || !email || !rating || !comment || !apartment) {
      return NextResponse.json({ success: false, message: "Minden mező kitöltése kötelező" }, { status: 400 })
    }

    if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(String(email).trim())) {
      return NextResponse.json({ success: false, message: "Érvénytelen e-mail cím" }, { status: 400 })
    }

    const numericRating = Number(rating)
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return NextResponse.json({ success: false, message: "Az értékelés 1 és 5 között lehet" }, { status: 400 })
    }

    const newReview: Review = {
      id: Date.now().toString(),
      name: String(name).trim().slice(0, 100),
      rating: numericRating,
      comment: String(comment).trim().slice(0, 2000),
      apartment: String(apartment).trim().slice(0, 50),
      date: new Date().toISOString().split("T")[0],
      verified: !!bookingId,
    }

    await saveReview(newReview)
    console.log("✅ REVIEWS - Review saved:", newReview.id)

    return NextResponse.json({
      success: true,
      review: newReview,
      message: "Értékelés sikeresen elküldve",
    })
  } catch (error) {
    console.error("❌ REVIEWS - Submission error:", error)
    return NextResponse.json(
      { success: false, message: "Hiba történt az értékelés elküldése során" },
      { status: 500 },
    )
  }
}
