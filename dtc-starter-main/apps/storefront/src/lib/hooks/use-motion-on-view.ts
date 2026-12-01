"use client"

import { useEffect, type RefObject } from "react"

export default function useMotionOnView(
  ref: RefObject<HTMLElement | null>,
  play: (element: HTMLElement) => void | (() => void)
) {
  useEffect(() => {
    const element = ref.current
    if (!element || !("IntersectionObserver" in window)) return

    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    if (preference.matches) return

    let stop: ReturnType<typeof play>
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || preference.matches) return
      observer.disconnect()
      stop = play(element)
    }, { threshold: 0.12 })
    observer.observe(element)

    const onPreferenceChange = () => {
      if (preference.matches) {
        observer.disconnect()
        stop?.()
      }
    }
    preference.addEventListener("change", onPreferenceChange)
    return () => {
      observer.disconnect()
      stop?.()
      preference.removeEventListener("change", onPreferenceChange)
    }
  }, [play, ref])
}
