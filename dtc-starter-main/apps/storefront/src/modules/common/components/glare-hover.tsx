"use client"

import type { ReactNode } from "react"

export default function GlareHover({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`glare-hover ${className ?? ""}`}>{children}</div>
}
