"use client"

import Link from "next/link"
import { useRef, useState, type ReactNode } from "react"
import { useGuidance } from "@/components/guidance/guidance-provider"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"

export function StartLink({ href, className, children, useNativePrompt = false }: {
  href: string
  className: string
  children: ReactNode
  useNativePrompt?: boolean
}) {
  const { promptAppInstall } = useGuidance()
  const [showInstallGuide, setShowInstallGuide] = useState(false)
  const linkRef = useRef<HTMLAnchorElement>(null)

  return (
    <Dialog open={showInstallGuide} onOpenChange={setShowInstallGuide}>
      <Link
        ref={linkRef}
        href={href}
        className={className}
        onNavigate={(event) => {
          const browser = navigator as Navigator & { standalone?: boolean }
          const isIPhone = /iPhone/.test(browser.userAgent)
          if (isIPhone && !browser.standalone && !window.matchMedia("(display-mode: standalone)").matches) {
            event.preventDefault()
            setShowInstallGuide(true)
            return
          }

          if (!useNativePrompt || !window.matchMedia("(width < 768px)").matches || !promptAppInstall) return

          event.preventDefault()
          void promptAppInstall().catch(() => window.location.assign(href))
        }}
      >
        {children}
      </Link>
      <DialogContent finalFocus={linkRef} showCloseButton={false}>
        <DialogTitle>Pasang Artoku di iPhone</DialogTitle>
        <DialogDescription>Tambahkan Artoku ke Layar Utama agar bisa dibuka seperti aplikasi.</DialogDescription>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Buka halaman ini di Safari, lalu ketuk <strong>Bagikan</strong>.</li>
          <li>Pilih <strong>Tambahkan ke Layar Utama</strong>.</li>
          <li>Aktifkan <strong>Buka sebagai App Web</strong> jika tersedia, lalu ketuk <strong>Tambah</strong>.</li>
        </ol>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={href}
            onNavigate={() => setShowInstallGuide(false)}
            className="inline-flex min-h-11 items-center rounded-full bg-[#14864a] px-4 font-semibold text-white hover:bg-[#10733e]"
          >
            Lanjut di browser
          </Link>
          <button type="button" onClick={() => setShowInstallGuide(false)} className="min-h-11 px-2 font-medium underline">
            Tutup panduan
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function HeroStartLink({ href }: { href: string }) {
  return (
    <StartLink
      href={href}
      useNativePrompt
      className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#14864a] px-5 text-sm font-bold text-white hover:bg-[#10733e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14864a] sm:px-7"
    >
      Mulai Catat
    </StartLink>
  )
}
