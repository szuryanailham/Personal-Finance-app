"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { CheckIcon } from "lucide-react"
import { RupiahAmountInput } from "@/components/header/rupiah-amount-input"
import logo from "@/components/images/icons/new-logo.svg"
import financeMap from "@/components/images/illustrations/peta-keuangan.svg"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PwaSplash } from "@/components/pwa-splash"
import { cn } from "@/lib/utils"
import { useGuidance } from "./guidance-provider"

const slides = [
  {
    question: "Kegiatan utama kamu sekarang apa?",
    options: ["Karyawan", "Freelancer", "Mahasiswa", "Wirausaha", "Sedang mencari kerja"],
  },
  {
    question: "Apa yang paling bikin kamu kesulitan ngatur uang akhir-akhir ini?",
    options: ["Uang cepat habis", "Sering lupa nyatet", "Susah nabung", "Penghasilan nggak tetap"],
  },
  {
    question: "Dalam sebulan ke depan, kamu pengin mencapai apa?",
    options: ["Tahu uang habis buat apa", "Uang cukup sampai gajian", "Mulai nabung", "Rutin nyatet"],
  },
  { question: "Berapa saldo awal dan tabunganmu?" },
]

const otherOption = "Lainnya"
const primaryButton = "min-h-12 rounded-xl bg-[#14864A] px-6 font-semibold text-white hover:bg-[#10733e]"

