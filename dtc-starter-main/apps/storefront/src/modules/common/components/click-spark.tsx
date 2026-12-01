"use client"

import { useRef, type MouseEvent, type ReactNode } from "react"

const particleCount = 7
const duration = 320

export default function ClickSpark({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const layer = useRef<HTMLSpanElement>(null)

  function spark(event: MouseEvent<HTMLSpanElement>) {
    const button = (event.target as Element).closest("button")
    const overlay = layer.current
    if (
      !overlay ||
      !button ||
      !event.currentTarget.contains(button) ||
      button.matches(':disabled, [aria-disabled="true"]') ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return

    const bounds = overlay.getBoundingClientRect()
    const buttonBounds = button.getBoundingClientRect()
    // Keyboard and assistive technology clicks have no pointer origin.
    const x = event.detail > 0 ? event.clientX : buttonBounds.left + buttonBounds.width / 2
    const y = event.detail > 0 ? event.clientY : buttonBounds.top + buttonBounds.height / 2

    const burst = document.createElement("span")
    burst.className = "click-spark-burst"
    burst.style.left = `${x - bounds.left}px`
    burst.style.top = `${y - bounds.top}px`
    overlay.append(burst)

    const animations = Array.from({ length: particleCount }, (_, index) => {
      const angle = index * 360 / particleCount
      const distance = index % 2 === 0 ? 20 : 14
      const particle = document.createElement("span")
      particle.className = "click-spark-particle"
      burst.append(particle)
      return particle.animate(
        [
          { transform: `rotate(${angle}deg) translateX(2px) scale(1)`, opacity: 1 },
          { transform: `rotate(${angle}deg) translateX(${distance}px) scale(0.35)`, opacity: 0 },
        ],
        { duration, easing: "ease-out", fill: "forwards" }
      ).finished
    })

    void Promise.allSettled(animations).then(() => burst.remove())
  }

  return (
    <span className={`relative block ${className ?? ""}`} onClickCapture={spark}>
      {children}
      <span ref={layer} aria-hidden="true" className="click-spark-layer" />
    </span>
  )
}
