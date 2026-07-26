/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // A stílusellenőrzés nem állítja meg a deployt (a típusellenőrzés viszont igen)
    ignoreDuringBuilds: true,
  },
  typescript: {
    // ✅ A típushibák MEGÁLLÍTJÁK a buildet — így elgépelés nem kerülhet élesbe.
    // (A projekt jelenleg nulla típushibás.)
    ignoreBuildErrors: false,
  },
  images: {
    // Minden kép a saját /public mappánkból jön, külső forrás nincs engedélyezve.
    // A képek már webre optimalizáltak (max 1920px, ~200 KB), ezért nincs
    // szükség a Vercel képoptimalizálóra (így nem fogy a havi kvóta sem).
    unoptimized: true,
  },

  // 🔒 Biztonsági fejlécek — minden válaszra érvényesek
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Az oldal nem ágyazható be idegen keretbe (clickjacking elleni védelem)
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // A böngésző ne "találgassa" a fájltípust (MIME-sniffing elleni védelem)
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Külső oldalra navigáláskor ne szivárogjon ki a teljes URL
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Nem kérünk kamerát/mikrofont/helymeghatározást — tiltjuk is
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          // HTTPS kikényszerítése egy évre (a Vercel HTTPS-t szolgál ki)
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          // Tartalmi forrás-szabályzat: csak saját + a fizetési szolgáltatók
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // A Next.js futásidejű kódja inline scriptet igényel
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://www.googletagmanager.com https://www.google-analytics.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://www.google-analytics.com",
              "font-src 'self' data:",
              // API-hívások: saját + Stripe + SimplePay + Analytics
              "connect-src 'self' https://api.stripe.com https://www.google-analytics.com https://*.supabase.co",
              // Beágyazható keretek: Stripe fizetés + Google Térkép
              "frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://www.google.com https://maps.google.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://secure.simplepay.hu https://sandbox.simplepay.hu",
              "frame-ancestors 'self'",
              "upgrade-insecure-requests",
            ].join("; "),
          },
        ],
      },
    ]
  },
}

export default nextConfig
