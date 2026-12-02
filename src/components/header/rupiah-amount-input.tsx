"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { cn } from "cn"
import { Input } from "@/components/ui/input"

const rupiahFormatter = new Intl.NumberFormat("id-ID")

interface RupiahAmountInputProps {
  id: string
  /** Nama field angka mentah yang dibaca FormData (mis. "amount") */
  name: string
  defaultValue?: number
  className?: string
  required?: boolean
  max?: number
  allowDecimals?: boolean
  "aria-describedby"?: string
}

function toDigits(value: string): string {
  return value.replace(/\D/g, "").replace(/^0+(?=\d)/, "")
}

function toAmount(value: string, allowDecimals: boolean): string {
  const [whole, fraction] = (allowDecimals ? value.split(",", 2) : [value])
  const digits = toDigits(whole)
  if (fraction === undefined) return digits
  return `${digits || "0"},${fraction.replace(/\D/g, "")}`
}

// Hitung digit dan koma agar kursor tetap di posisi yang sama setelah titik disisipkan.
function caretAfterAmountCharacters(formatted: string, characterCount: number): number {
  if (characterCount === 0) return 0
  let seen = 0
  for (let i = 0; i < formatted.length; i++) {
    if (/[\d,]/.test(formatted[i]) && ++seen === characterCount) return i + 1
  }
  return formatted.length
}

// Input nominal format Rupiah (1.500.000); nilai angka mentah dikirim lewat hidden input
export function RupiahAmountInput({ id, name, defaultValue, className, required, max, allowDecimals = false, "aria-describedby": describedBy }: RupiahAmountInputProps) {
  const [amount, setAmount] = useState(() =>
    defaultValue === undefined ? "" : toAmount(
      allowDecimals ? defaultValue.toFixed(2).replace(".", ",") : String(Math.round(defaultValue)),
      allowDecimals,
    )
  )
  const inputRef = useRef<HTMLInputElement>(null)
  const pendingCaret = useRef<number | null>(null)
  const [whole, fraction] = amount.split(",")
  const formattedWhole = whole ? rupiahFormatter.format(BigInt(whole)) : ""
  const formatted = fraction === undefined ? formattedWhole : `${formattedWhole},${fraction}`
  const rawAmount = amount.replace(/,$/, "").replace(",", ".")

  useLayoutEffect(() => {
    const input = inputRef.current
    const caret = pendingCaret.current
    pendingCaret.current = null
    if (!input || caret === null || document.activeElement !== input) return
    const position = caretAfterAmountCharacters(formatted, caret)
    input.setSelectionRange(position, position)
  }, [formatted])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { value, selectionStart } = e.target
    const charactersBeforeCaret = value.slice(0, selectionStart ?? value.length)
      .replace(allowDecimals ? /[^\d,]/g : /\D/g, "").length
    const nextAmount = toAmount(value, allowDecimals)
    e.currentTarget.setCustomValidity(
      max !== undefined && Number(nextAmount.replace(",", ".")) > max
        ? `Nominal maksimal Rp ${rupiahFormatter.format(max)}.`
        : ""
    )
    pendingCaret.current = Math.min(
      charactersBeforeCaret + (allowDecimals && value.startsWith(",") ? 1 : 0),
      nextAmount.length,
    )
    setAmount(nextAmount)
  }

  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
        Rp
      </span>
      <Input
        ref={inputRef}
        id={id}
        value={formatted}
        onChange={handleChange}
        className={cn(className, "pl-10")}
        type="text"
        inputMode={allowDecimals ? "decimal" : "numeric"}
        autoComplete="off"
        placeholder="0"
        required={required}
        aria-describedby={describedBy}
      />
      <input type="hidden" name={name} value={rawAmount} />
    </div>
  )
}
