import Image from "next/image"
import { PWA_THEME_COLOR } from "@/lib/pwa"

export function PwaSplash() {
  return (
    <div
      role="status"
      className="grid min-h-dvh place-items-center px-6 text-center text-white"
      style={{ backgroundColor: PWA_THEME_COLOR }}
    >
      <div className="flex flex-col items-center">
        <Image src="/pwa/icon-192.webp" alt="" width={192} height={192} loading="eager" unoptimized className="size-36 rounded-[2rem] shadow-xl shadow-green-950/20 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-500" />
        <p className="mt-4 text-4xl font-black tracking-tight">Artoku</p>
        <div aria-hidden="true" className="mt-6 h-1.5 w-36 overflow-hidden rounded-full bg-white/25">
          <div className="mx-auto h-full w-1/2 rounded-full bg-white motion-safe:animate-pulse" />
        </div>
        <p className="mt-3 text-sm font-semibold">Menyiapkan catatanmu…</p>
      </div>
    </div>
  )
}
