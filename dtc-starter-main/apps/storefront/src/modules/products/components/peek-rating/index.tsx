"use client"

import { Star, StarSolid } from "@medusajs/icons"
import CountUp from "@modules/common/components/count-up"
import { useState } from "react"
import styles from "./peek-rating.module.css"

const stars = [1, 2, 3, 4, 5]

export default function PeekRating({ value }: { value: number }) {
  const [hovered, setHovered] = useState(false)

  return (
    <span
      className={styles.rating}
      role="img"
      aria-label={`评分 ${value} / ${stars.length}`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
    >
      {stars.map((star) => {
        const filled = star <= value
        const Icon = filled ? StarSolid : Star

        return (
          <span key={star} className={styles.star} data-filled={filled} aria-hidden="true">
            <Icon />
          </span>
        )
      })}
      <span className={styles.tip} aria-hidden="true">
        <CountUp value={value} active={hovered} /> / {stars.length}
      </span>
    </span>
  )
}
