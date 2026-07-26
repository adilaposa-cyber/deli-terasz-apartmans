import { createClient, type SupabaseClient } from "@supabase/supabase-js"

// Szerveroldali Supabase kliens (service role kulccsal).
// Ha nincsenek beállítva a környezeti változók, null-t ad vissza,
// és a tároló réteg memóriás fallbackre vált (csak fejlesztéshez!).
let cachedClient: SupabaseClient | null | undefined

export function getSupabase(): SupabaseClient | null {
  if (cachedClient !== undefined) return cachedClient

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    console.warn(
      "⚠️ SUPABASE - Nincs beállítva a SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY, memóriás tárolás aktív (a foglalások NEM maradnak meg élesben!)",
    )
    cachedClient = null
    return null
  }

  cachedClient = createClient(url, key, {
    auth: { persistSession: false },
  })
  return cachedClient
}

export function isSupabaseConfigured(): boolean {
  return getSupabase() !== null
}
