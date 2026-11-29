import { redirectAuthenticatedUser } from "@/lib/guest-only";
import { createPageMetadata } from "@/lib/page-metadata";
import Image from "next/image";
import Link from "next/link";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { landingHeading, landingInter } from "@/components/home/landing-fonts";
import artokuLogo from "@/components/images/icons/logo-light.png";

export const metadata = {
  ...createPageMetadata({
    title: "Daftar Akun | Artoku",
    description: "Buat akun Artoku dan mulai membangun kebiasaan mencatat pemasukan serta pengeluaran pribadi.",
    path: "/sign-up",
  }),
};

export default async function SignUpPage() {
  await redirectAuthenticatedUser();

  return (
    <main className={`${landingInter.className} relative isolate min-h-screen overflow-hidden bg-[#fbf7ef] px-5 pb-12 sm:px-8 sm:pb-16`}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-28 -right-32 -z-10 size-64 rounded-full bg-[#ddf5e6] lg:-top-16 lg:size-80" />
      <div className="mx-auto flex h-16 w-full max-w-[70rem] items-center lg:w-[80%]">
        <Link href="/" aria-label="Beranda Artoku" className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14864a]">
          <Image src={artokuLogo} alt="Artoku" loading="eager" className="h-10 w-auto" />
        </Link>
      </div>
      <section aria-labelledby="sign-up-title" className="mx-auto mt-4 flex w-full max-w-lg flex-col gap-6 rounded-[1.75rem] border border-[#0d4f30]/15 bg-white p-5 text-[#102b2d] sm:mt-8 sm:p-8">
        <div className="text-center">
          <h1 id="sign-up-title" className={`${landingHeading.className} text-3xl leading-tight font-extrabold tracking-tight text-[#0d4f30] sm:text-4xl`}>
            Daftar akun Artoku
          </h1>
          <p className="mt-2 text-sm text-[#334b4a]">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-[#10733e] underline underline-offset-4 hover:text-[#0d4f30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14864a]">
              Masuk
            </Link>
          </p>
        </div>
        <SignUpForm />
      </section>
    </main>
  );
}
