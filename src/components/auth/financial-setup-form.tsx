"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LoadingState, Spinner } from "@/components/ui/spinner"
import { ApiError } from "@/lib/api/client"
import { fetchFinancialSetup, skipFinancialSetup } from "@/lib/api/financial-setup"
import { fetchReachCompleted, submitReach, type ReachAnswer } from "@/lib/api/reach"
import { DEFAULT_AUTHED_PATH } from "@/lib/auth"

const QUESTIONS = [
  {
    name: "occupation",
    title: "Kegiatan utama",
    label: "Apa kegiatan utamamu saat ini?",
    options: [
      ["EMPLOYEE", "Karyawan"],
      ["STUDENT", "Pelajar atau mahasiswa"],
      ["SELF_EMPLOYED", "Wirausaha atau pekerja lepas"],
    ],
  },
  {
    name: "moneyChallenge",
    title: "Masalah keuangan",
    label: "Apa masalah keuangan yang sekarang kamu hadapi?",
    options: [
      ["TRACK_SPENDING", "Sulit rutin mencatat pengeluaran"],
      ["CONTROL_SPENDING", "Sulit mengendalikan pengeluaran"],
      ["SAVE_CONSISTENTLY", "Sulit menabung secara rutin"],
    ],
  },
  {
    name: "monthlyGoal",
    title: "Tujuan keuangan",
    label: "Apa tujuan keuanganmu ke depan?",
    options: [
      ["START_SAVING", "Ingin mulai menabung"],
      ["MAKE_BUDGET", "Ingin punya anggaran"],
      ["REDUCE_SPENDING", "Ingin mengurangi pengeluaran"],
    ],
  },
] as const

const BRAND_BUTTON_CLASS = "h-10 w-full bg-[#14864A] text-sm text-white hover:bg-[#10733e] sm:h-11"
const AMOUNT_PATTERN = "[0-9]{1,13}([.,][0-9]{1,2})?"

function readAnswer(data: FormData, name: string): ReachAnswer {
  const code = String(data.get(name) ?? "").trim()
  const otherText = String(data.get(`${name}Other`) ?? "").trim()

  if (!code || code.length > 100) throw new Error("Pilih jawaban untuk setiap pertanyaan.")
  if (code !== "OTHER") return { code }
  if (!otherText || otherText.length > 1000) {
    throw new Error("Isi jawaban Lainnya dengan maksimal 1.000 karakter.")
  }

  return { code, otherText }
}

function readBalance(data: FormData, name: string): number {
  const value = String(data.get(name) ?? "").trim()
  if (!value) return 0
  if (!new RegExp(`^${AMOUNT_PATTERN}$`).test(value)) {
    throw new Error("Masukkan saldo dengan maksimal 13 digit sebelum desimal dan 2 digit desimal.")
  }
  return Number(value.replace(",", "."))
}

