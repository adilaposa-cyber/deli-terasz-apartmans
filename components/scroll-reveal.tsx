"use client"

import { useEffect, useRef, type ReactNode } from "react"

interface ScrollRevealProps {
  children: ReactNode
  /** Késleltetés ms-ban (lépcsőzetes megjelenéshez) */
  delay?: number
  className?: string
}

// Görgetésre előtűnő blokk: amikor a viewportba ér, megkapja a .revealed osztályt.
// A tényleges animációt a globals.css .reveal / .revealed szabályai adják.
export function ScrollReveal({ children, delay = 0, className = "" }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    // Ha nincs IntersectionObserver (nagyon régi böngésző), mutassuk azonnal
    if (typeof IntersectionObserver === "undefined") {
      element.classList.add("revealed")
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed")
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal ${className}`} style={{ ["--reveal-delay" as any]: `${delay}ms` }}>
      {children}
    </div>
  )
}

export default ScrollReveal
