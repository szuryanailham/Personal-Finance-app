"use client"

import Image from "next/image"
import { useGuidance } from "@/components/guidance/guidance-provider"
import financeMap from "@/components/images/illustrations/peta-keuangan.svg"
import { Button } from "@/components/ui/button"

export default function FinancialMapPage() {
  const { startTutorial, busy } = useGuidance()

  return (
    <main aria-labelledby="financial-map-title" className="flex h-dvh flex-col items-center gap-3 bg-[#F3FAF5] px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <h1 id="financial-map-title" className="sr-only">Peta Keuangan</h1>
      <div className="relative min-h-0 w-full max-w-[360px] flex-1">
        <Image
          src={financeMap}
          alt="Enam tahap perjalanan keuangan: catat transaksi, atur anggaran, dana darurat, menabung, investasi, dan bebas finansial."
          fill
          unoptimized
          loading="eager"
          className="object-contain"
        />
      </div>
      <Button
        type="button"
        disabled={busy}
        onClick={() => startTutorial("firstTransaction")}
        className="h-12 w-full max-w-[360px] shrink-0 rounded-xl bg-[#14864A] text-base font-semibold text-white hover:bg-[#10733e]"
      >
        Lanjut
      </Button>
    </main>
  )
}
