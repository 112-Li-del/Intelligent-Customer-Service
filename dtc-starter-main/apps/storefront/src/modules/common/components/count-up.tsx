"use client"

import { useEffect, useRef } from "react"

export default function CountUp({ value, active }: { value: number; active: boolean }) {
  const output = useRef<HTMLSpanElement>(null)
  const target = String(value)

  useEffect(() => {
    const element = output.current
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    if (!element || !active || preference.matches) return

    const digits = target.split(".")[1]?.length ?? 0
    const start = performance.now()
    const duration = 380
    let frame: number

    function render(now: number) {
      if (!element) return
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      element.textContent = (value * eased).toFixed(digits)
      if (progress < 1) frame = requestAnimationFrame(render)
    }

    const finish = () => {
      cancelAnimationFrame(frame)
      element.textContent = target
    }
    element.textContent = (0).toFixed(digits)
    frame = requestAnimationFrame(render)
    preference.addEventListener("change", finish)

    return () => {
      finish()
      preference.removeEventListener("change", finish)
    }
  }, [active, target, value])

  return <span ref={output} className="tabular-nums">{target}</span>
}
