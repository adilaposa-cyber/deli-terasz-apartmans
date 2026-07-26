"use client"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { translations, type Language } from "./translations"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("hu")

  useEffect(() => {
    const valid = ["hu", "en", "de", "nl"]
    // 1) URL ?lang=xx paraméter elsőbbséget élvez (megosztható lokalizált linkek)
    const urlLang = new URLSearchParams(window.location.search).get("lang")
    if (urlLang && valid.includes(urlLang)) {
      setLanguageState(urlLang as Language)
      try {
        localStorage.setItem("language", urlLang)
      } catch {}
      return
    }
    // 2) Korábban mentett nyelv
    try {
      const saved = localStorage.getItem("language") as Language
      if (saved && valid.includes(saved)) {
        setLanguageState(saved)
        return
      }
    } catch {}
    // 3) Böngésző nyelve (első látogatáskor)
    const browser = navigator.language?.slice(0, 2)
    if (browser && valid.includes(browser)) {
      setLanguageState(browser as Language)
    }
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    try {
      localStorage.setItem("language", lang)
    } catch {}
    // A <html lang> attribútum frissítése (SEO + akadálymentesség)
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang
    }
  }

  const t = (key: string): string => {
    const keys = key.split(".")
    let value: any = translations[language]

    for (const k of keys) {
      value = value?.[k]
    }

    return value || key
  }

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
