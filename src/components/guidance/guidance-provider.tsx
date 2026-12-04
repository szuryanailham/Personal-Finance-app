"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"
import { getSessionToken } from "@/lib/auth"
import { completeGuidance, fetchGuidanceStatus } from "@/lib/api/guidance"
import { getTutorial, type TutorialId } from "@/lib/guidance/tutorials"
import { createTutorialRunner } from "@/lib/guidance/runner"
import { Spinner } from "@/components/ui/spinner"

const APP_PATHS = ["/dashboard/overview", "/category", "/transaction", "/analysis", "/calender", "/summary", "/import", "/export", "/settings", "/guidance"]
export const isGuidanceAppPath = (path: string) => APP_PATHS.some((base) => path === base || path.startsWith(`${base}/`))

interface InstallPromptEvent extends Event {
  prompt(): Promise<{ outcome: "accepted" | "dismissed" }>
}

const GuidanceContext = createContext<{
  startTutorial: (id: TutorialId) => void
  busy: boolean
  setActionOpen: (target: string, open: boolean) => void
  completeAction: (target: string) => boolean
  finishOnboarding: () => void
  promptAppInstall: (() => Promise<{ outcome: "accepted" | "dismissed" }>) | null
} | null>(null)

export function useGuidance() {
  const value = useContext(GuidanceContext)
  if (!value) throw new Error("GuidanceProvider diperlukan")
  return value
}

