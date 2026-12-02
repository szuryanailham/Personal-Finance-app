"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LoadingState, Spinner } from "@/components/ui/spinner"
import { fetchFinancialSetup } from "@/lib/api/financial-setup"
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
    <fieldset hidden={!active} className="min-w-0">
      <legend className="mb-3 text-sm font-semibold">{label}</legend>
      <div className="grid auto-rows-fr grid-cols-2 gap-2.5 sm:gap-3">
        {[...options, ["OTHER", "Lainnya"] as const].map(([value, text]) => (
          <Label
            key={value}
            className="min-h-24 min-w-0 cursor-pointer flex-col items-start gap-2.5 rounded-xl border border-input bg-background p-3 shadow-xs transition-[background-color,border-color,box-shadow,scale] hover:border-[#14864A]/60 hover:bg-[#14864A]/5 active:scale-[0.98] has-checked:border-[#14864A] has-checked:bg-[#14864A]/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#14864A] motion-reduce:transition-none motion-reduce:active:scale-100 sm:p-4"
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={code === value}
              required={active}
              onChange={() => setCode(value)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="grid size-5 shrink-0 place-items-center rounded-full border border-muted-foreground/60 text-transparent peer-checked:border-[#14864A] peer-checked:bg-[#14864A] peer-checked:text-white"
            >
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            <span className="leading-snug wrap-break-word peer-checked:font-semibold">{text}</span>
          </Label>
        ))}
      </div>
      {code === "OTHER" && (
        <Field className="mt-4">
          <Label htmlFor={`${name}Other`}>Jelaskan jawabanmu</Label>
          <Input id={`${name}Other`} name={`${name}Other`} maxLength={1000} required={active} />
        </Field>
      )}
    </fieldset>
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
  const canSkipBalances = isLastStep && setupCompleted === false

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

    const submitter = (event.nativeEvent as SubmitEvent).submitter
    const data = new FormData(event.currentTarget, submitter)
    const skipBalances = canSkipBalances && data.get("action") === "skip-balances"
    setErrorMessage(null)
    try {
      if (currentQuestion) {
        readAnswer(data, currentQuestion.name)
        setStep(step + 1)
        return
      }

      setPendingAction(skipBalances ? "skip" : "submit")
      await submitReach({
        occupation: readAnswer(data, "occupation"),
        moneyChallenge: readAnswer(data, "moneyChallenge"),
        monthlyGoal: readAnswer(data, "monthlyGoal"),
        openingBalances: setupCompleted ? {} : {
          balance: skipBalances ? 0 : readBalance(data, "balance"),
          savings: skipBalances ? 0 : readBalance(data, "savings"),
        },
      })
      toast.success("Jawaban survei berhasil disimpan")
      router.replace("/financial-setup/financial-map")
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal menyimpan survei")
      setPendingAction(null)
    }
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
        <FieldGroup className={`gap-4 sm:gap-5${canSkipBalances ? " -mt-3 sm:-mt-4" : ""}`}>
          {QUESTIONS.map((question, index) => (
            <SurveyQuestion key={question.name} question={question} active={step === index} />
          ))}
          {!setupCompleted && (
            <div hidden={!isLastStep}>
              <FieldGroup className="gap-4 sm:gap-5">
                <FieldDescription id="balance-help">
                  Saldo awal bersifat opsional. Masukkan saldo awal keuangan Anda jika diperlukan.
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
          <div className="flex gap-2.5">
            {step > 0 && (
              <Button
                type="button"
                variant="outline"
                className="h-auto min-h-11 gap-2 rounded-xl px-3 hover:border-[#14864A]/60 hover:bg-[#14864A]/10 sm:min-h-12 sm:px-4"
                onClick={() => {
                  setErrorMessage(null)
                  setStep(step - 1)
                }}
              >
                <ArrowLeft aria-hidden="true" className="size-4 motion-safe:transition-transform motion-safe:group-hover/button:-translate-x-0.5" />
                Kembali
              </Button>
            )}
            <Button
              type="submit"
              className="h-auto min-h-11 min-w-0 flex-1 gap-2 rounded-xl bg-[#14864A] px-3 py-2 text-white shadow-sm hover:bg-[#10733e] sm:min-h-12 sm:px-4"
            >
              {pendingAction === "submit" && <Spinner />}
              <span className="text-center whitespace-normal">
                {pendingAction === "submit" ? "Menyimpan..." : isLastStep ? "Simpan & Lanjutkan" : "Lanjut"}
              </span>
              {pendingAction !== "submit" && (
                <ArrowRight aria-hidden="true" className="size-4 motion-safe:transition-transform motion-safe:group-hover/button:translate-x-0.5" />
              )}
            </Button>
          </div>
          {canSkipBalances && (
            <Button type="submit" name="action" value="skip-balances" formNoValidate variant="ghost" className="h-10 w-full text-sm sm:h-11">
              {pendingAction === "skip" && <Spinner />}
              {pendingAction === "skip" ? "Menyimpan survei..." : "Lewati saldo awal"}
            </Button>
          )}
        </div>
      </fieldset>
    </form>
  )
}
