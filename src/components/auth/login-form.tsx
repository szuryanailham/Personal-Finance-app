"use client"

import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { GoogleLoginButton } from "@/components/auth/google-login-button"
import type { AuthSession } from "@/lib/auth"
import { login, loginWithGoogle } from "@/lib/api/auth"
import { FINANCIAL_SETUP_PATH, REDIRECT_PARAM, safeRedirectPath, saveSession } from "@/lib/auth"
import { ApiError } from "@/lib/api/client"
import { fetchFinancialSetup } from "@/lib/api/financial-setup"

import { PASSWORD_MIN_LENGTH } from "@/lib/password-validation"

const INPUT_CLASS = "h-11 rounded-xl border-[#14864a] bg-white px-3 text-[#102b2d] focus-visible:border-[#14864a] focus-visible:ring-[#14864a]/25"

interface LoginInput {
  email: string
  password: string
}

// User baru (belum setup / skip) diarahkan ke setup awal; bila cek gagal, login tetap lanjut
async function needsFinancialSetup(): Promise<boolean> {
  try {
    return !(await fetchFinancialSetup()).setupCompleted
  } catch {
    return false
  }
}

function toLoginInput(form: HTMLFormElement): LoginInput | null {
  const data = new FormData(form)
  const email = String(data.get("email") ?? "").trim()
  const password = String(data.get("password") ?? "")
  if (!email || !password) return null
  return { email, password }
}

export function LoginForm() {
  const searchParams = useSearchParams()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasLoginFailed, setHasLoginFailed] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const input = toLoginInput(e.currentTarget)
    if (!input) return

    setHasLoginFailed(false)
    setIsSubmitting(true)
    try {
      await completeLogin(await login(input))
    } catch {
      setHasLoginFailed(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function completeLogin(session: AuthSession) {
    saveSession(session)
    const destination = safeRedirectPath(searchParams.get(REDIRECT_PARAM))
    window.location.replace((await needsFinancialSetup()) ? FINANCIAL_SETUP_PATH : destination)
  }

  async function handleGoogleCredential(idToken: string) {
    setHasLoginFailed(false)
    setIsSubmitting(true)
    try {
      await completeLogin(await loginWithGoogle(idToken))
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Login dengan Google gagal")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <fieldset disabled={isSubmitting} className="contents">
        <FieldGroup>
          <Field>
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              className={INPUT_CLASS}
              required
            />
          </Field>
          <Field>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="login-password">Password</Label>
              <Link href="/forgot-password" className="text-sm font-semibold text-[#14864A] underline-offset-4 hover:underline">Lupa password?</Link>
            </div>
            <PasswordInput
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              minLength={PASSWORD_MIN_LENGTH}
              className={INPUT_CLASS}
              required
            />
          </Field>
        </FieldGroup>
        {hasLoginFailed && (
          <p role="alert" className="text-center text-sm text-destructive">
            Login gagal
          </p>
        )}
        <Button
          type="submit"
          className="h-12 w-full rounded-full bg-[#14864A] font-bold text-white hover:bg-[#10733e] focus-visible:ring-[#14864a]/40"
        >
          {isSubmitting && <Spinner />}
          {isSubmitting ? "Memproses..." : "Login"}
        </Button>
        <FieldSeparator>atau</FieldSeparator>
        <GoogleLoginButton onCredential={handleGoogleCredential} onError={toast.error} />
      </fieldset>
    </form>
  )
}