function SurveyQuestion({
  question,
  active,
}: {
  question: (typeof QUESTIONS)[number]
  active: boolean
}) {
  const [code, setCode] = useState("")
  const { name, label, options } = question

  return (
    <div hidden={!active}>
      <Field>
        <Label htmlFor={name}>{label}</Label>
        <select
          id={name}
          name={name}
          required={active}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="" disabled>Pilih jawaban</option>
          {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          <option value="OTHER">Lainnya</option>
        </select>
        {code === "OTHER" && (
          <>
            <Label htmlFor={`${name}Other`}>Jelaskan jawabanmu</Label>
            <Input id={`${name}Other`} name={`${name}Other`} maxLength={1000} required={active} />
          </>
        )}
      </Field>
    </div>
  )
}

export function FinancialSetupForm() {
  const router = useRouter()
  const [setupCompleted, setSetupCompleted] = useState<boolean | null>(null)
  const [checkAttempt, setCheckAttempt] = useState(0)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<"submit" | "skip" | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const currentQuestion = QUESTIONS[step]
  const stepCount = QUESTIONS.length + 1
  const isLastStep = step === stepCount - 1

  useEffect(() => {
    stepHeading.current?.focus()
  }, [step])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function checkStatus() {
      try {
        const completed = await fetchReachCompleted(signal)
        if (signal.aborted) return
        if (completed) {
          router.replace(DEFAULT_AUTHED_PATH)
          return
        }
        const setup = await fetchFinancialSetup(signal)
        if (!signal.aborted) setSetupCompleted(setup.setupCompleted)
      } catch {
        if (!signal.aborted) setLoadError("Status survei atau setup awal gagal dimuat.")
      }
    }

    void checkStatus()
    return () => controller.abort()
  }, [checkAttempt, router])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pendingAction || setupCompleted === null) return

    const data = new FormData(event.currentTarget)
    setErrorMessage(null)
    try {
      if (currentQuestion) {
        readAnswer(data, currentQuestion.name)
        setStep(step + 1)
        return
      }

      setPendingAction("submit")
      await submitReach({
        occupation: readAnswer(data, "occupation"),
        moneyChallenge: readAnswer(data, "moneyChallenge"),
        monthlyGoal: readAnswer(data, "monthlyGoal"),
        openingBalances: setupCompleted ? {} : {
          balance: readBalance(data, "balance"),
          savings: readBalance(data, "savings"),
        },
      })
      toast.success("Jawaban survei berhasil disimpan")
      router.replace("/financial-setup/financial-map")
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal menyimpan survei")
      setPendingAction(null)
    }
  }

  async function handleSkip() {
    if (pendingAction || setupCompleted === null) return
    setErrorMessage(null)
    setPendingAction("skip")
    try {
      if (!setupCompleted) await skipFinancialSetup()
    } catch (err) {
      // Setup bisa diselesaikan di tab lain sejak status terakhir diperiksa.
      if (!(err instanceof ApiError && err.status === 409)) {
        setErrorMessage(err instanceof Error ? err.message : "Gagal melewati setup awal")
        setPendingAction(null)
        return
      }
    }
    router.replace("/financial-setup/financial-map")
  }

  if (loadError) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-destructive">{loadError}</p>
        <Button type="button" onClick={() => {
          setLoadError(null)
          setCheckAttempt((attempt) => attempt + 1)
        }}>Coba lagi</Button>
      </div>
    )
  }

  if (setupCompleted === null) return <LoadingState label="Memeriksa status survei..." />

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6">
      <div className="space-y-2">
        <p aria-hidden="true" className="text-sm font-medium text-[#10733e]">
          Langkah {step + 1} dari {stepCount}
        </p>
        <div aria-hidden="true" className="flex gap-2">
          {Array.from({ length: stepCount }, (_, index) => (
            <span key={index} className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-[#14864A]" : "bg-[#14864A]/15"}`} />
          ))}
        </div>
        <h2 ref={stepHeading} tabIndex={-1} className="pt-2 text-lg font-semibold focus:outline-none">
          <span className="sr-only">Langkah {step + 1} dari {stepCount}. </span>
          {currentQuestion?.title ?? (setupCompleted ? "Selesaikan survei" : "Saldo awal")}
        </h2>
      </div>
      <fieldset disabled={pendingAction !== null} className="contents">
        <FieldGroup className="gap-4 sm:gap-5">
          {QUESTIONS.map((question, index) => (
            <SurveyQuestion key={question.name} question={question} active={step === index} />
          ))}
          {!setupCompleted && (
            <div hidden={!isLastStep}>
              <FieldGroup className="gap-4 sm:gap-5">
                <FieldDescription id="balance-help">
                  Saldo awal opsional. Masukkan angka tanpa pemisah ribuan, misalnya 12500,50.
                </FieldDescription>
                <Field>
                  <Label htmlFor="setup-balance">Saldo Rekening Utama (Rp)</Label>
                  <Input id="setup-balance" name="balance" inputMode="decimal" pattern={isLastStep ? AMOUNT_PATTERN : undefined}
                    maxLength={16} placeholder="0" aria-describedby="balance-help" />
                </Field>
                <Field>
                  <Label htmlFor="setup-savings">Saldo Tabungan (Rp)</Label>
                  <Input id="setup-savings" name="savings" inputMode="decimal" pattern={isLastStep ? AMOUNT_PATTERN : undefined}
                    maxLength={16} placeholder="0" aria-describedby="balance-help" />
                </Field>
              </FieldGroup>
            </div>
          )}
          {setupCompleted && isLastStep && (
            <FieldDescription>Simpan jawabanmu untuk lanjut ke Peta Keuangan.</FieldDescription>
          )}
        </FieldGroup>
        {errorMessage && <p role="alert" className="text-center text-sm text-destructive">{errorMessage}</p>}
        <div className="flex flex-col gap-2 sm:gap-3">
          <div className="flex gap-2">
            {step > 0 && (
              <Button type="button" variant="outline" className="h-10 sm:h-11" onClick={() => {
                setErrorMessage(null)
                setStep(step - 1)
              }}>
                Kembali
              </Button>
            )}
            <Button type="submit" className={`${BRAND_BUTTON_CLASS} flex-1`}>
              {pendingAction === "submit" && <Spinner />}
              {pendingAction === "submit" ? "Menyimpan..." : isLastStep ? "Simpan & Lanjutkan" : "Lanjut"}
            </Button>
          </div>
          <Button type="button" variant="ghost" onClick={handleSkip} className="h-10 w-full text-sm sm:h-11">
            {pendingAction === "skip" && <Spinner />}
            Lewati untuk sekarang
          </Button>
        </div>
      </fieldset>
    </form>
  )
}
