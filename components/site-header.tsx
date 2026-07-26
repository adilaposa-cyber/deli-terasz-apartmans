"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LanguageSelector } from "@/components/language-selector"
import { useLanguage } from "@/lib/language-context"

// Közös fejléc az összes aloldalhoz: teljes navigáció asztali gépen,
// hamburger menü mobilon. (Korábban az aloldalakon csak egy "Vissza" gomb volt.)
export function SiteHeader() {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/apartmanok", label: t("nav.apartments") },
    { href: "/szolgaltatasok", label: t("nav.services") },
    { href: "/galeria", label: t("nav.gallery") },
    { href: "/ertekeles", label: t("nav.reviews") },
    { href: "/gyik", label: t("nav.faq") },
    { href: "/kapcsolat", label: t("nav.contact") },
  ]

  return (
    <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center space-x-2 shrink-0">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">DT</span>
            </div>
            <span className="font-bold text-lg sm:text-xl text-gray-900 whitespace-nowrap">
              Déli Terasz Apartmanok
            </span>
          </Link>

          <nav className="hidden lg:flex items-center space-x-6">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-gray-700 hover:text-blue-600 transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            <LanguageSelector />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="lg:hidden p-2 text-gray-700 hover:text-blue-600 transition-colors"
              aria-label={open ? "Menü bezárása" : "Menü megnyitása"}
              aria-expanded={open}
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            <Button asChild className="bg-blue-600 hover:bg-blue-700">
              <Link href="/foglalas">{t("nav.booking")}</Link>
            </Button>
          </div>
        </div>

        {open && (
          <nav className="lg:hidden mt-4 pb-2 border-t pt-3 animate-fade-in-up">
            <div className="flex flex-col space-y-1">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="px-2 py-2.5 rounded-md text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}

export default SiteHeader
