"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/language-context"

const CONSENT_KEY = "cookie-consent" // "accepted" | "declined"
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

// Google Analytics betöltése — CSAK beleegyezés után (GDPR)
function loadGoogleAnalytics() {
  if (!GA_ID || document.getElementById("ga-script")) return

  const script = document.createElement("script")
  script.id = "ga-script"
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(script)

  const w = window as any
  w.dataLayer = w.dataLayer || []
  function gtag(...args: any[]) {
    w.dataLayer.push(args)
  }
  w.gtag = gtag
  gtag("js", new Date())
  gtag("config", GA_ID, { anonymize_ip: true })
}

export function CookieConsent() {
  const { t } = useLanguage()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem(CONSENT_KEY)
    if (consent === "accepted") {
      loadGoogleAnalytics()
    } else if (!consent) {
      setVisible(true)
    }
  }, [])

  const accept = () => {
    localStorage.setItem(CONSENT_KEY, "accepted")
    setVisible(false)
    loadGoogleAnalytics()
  }

  const decline = () => {
    localStorage.setItem(CONSENT_KEY, "declined")
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 inset-x-0 z-[60] bg-gray-900 text-white p-4 shadow-2xl">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center gap-4">
        <p className="text-sm flex-1">
          {t("cookie.text")}{" "}
          <Link href="/adatvedelmi-tajekoztato" className="underline hover:text-gray-300">
            {t("cookie.privacyLink")}
          </Link>
        </p>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={decline} className="bg-transparent text-white border-gray-500 hover:bg-gray-800 hover:text-white">
            {t("cookie.decline")}
          </Button>
          <Button size="sm" onClick={accept} className="bg-blue-600 hover:bg-blue-700">
            {t("cookie.accept")}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default CookieConsent
