"use client"

import { useLayoutEffect, useRef, useState } from "react"
import Image from "next/image"
import { CircleCheckIcon, PlusIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup } from "@/components/ui/field"
import createTransactionIcon from "@/components/images/icons/icon-create-transaction.svg"
import kokuAdventure from "@/components/images/illustrations/koku_petualang.webp"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { createTransaction } from "@/lib/api/transaction"
import { AddCategoryDialog } from "./add-category-dialog"
import { RupiahAmountInput } from "./rupiah-amount-input"
import { TransactionCategoryField } from "./transaction-category-field"
import { toTransactionInput } from "./transaction-form"
import { wait, withMinLoading } from "@/lib/async"
import { useTransactionRevision } from "./transaction-revision-context"
import { toLocalDateString } from "@/lib/date"
import { useGuidance } from "@/components/guidance/guidance-provider"
import { OnboardingAppStep } from "@/components/guidance/onboarding-app-step"

const INPUT_CLASS = "h-11 px-3"
const SUCCESS_ALERT_MS = 1500

function toErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Terjadi kesalahan"
}

interface AddTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Dialog dikontrol dari luar (dibuka lewat tombol AddActionMenu)
export function AddTransactionDialog({ open, onOpenChange }: AddTransactionDialogProps) {
  const { setActionOpen, completeAction, finishOnboarding } = useGuidance()
  useLayoutEffect(() => {
    if (!open) return
    setActionOpen("add-transaction", true)
    return () => setActionOpen("add-transaction", false)
  }, [open, setActionOpen])
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)
  const [closingStep, setClosingStep] = useState<"app" | "celebration" | null>(null)
  const [dateState, setDateState] = useState(() => ({
    open,
    date: open ? toLocalDateString(new Date()) : "",
  }))
  const { notifyTransactionsChanged } = useTransactionRevision()
  // Form tetap terkunci selama request berjalan dan selama alert sukses tampil
  const isLocked = isSubmitting || isSuccess || closingStep !== null

  // Keep the current content during the closing animation and reset it on the next open.
  if (dateState.open !== open) {
    if (open) {
      setClosingStep(null)
    } else {
      setCategoryOpen(false)
    }
    setDateState({
      open,
      date: open ? toLocalDateString(new Date()) : dateState.date,
    })
  }

  function closeDialog() {
    setError(null)
    setIsSuccess(false)
    onOpenChange(false)
  }

  function handleOpenChange(nextOpen: boolean) {
    if (isLocked) return // jangan tutup dialog saat request berjalan / alert sukses tampil
    if (!nextOpen) setError(null)
    onOpenChange(nextOpen)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    // A submit from the portaled category form bubbles through the React tree.
    if (e.target !== e.currentTarget) return
    e.preventDefault()
    const input = toTransactionInput(e.currentTarget)
    if (!input) {
      setError("Lengkapi form: judul, kategori, tanggal, dan jumlah lebih dari 0")
      return
    }

    setError(null)
    setIsSubmitting(true)
    try {
      await withMinLoading(createTransaction(input))
    } catch (err: unknown) {
      setError(toErrorMessage(err))
      return
    } finally {
      setIsSubmitting(false)
    }

    // Tabel, stat, dan chart langsung fetch ulang di belakang dialog
    notifyTransactionsChanged()
    if (completeAction("add-transaction")) {
      setClosingStep("app")
      return
    }
    // Tampilkan alert sukses sesaat, baru tutup dialog
    setIsSuccess(true)
    await wait(SUCCESS_ALERT_MS)
    closeDialog()
  }

  if (closingStep === "app") {
    return (
      <Dialog open={open}>
        <DialogContent key="app" showCloseButton={false} className="max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto p-5 sm:max-w-md sm:p-7">
          <OnboardingAppStep onContinue={() => setClosingStep("celebration")} />
        </DialogContent>
      </Dialog>
    )
  }

  if (closingStep === "celebration") {
    function finishCelebration() {
      finishOnboarding()
      closeDialog()
    }

    return (
      <Dialog open={open}>
        <DialogContent key="celebration" showCloseButton={false} className="max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto p-5 text-center sm:max-w-md sm:p-7">
          <Image src={kokuAdventure} alt="" sizes="224px" className="mx-auto h-44 w-56 object-contain sm:h-52" />
          <DialogHeader className="items-center text-center">
            <DialogTitle className="text-2xl font-bold">Selamat!</DialogTitle>
            <DialogDescription className="text-base">
              Transaksi pertamamu berhasil dicatat. Mari mulai petualangan keuanganmu!
            </DialogDescription>
          </DialogHeader>
          <Button type="button" onClick={finishCelebration} className="min-h-12 w-full bg-[#14864A] text-white hover:bg-[#10733e]">
            Mulai Perjalanan
          </Button>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* Tinggi dibatasi layar; di mobile hanya area field yang di-scroll, header & tombol tetap terlihat */}
      <DialogContent initialFocus={titleRef} className="flex max-h-[calc(100svh-2rem)] flex-col overflow-hidden overscroll-none p-4 sm:max-w-xl sm:p-6">
        {/* Form diletakkan di dalam DialogContent karena konten dirender lewat portal */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col gap-4">
          <DialogHeader>
            <div className="mb-1 sm:mb-2">
              <Image src={createTransactionIcon} alt="" width={52} height={53} className="size-10 sm:size-[52px]" />
            </div>
            <DialogTitle ref={titleRef} tabIndex={-1}>Tambah Transaksi</DialogTitle>
            <DialogDescription>
             Isi form transaksi di bawah ini
            </DialogDescription>
          </DialogHeader>
          <div className="-mx-1 min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-1 pb-1 flex flex-col gap-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {isSuccess && (
            <Alert role="status" className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
              <CircleCheckIcon />
              <AlertDescription className="text-inherit">Transaksi berhasil ditambahkan</AlertDescription>
            </Alert>
          )}
          {/* fieldset mengunci semua input selama request berjalan */}
          <fieldset disabled={isLocked} className="contents">
            <FieldGroup>
              <Field>
                {/* title transaction */}
                <Label htmlFor="transaction-name">Judul Transaksi</Label>
                <Input id="transaction-name" name="transactionName" className={INPUT_CLASS} required />
              </Field>
              <div className="flex flex-col items-start gap-1">
                <div className="w-full">
                  <TransactionCategoryField enabled={open} idPrefix="transaction-category" label="Kategori" />
                </div>
                <AddCategoryDialog
                  open={open && categoryOpen}
                  onOpenChange={setCategoryOpen}
                  closeOnSuccess
                  trigger={
                    <Button type="button" variant="ghost" size="sm" disabled={isLocked} className="text-[#14864A]">
                      <PlusIcon aria-hidden="true" />
                      Create New Category
                    </Button>
                  }
                />
              </div>

              <Field>
                <Label htmlFor="transaction-amount">Jumlah</Label>
                <RupiahAmountInput id="transaction-amount" name="amount" className={INPUT_CLASS} required />
              </Field>
              <Field>
                <Label htmlFor="transaction-date">Tanggal</Label>
                <Input
                  id="transaction-date"
                  name="date"
                  type="date"
                  className={INPUT_CLASS}
                  value={dateState.date}
                  onChange={(event) => setDateState({ open, date: event.target.value })}
                  required
                />
              </Field>
              <Field>
                <Label htmlFor="transaction-description">Deskripsi</Label>
                <Textarea id="transaction-description" name="description" rows={3} className="min-h-20 px-3 py-2 sm:min-h-24" />
              </Field>
            </FieldGroup>
          </fieldset>
          </div>
          <DialogFooter className="-mx-4 -mb-4 grid grid-cols-2 gap-3 px-4 py-4 sm:-mx-6 sm:-mb-6 sm:mt-2 sm:gap-4 sm:px-6 sm:py-5">
            <DialogClose
              disabled={isLocked}
              render={<Button type="button" variant="outline" className="h-11 w-full px-6">Batal</Button>}
            />
            <Button
              type="submit"
              disabled={isLocked}
              aria-busy={isSubmitting}
              className="h-11 w-full gap-2 bg-[#14864A] px-6 text-white hover:bg-[#10733e]"
            >
              {isSubmitting && <Spinner className="animate-spin text-white" />}
              {isSubmitting ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
