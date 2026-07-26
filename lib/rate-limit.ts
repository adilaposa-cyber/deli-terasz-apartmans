import type { NextRequest } from "next/server"

// Egyszerű, memóriában tárolt kérés-korlátozás.
// Célja a visszaélés (spam-foglalás, értékelés-özön) fékezése.
// Megjegyzés: szerverpéldányonként külön számol — a Vercel több példányt is
// indíthat, de a szórakozásból/rosszindulatból jövő tömeges kéréseket így is
// hatékonyan lefékezi, külső szolgáltatás nélkül.

type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()

// Rendszeres takarítás, hogy a memória ne nőjön korlátlanul
let lastCleanup = Date.now()
function cleanup(now: number) {
  if (now - lastCleanup < 60_000) return
  lastCleanup = now
  for (const [key, b] of buckets) {
    if (b.resetAt <= now) buckets.delete(key)
  }
}

// A kérés forrásának azonosítása (Vercel a valós IP-t az x-forwarded-for-ban küldi)
export function getClientKey(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for")
  const ip = fwd ? fwd.split(",")[0].trim() : request.headers.get("x-real-ip") || "ismeretlen"
  return ip
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSec: number
}

/**
 * Kérés-korlátozás ellenőrzése.
 * @param key   azonosító (pl. "booking:1.2.3.4")
 * @param limit hány kérés engedélyezett az időablakban
 * @param windowMs az időablak hossza ezredmásodpercben
 */
export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()
  cleanup(now)

  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: limit - 1, retryAfterSec: 0 }
  }

  if (bucket.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    }
  }

  bucket.count++
  return { allowed: true, remaining: limit - bucket.count, retryAfterSec: 0 }
}
