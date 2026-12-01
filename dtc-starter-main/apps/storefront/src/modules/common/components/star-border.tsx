"use client"

import type { CSSProperties, ReactNode } from "react"

export default function StarBorder({
  children,
  className,
  speed = "5s",
  color = "#FEBD69",
  intensity = 1,
}: {
  children: ReactNode
  className: string
  speed?: string
  color?: string
  intensity?: number
}) {
  const style = {
    "--star-speed": speed,
    "--star-color": color,
    "--star-intensity": intensity,
  } as CSSProperties

  return (
    <span className={className} style={style}>
      {children}
      <span aria-hidden="true" className="star-border" />
    </span>
  )
}
