"use client"

import { useCallback, useRef } from "react"
import useMotionOnView from "@lib/hooks/use-motion-on-view"

const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

export default function DecryptedText({ text }: { text: string }) {
  const caption = useRef<HTMLSpanElement>(null)
  const play = useCallback((element: HTMLElement) => {
    const frames = 6
    let frame = 0
    const characters = Array.from(text)

    const finish = () => {
      window.clearInterval(timer)
      element.textContent = text
    }
    const timer = window.setInterval(() => {
      if (++frame === frames) {
        finish()
        return
      }
      const revealed = Math.floor(characters.length * frame / frames)
      element.textContent = characters.map((character, index) =>
        index < revealed || /\s/.test(character)
          ? character
          : glyphs[Math.floor(Math.random() * glyphs.length)]
      ).join("")
    }, 42)
    return finish
  }, [text])
  useMotionOnView(caption, play)

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={caption} aria-hidden="true" className="font-mono">{text}</span>
    </>
  )
}
