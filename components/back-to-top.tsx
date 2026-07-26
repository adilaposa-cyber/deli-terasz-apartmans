"use client"

import { useEffect, useState } from "react"
import { ArrowUp } from "lucide-react"

// "Vissza a tetejére" gomb — hosszú oldalakon (galéria, apartmanok) segít.
// A chatbot buborékja jobb alul van, ezért ez fölé kerül.
export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setVisible(window.scrollY > 800)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    update()
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Vissza az oldal tetejére"
      className="fixed bottom-24 right-6 z-40 h-11 w-11 rounded-full bg-white/90 backdrop-blur shadow-lg border border-gray-200 text-gray-700 hover:bg-white hover:text-blue-600 transition-all hover:-translate-y-0.5 flex items-center justify-center"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  )
}

export default BackToTop