export function KokuResearchForm() {
  const { startTutorial, busy, onboardingCompleted } = useGuidance()
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [otherAnswers, setOtherAnswers] = useState<Record<number, string>>({})
  const [completed, setCompleted] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const lastStep = step === slides.length - 1
  const canAdvance = lastStep || Boolean(answers[step] && (answers[step] !== otherOption || otherAnswers[step]?.trim()))

  useEffect(() => {
    if (onboardingCompleted) router.replace("/dashboard/overview")
  }, [onboardingCompleted, router])

  function finish() {
    heading.current?.focus()
    setCompleted(true)
  }

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canAdvance) return

    if (lastStep) {
      finish()
      return
    }
    heading.current?.focus()
    setStep(step + 1)
  }

  if (onboardingCompleted !== false) return <PwaSplash />

  return (
    <main className="min-h-dvh bg-[#F3FAF5] px-4 py-6 text-slate-950 sm:px-6 sm:py-12">
      <div className={cn("mx-auto", completed ? "max-w-3xl" : "max-w-2xl")}>
        <Image src={logo} alt="Artoku" className="mb-6 h-8 w-auto sm:mb-8" />
        <section className="rounded-3xl border border-[#DCEDE2] bg-white p-4 shadow-sm sm:p-8" aria-labelledby="koku-research-title">
          <h1
            id="koku-research-title"
            ref={heading}
            tabIndex={-1}
            className={completed ? "sr-only" : "text-center text-2xl font-bold tracking-tight outline-none sm:text-3xl"}
          >
            {completed ? "Peta Keuangan" : "Form Riset Koku"}
          </h1>

          {completed ? (
            <div className="grid items-center gap-5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:grid-cols-[minmax(0,360px)_minmax(0,1fr)] sm:gap-6">
              <Image
                src={financeMap}
                alt="Catat satu transaksi tiap hari untuk maju. Enam tahap perjalanan dimulai dari Catat Transaksi, lalu Atur Anggaran, Dana Darurat, Menabung, Investasi, dan Bebas Finansial."
                unoptimized
                loading="eager"
                className="mx-auto h-auto w-full max-w-[360px] rounded-2xl"
              />
              <div className="rounded-2xl bg-[#F3FAF5] p-4 sm:p-5">
                <p className="text-lg font-bold leading-snug text-[#0B4F3A] sm:text-xl">
                  Yuk, mulai dari pengeluaran pertamamu.
                </p>
                <Button type="button" disabled={busy} onClick={() => startTutorial("firstTransaction")} className={cn("mt-4 w-full sm:w-auto", primaryButton)}>
                  Coba Catat
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={advance} className="mt-5">
              <div className="mb-2 text-center text-sm font-semibold text-[#116B3D]" aria-live="polite">
                {step + 1} dari {slides.length}
              </div>
              <div className="flex gap-2" aria-hidden="true">
                {slides.map(({ question }, index) => (
                  <span key={question} className={cn("h-1.5 flex-1 rounded-full transition-colors motion-reduce:transition-none", index <= step ? "bg-[#14864A]" : "bg-[#E1EFE5]")} />
                ))}
              </div>

              <div className="mt-6 overflow-hidden">
                <div className="flex transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${step * 100}%)` }}>
                  {slides.map(({ question, options }, index) => (
                    <section key={question} inert={index !== step} aria-labelledby={`research-question-${index}`} className="w-full shrink-0 px-1 pb-1">
                      <h2 id={`research-question-${index}`} className="mx-auto mb-4 max-w-md text-center text-xl font-bold leading-tight sm:text-2xl">
                        {question}
                      </h2>
                      {options ? (
                        <>
                          <div role="radiogroup" aria-labelledby={`research-question-${index}`} className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:gap-3">
                            {[...options, otherOption].map((option) => (
                              <label key={option} className="relative flex cursor-pointer items-center">
                                <input
                                  type="radio"
                                  name={`research-answer-${index}`}
                                  value={option}
                                  checked={answers[index] === option}
                                  onChange={() => setAnswers((current) => ({ ...current, [index]: option }))}
                                  className="peer sr-only"
                                />
                                <span className="flex min-h-14 w-full items-center rounded-xl border-2 border-[#E0EAE3] px-3 py-2 pr-9 text-sm font-semibold transition-colors hover:border-[#81BC9B] peer-checked:border-[#14864A] peer-checked:bg-[#EDF9F1] peer-checked:text-[#116B3D] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-[#14864A] sm:px-4 sm:pr-10 sm:text-base">
                                  {option}
                                </span>
                                <CheckIcon aria-hidden className="pointer-events-none absolute right-3 size-4 text-[#14864A] opacity-0 peer-checked:opacity-100" />
                              </label>
                            ))}
                          </div>
                          {answers[index] === otherOption && (
                            <label className="mt-3 block space-y-1.5">
                              <span className="text-sm font-semibold">Tulis jawabanmu</span>
                              <Input
                                value={otherAnswers[index] ?? ""}
                                onChange={(event) => {
                                  const value = event.currentTarget.value
                                  setOtherAnswers((current) => ({ ...current, [index]: value }))
                                }}
                                placeholder="Jawaban lainnya"
                                required={index === step}
                                disabled={index !== step}
                                className="h-12 focus-visible:border-[#14864A] focus-visible:ring-[#14864A]/25"
                              />
                            </label>
                          )}
                        </>
                      ) : (
                        <fieldset disabled={index !== step} className="rounded-xl border border-[#E0EAE3] p-3 sm:p-4">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                              <label htmlFor="research-balance" className="block text-sm font-semibold">Saldo Rekening Utama</label>
                              <RupiahAmountInput id="research-balance" name="balance" defaultValue={5_000_000} max={9_999_999_999_999} className="h-12" />
                            </div>
                            <div className="space-y-1.5">
                              <label htmlFor="research-savings" className="block text-sm font-semibold">Saldo Tabungan</label>
                              <RupiahAmountInput id="research-savings" name="savings" defaultValue={2_000_000} max={9_999_999_999_999} className="h-12" />
                            </div>
                          </div>
                        </fieldset>
                      )}
                    </section>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex gap-3">
                {step > 0 && (
                  <Button type="button" variant="outline" className="min-h-12 flex-1 rounded-xl" onClick={() => setStep(step - 1)}>
                    Kembali
                  </Button>
                )}
                <Button type="submit" className={cn("flex-1", primaryButton)} disabled={!canAdvance}>
                  {lastStep ? "Kirim Jawaban" : "Lanjut"}
                </Button>
              </div>
              {lastStep && (
                <Button type="button" variant="ghost" onClick={finish} className="mx-auto mt-2 flex min-h-11 text-[#116B3D]">
                  Lewati
                </Button>
              )}
            </form>
          )}
        </section>
      </div>
    </main>
  )
}
