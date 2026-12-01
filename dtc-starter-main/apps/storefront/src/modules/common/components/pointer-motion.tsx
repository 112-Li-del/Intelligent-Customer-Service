"use client"

import type { ReactNode } from "react"

export default function PointerMotion({
  children,
  className,
  effect,
}: {
  children: ReactNode
  className?: string
  effect: "magnet" | "tilt"
}) {
  return (
    <div
      className={`pointer-motion ${className ?? ""}`}
      data-pointer-motion={effect}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return
        const target = event.currentTarget
        const { left, top, width, height } = target.getBoundingClientRect()
        const x = (event.clientX - left) / width * 2 - 1
        const y = (event.clientY - top) / height * 2 - 1
        target.style.setProperty("--pointer-x", String(Math.max(-1, Math.min(1, x))))
        target.style.setProperty("--pointer-y", String(Math.max(-1, Math.min(1, y))))
      }}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty("--pointer-x")
        currentTarget.style.removeProperty("--pointer-y")
      }}
    >
      <div className="pointer-motion-content">{children}</div>
    </div>
  )
}
