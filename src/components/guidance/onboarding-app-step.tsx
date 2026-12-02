"use client"

import Image from "next/image"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useGuidance } from "@/components/guidance/guidance-provider"

function getPermission() {
  return typeof Notification === "undefined" ? "unavailable" : Notification.permission
}

export function OnboardingAppStep({ onContinue }: { onContinue: () => void }) {
  const { promptAppInstall } = useGuidance()
  const [installStatus, setInstallStatus] = useState<"idle" | "pending" | "accepted" | "error">("idle")
  const [permission, setPermission] = useState(getPermission)
  const [requesting, setRequesting] = useState(false)
  const [permissionError, setPermissionError] = useState(false)

  async function installApp() {
    if (!promptAppInstall) return
    setInstallStatus("pending")
    try {
      const { outcome } = await promptAppInstall()
      setInstallStatus(outcome === "accepted" ? "accepted" : "idle")
    } catch {
      setInstallStatus("error")
    }
  }

  async function requestPermission() {
    setRequesting(true)
    setPermissionError(false)
    try {
      setPermission(await Notification.requestPermission())
    } catch {
      setPermissionError(true)
    } finally {
      setRequesting(false)
    }
  }

  return (
    <>
      <DialogHeader>
        <Image
          src="/pwa/icon-192.webp"
          alt=""
          width={56}
          height={56}
          className="mb-2 self-center rounded-xl sm:self-start"
          unoptimized
        />
        <DialogTitle className="text-2xl font-bold">Bawa Artoku ke HP-mu</DialogTitle>
        <DialogDescription>Pasang Artoku di layar utama agar lebih mudah dibuka saat mau mencatat.</DialogDescription>
      </DialogHeader>
      {promptAppInstall && installStatus !== "pending" && installStatus !== "accepted" && (
        <Button type="button" variant="outline" onClick={() => void installApp()} className="min-h-11 w-full">
          Pasang Artoku
        </Button>
      )}
      {installStatus === "error" && <p role="status">Dialog pemasangan gagal dibuka.</p>}
      {!promptAppInstall && installStatus !== "pending" && installStatus !== "accepted" && (
        <details className="rounded-xl border p-3">
          <summary className="cursor-pointer font-semibold">Cara pasang Artoku</summary>
          <ul className="mt-2 space-y-2 text-muted-foreground">
            <li><strong>Android</strong> — Buka menu Chrome, lalu pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.</li>
            <li><strong>iPhone</strong> — Buka Artoku di Safari, ketuk <strong>Bagikan</strong>, lalu pilih <strong>Tambah ke Layar Utama</strong>.</li>
          </ul>
        </details>
      )}
      <div className="space-y-2">
        <h3 className="font-semibold">Notifikasi Artoku</h3>
        <div aria-live="polite" className="text-muted-foreground">
          {permission === "granted" && <p>Izin notifikasi sudah diberikan.</p>}
          {permission === "denied" && <p>Notifikasi diblokir. Kamu bisa mengubah izinnya di pengaturan browser.</p>}
          {permission === "unavailable" && <p>Izin notifikasi belum tersedia di sini. Di iPhone, buka Artoku dari layar utama setelah memasangnya.</p>}
          {permissionError && <p>Permintaan izin gagal. Kamu bisa mencoba lagi atau melewati langkah ini.</p>}
        </div>
        {permission === "default" && (
          <Button type="button" variant="outline" disabled={requesting} onClick={() => void requestPermission()} className="min-h-11 w-full">
            {requesting ? "Meminta izin…" : "Izinkan Notifikasi"}
          </Button>
        )}
      </div>
      <Button type="button" onClick={onContinue} className="min-h-12 w-full bg-[#14864A] text-white hover:bg-[#10733e]">
        {permission === "granted" || installStatus === "accepted" ? "Lanjut" : "Lewati"}
      </Button>
    </>
  )
}
