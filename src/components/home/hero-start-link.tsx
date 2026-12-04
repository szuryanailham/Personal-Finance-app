"use client"

import Link from "next/link"
import { useGuidance } from "@/components/guidance/guidance-provider"

export function HeroStartLink({ href }: { href: string }) {
  const { promptAppInstall } = useGuidance()

  return (
    <Link
      href={href}
      onNavigate={(event) => {
        if (!window.matchMedia("(width < 768px)").matches || !promptAppInstall) return

        event.preventDefault()
        void promptAppInstall().catch(() => window.location.assign(href))
      }}
      className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#14864a] px-5 text-sm font-bold text-white hover:bg-[#10733e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14864a] sm:px-7"
    >
      Mulai Catat
    </Link>
  )
}
