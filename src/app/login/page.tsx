import { redirectAuthenticatedUser } from "@/lib/guest-only";
import { createPageMetadata } from "@/lib/page-metadata";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { landingHeading, landingInter } from "@/components/home/landing-fonts";
import artokuLogo from "@/components/images/icons/logo-light.png";

export const metadata = {
  ...createPageMetadata({
    title: "Login ke Artoku | Artoku",
    description: "Masuk ke akun Artoku untuk mencatat transaksi dan memantau keuangan pribadi kamu.",
    path: "/login",
  }),
};

export default async function LoginPage() {
  await redirectAuthenticatedUser();

  return (
    <main className={`${landingInter.className} grid min-h-screen bg-[#fbf7ef]`}>
      <section aria-labelledby="login-title" className="relative isolate flex items-center justify-center overflow-hidden px-6 py-12 sm:px-10">
        <div aria-hidden="true" className="pointer-events-none absolute -top-28 -right-32 -z-10 size-64 rounded-full bg-[#ddf5e6]" />
        <div className="flex w-full max-w-md flex-col gap-8 rounded-[1.75rem] border border-[#0d4f30]/15 bg-white p-7 text-[#102b2d] sm:p-10">
          <Link href="/" aria-label="Beranda Artoku" className="inline-flex w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14864a]">
            <Image src={artokuLogo} alt="Artoku" loading="eager" className="h-12 w-auto" />
          </Link>
          <div>
            <h1 id="login-title" className={`${landingHeading.className} text-3xl leading-tight font-extrabold tracking-tight text-[#0d4f30]`}>
              Masuk ke Artoku
            </h1>
            <p className="mt-2 text-sm text-[#334b4a]">
              Belum punya akun?{" "}
              <Link href="/sign-up" className="font-semibold text-[#10733e] underline underline-offset-4 hover:text-[#0d4f30]">
                Daftar sekarang
              </Link>
            </p>
          </div>
          <Suspense>
            <LoginForm />
          </Suspense>
          <p className="text-center text-xs leading-6 text-[#334b4a]">
            Pelajari bagaimana data kamu dikelola melalui{" "}
            <Link href="/kebijakan-pivasi" className="font-semibold text-[#14864A] underline underline-offset-4">Kebijakan Privasi</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}