// Root-mounted so tutorial navigation does not recreate the status request or Driver instance.
export function GuidanceProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const session = useRef<string | null>(null)
  const status = useRef<boolean | null>(null)
  const checked = useRef(false)
  const saving = useRef(false)
  const runner = useRef<ReturnType<typeof createTutorialRunner> | null>(null)
  const [busy, setBusy] = useState(false)
  const [required, setRequired] = useState(false)
  const [loadingStep, setLoadingStep] = useState(false)
  const [stepError, setStepError] = useState<string | null>(null)
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)

  useEffect(() => {
    // The browser can offer installation before the onboarding dialog opens.
    const captureInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }
    const clearInstallPrompt = () => setInstallPrompt(null)
    window.addEventListener("beforeinstallprompt", captureInstallPrompt)
    window.addEventListener("appinstalled", clearInstallPrompt)
    return () => {
      window.removeEventListener("beforeinstallprompt", captureInstallPrompt)
      window.removeEventListener("appinstalled", clearInstallPrompt)
    }
  }, [])

  const promptAppInstall = installPrompt && (async () => {
    setInstallPrompt(null)
    return installPrompt.prompt()
  })

  const setActionOpen = useCallback((target: string, open: boolean) => {
    runner.current?.setActionOpen(target, open)
  }, [])
  const completeAction = useCallback((target: string) => runner.current?.completeAction(target) ?? false, [])

  const persistCompletion = useCallback(async function persistCompletion(expectedToken = session.current) {
    if (!expectedToken || getSessionToken() !== expectedToken || session.current !== expectedToken) return
    if (saving.current || status.current === true) return
    saving.current = true
    const token = session.current
    try {
      await completeGuidance()
      if (session.current === token) {
        status.current = true
      }
    } catch {
      if (session.current === token && getSessionToken() === token) {
        toast.error("Panduan ditutup, tetapi status belum tersimpan. Kamu bisa mencoba menyimpan lagi.", {
          duration: 10000,
          action: { label: "Coba simpan", onClick: () => void persistCompletion(token) },
        })
      }
    } finally {
      saving.current = false
    }
  }, [])

  const finishOnboarding = useCallback(() => {
    const token = getSessionToken()
    if (!token || session.current !== token) return
    void persistCompletion(token)
  }, [persistCompletion])

  const startTutorial = useCallback((id: TutorialId) => {
    if (runner.current?.canSkip === false || !getSessionToken() || (id !== "firstTransaction" && !document.querySelector("[data-guidance-shell]"))) return
    const tutorial = getTutorial(id, window.matchMedia("(max-width: 767px)").matches)
    if (!tutorial) return
    runner.current?.destroy()
    setBusy(true)
    setStepError(null)
    runner.current = createTutorialRunner({
      steps: tutorial.steps,
      navigate: (path) => router.push(path),
      onLoading: (loading) => {
        setLoadingStep(loading)
        if (loading) setStepError(null)
      },
      onFinish: () => {
        runner.current = null
        setBusy(false)
        setRequired(false)
        if (id === "initial") void persistCompletion()
      },
      onError: (error) => {
        if (runner.current?.canSkip === false) {
          setStepError("Langkah panduan belum siap. Coba muat ulang langkah ini.")
          return
        }
        runner.current = null
        setBusy(false)
        toast.error(error instanceof Error ? error.message : "Panduan tidak dapat dimulai. Coba lagi dari Pusat Panduan.")
      },
    })
    setRequired(!runner.current.canSkip)
    runner.current.start()
  }, [persistCompletion, router])

  useEffect(() => {
    if (!isGuidanceAppPath(pathname)) {
      if (runner.current?.canSkip === false && getSessionToken()) return
      runner.current?.destroy()
      runner.current = null
      session.current = null
      checked.current = false
      status.current = null
      void Promise.resolve().then(() => {
        if (session.current !== null) return
        setBusy(false)
        setRequired(false)
        setLoadingStep(false)
        setStepError(null)
      })
      return
    }
    const token = getSessionToken()
    if (!token || !document.querySelector("[data-guidance-shell]")) return
    if (session.current !== token) {
      session.current = token
      checked.current = false
      status.current = null
    }
    if (checked.current) return
    checked.current = true
    // Keep the same request through Strict Mode effect replay and route changes.
    void Promise.resolve().then(async () => {
      if (session.current !== token || getSessionToken() !== token) return
      try {
        const result = await fetchGuidanceStatus()
        if (session.current !== token || getSessionToken() !== token) return
        // A slow GET must not overwrite a completion saved while it was pending.
        if (status.current !== true) status.current = result.isGuidanceCompleted
      } catch {
        if (session.current === token && getSessionToken() === token) {
          toast.error("Status panduan belum dapat dimuat. Kamu tetap bisa membuka tutorial dari Pusat Panduan.")
        }
      }
    })
  }, [pathname])

  useEffect(() => {
    // Restore the current step after external navigation or a responsive layout change.
    const resume = () => runner.current?.resume()
    const breakpoint = window.matchMedia("(max-width: 767px)")
    breakpoint.addEventListener("change", resume)
    return () => breakpoint.removeEventListener("change", resume)
  }, [])

  useEffect(() => {
    if (isGuidanceAppPath(pathname) || (runner.current?.canSkip === false && getSessionToken())) runner.current?.resume()
  }, [pathname])

  useEffect(() => () => runner.current?.destroy(), [])

  const showStepStatus = ((isGuidanceAppPath(pathname) || required) && loadingStep) || stepError !== null
  return (
    <GuidanceContext.Provider value={{
      startTutorial,
      busy,
      setActionOpen,
      completeAction,
      finishOnboarding,
      promptAppInstall,
    }}>
      <div className="contents" inert={required && showStepStatus}>{children}</div>
      {showStepStatus && (
        <div className={required ? "fixed inset-0 z-[10001] bg-black/55" : "contents"}>
          <div className="fixed inset-x-4 top-4 z-[10001] mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border bg-popover px-4 py-3 text-sm text-popover-foreground shadow-lg">
            <span role="status" className="flex items-center gap-2">
              {loadingStep && <Spinner />}
              {stepError ?? "Menyiapkan langkah panduan…"}
            </span>
            {stepError && (
              <button type="button" onClick={() => runner.current?.resume()} className="font-medium text-[#14864A] underline">Coba lagi</button>
            )}
            {!required && (
              <button type="button" onClick={() => runner.current?.skip()} className="font-medium text-[#14864A] underline">Lewati tutorial</button>
            )}
          </div>
        </div>
      )}
    </GuidanceContext.Provider>
  )
}
