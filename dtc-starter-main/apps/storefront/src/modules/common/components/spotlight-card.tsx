"use client"

import type { ComponentPropsWithoutRef } from "react"

export default function SpotlightCard({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"article">) {
  return (
    <article
      {...props}
      className={`spotlight-card ${className ?? ""}`}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return
        const card = event.currentTarget
        const bounds = card.getBoundingClientRect()
        card.style.setProperty("--mouse-x", `${event.clientX - bounds.left}px`)
        card.style.setProperty("--mouse-y", `${event.clientY - bounds.top}px`)
        card.dataset.spotlightActive = "true"
      }}
      onPointerLeave={(event) => {
        delete event.currentTarget.dataset.spotlightActive
      }}
    >
      {children}
    </article>
  )
}
