import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { SignUpOnboarding } from "@/components/auth/sign-up-onboarding";
import { landingHeading, landingInter } from "@/components/home/landing-fonts";
import artokuLogo from "@/components/images/icons/logo-light.png";
import { redirectAuthenticatedUser } from "@/lib/guest-only";
import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = {
  ...createPageMetadata({
    title: "Daftar Akun | Artoku",
    description: "Buat akun Artoku dan mulai membangun kebiasaan mencatat pemasukan serta pengeluaran pribadi.",
    path: "/sign-up",
  }),
};

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string | string[] }>;
}) {
  await redirectAuthenticatedUser();
  const showForm = (await searchParams).step === "account";

  return (
    <main className={`${landingInter.className} min-h-dvh bg-[#fbf7ef] px-4 text-[#102b2d] sm:px-6`}>
      <div className={`mx-auto flex min-h-dvh w-full flex-col pb-6 sm:pb-8 ${showForm ? "max-w-lg" : "max-w-[26rem]"}`}>
        <header className="flex min-h-16 items-center justify-between gap-3 sm:min-h-20">
          <Link href="/" aria-label="Beranda Artoku" className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14864a]">
            <Image src={artokuLogo} alt="Artoku" loading="eager" className="h-10 w-auto" />
          </Link>
          {showForm ? (
            <Link href="/sign-up" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#10733e] hover:underline">
              <ArrowLeft aria-hidden="true" className="size-4" />
              Kembali ke Koku
            </Link>
          ) : (
            <p className="rounded-full bg-[#fff0b4] px-3 py-1.5 text-xs font-bold text-[#0d4f30]">
              Petualangan baru
            </p>
          )}
        </header>

        {showForm ? (
          <section aria-labelledby="sign-up-title" className="mt-4 flex flex-col gap-6 rounded-[1.75rem] border border-[#0d4f30]/15 bg-white p-5 sm:mt-6 sm:p-8">
            <div className="text-center">
              <h1 id="sign-up-title" className={`${landingHeading.className} text-3xl leading-tight tracking-tight text-[#0d4f30] sm:text-4xl`}>
                Daftar akun Artoku
              </h1>
              <p className="mt-2 text-sm text-[#334b4a]">
                Sudah punya akun?{" "}
                <Link href="/login" className="font-semibold text-[#10733e] underline underline-offset-4 hover:text-[#0d4f30]">
                  Masuk
                </Link>
              </p>
            </div>
            <SignUpForm />
          </section>
        ) : (
          <SignUpOnboarding />
        )}
      </div>
    </main>
  );
}
