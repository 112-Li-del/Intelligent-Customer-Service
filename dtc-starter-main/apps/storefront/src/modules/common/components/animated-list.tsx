"use client"

import { Children, type ComponentPropsWithoutRef } from "react"

type AnimatedListProps = ComponentPropsWithoutRef<"div"> & {
  animate?: boolean
  itemClassName?: string
  staggerDelay?: number
}

export default function AnimatedList({
  children,
  animate = true,
  itemClassName,
  staggerDelay = 50,
  ...props
}: AnimatedListProps) {
  return (
    <div {...props}>
      {Children.map(children, (child, index) => (
        <div
          className={[
            itemClassName,
            animate && "motion-safe:animate-staggered-item",
          ].filter(Boolean).join(" ")}
          style={animate ? { animationDelay: `${index * staggerDelay}ms` } : undefined}
        >
          {child}
        </div>
      ))}
    </div>
  )
}
