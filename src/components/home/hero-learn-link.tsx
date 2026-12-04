"use client"

import type { MouseEvent } from "react"
import { useGuidance } from "@/components/guidance/guidance-provider"

const SIGN_UP_URL = "https://www.myartoku.com/sign-up"

export function HeroLearnLink() {
  const { promptAppInstall } = useGuidance()

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (!window.matchMedia("(width < 768px)").matches || !promptAppInstall) return

    event.preventDefault()
    void promptAppInstall().catch(() => window.location.assign(SIGN_UP_URL))
  }

  return (
    <a
      href={SIGN_UP_URL}
      onClick={handleClick}
      className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#14864a] bg-white px-5 text-sm font-bold text-[#0d4f30] hover:bg-[#ddf5e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14864a] sm:px-7"
    >
      Mulai Belajar
    </a>
  )
}
