"use client"

import { useRef, type ComponentPropsWithoutRef } from "react"
import useMotionOnView from "@lib/hooks/use-motion-on-view"

function reveal(element: HTMLElement) {
  if (!element.matches(":focus-within")) element.dataset.revealed = "true"
}

export default function FadeContent({
  className,
  ...props
}: ComponentPropsWithoutRef<"section">) {
  const section = useRef<HTMLElement>(null)
  useMotionOnView(section, reveal)
  return <section {...props} ref={section} className={`fade-content ${className ?? ""}`} />
}
