import { createPageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import heroFiture from "@/components/images/illustrations/hero-fiture.png";
import { cookies } from "next/headers";
import { landingHeading, landingInter } from "@/components/home/landing-fonts";
import { HomeNavbar } from "@/components/home/home-navbar";
import { MainFeaturesSection } from "@/components/features/main-features-section";
import { HomeFooter } from "@/components/home/home-footer";
import { AUTH_EXPIRED_AT_COOKIE, AUTH_TOKEN_COOKIE, DEFAULT_AUTHED_PATH, isSessionValid, SIGN_UP_PATH } from "@/lib/auth";

export const metadata: Metadata = createPageMetadata({
  title: "Fitur Aplikasi Pencatat Keuangan | Artoku",
  description: "Jelajahi fitur Artoku untuk mencatat pemasukan dan pengeluaran, memantau saldo, melihat statistik keuangan, serta impor dan ekspor transaksi Excel.",
  path: "/fitur",
  image: heroFiture.src,
});

export default async function FiturPage() {
  const cookieStore = await cookies();
  const isLoggedIn = isSessionValid(
    cookieStore.get(AUTH_TOKEN_COOKIE)?.value,
    cookieStore.get(AUTH_EXPIRED_AT_COOKIE)?.value,
  );

  return (
    <div className={`${landingInter.className} ${landingHeading.variable} flex min-h-screen flex-col bg-[#fbf7ef]`}>
      <HomeNavbar isLoggedIn={isLoggedIn} />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <section aria-labelledby="features-title" className="relative isolate overflow-hidden px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-[4.5rem]">
          <div aria-hidden="true" className="pointer-events-none absolute -top-28 -right-32 -z-10 size-64 rounded-full bg-[#ddf5e6] lg:-top-16 lg:size-80" />
          <div className="mx-auto grid w-full max-w-[70rem] items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left">
              <span className="rounded-full bg-[#c8f169] px-3 py-1 text-sm font-bold text-[#0d4f30]">
                Fitur Artoku
              </span>
              <h1 id="features-title" className="mt-6 font-(family-name:--font-landing-heading) text-4xl leading-[1.08] font-extrabold tracking-tight text-[#0d4f30] sm:text-5xl">
                Fitur Aplikasi Pencatat Keuangan Artoku
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-[#334b4a] sm:mt-6 sm:text-lg sm:leading-8">
                Catat pemasukan, pengeluaran, dan pantau aktivitas keuangan dengan mudah bersama Artoku agar keuanganmu lebih teratur.
              </p>
              <div className="mt-8 flex w-full flex-col gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:gap-4 lg:flex-wrap">
                <Link href={isLoggedIn ? DEFAULT_AUTHED_PATH : SIGN_UP_PATH} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#14864A] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#10733e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14864A]">
                  Mulai Catat
                </Link>
                <Link href="#features" className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#14864A] bg-white px-7 py-3 text-sm font-semibold text-[#0d4f30] transition-colors hover:bg-[#ddf5e6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14864A]">
                  Jelajahi Fitur
                </Link>
              </div>
            </div>
            <div className="mx-auto w-full max-w-xl">
              <Image
                src={heroFiture}
                alt="Ilustrasi fitur pencatatan keuangan Artoku"
                width={575}
                height={372}
                preload
                sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) 576px, (max-width: 1359px) calc((100vw - 144px) / 2), 608px"
                className="h-auto w-full object-contain"
              />
            </div>
          </div>
        </section>
        <MainFeaturesSection />
      </main>
      <HomeFooter />
    </div>
  );
}
