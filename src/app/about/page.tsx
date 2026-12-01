import { createPageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import { ArrowDown, ArrowUp, ChartLine, Heart, Sprout, Users } from "lucide-react";
import greetingMascot from "@/components/images/icons/greating-mascot.gif";
import thinkingMascot from "@/components/images/illustrations/koku/hmm-transparent.png";
import cheeringMascot from "@/components/images/illustrations/koku/hore-transparent.png";
import winkingMascot from "@/components/images/illustrations/koku/tenang-transparent.png";
import { cookies } from "next/headers";
import { HomeNavbar } from "@/components/home/home-navbar";
import { HomeFooter } from "@/components/home/home-footer";
import { AUTH_EXPIRED_AT_COOKIE, AUTH_TOKEN_COOKIE, DEFAULT_AUTHED_PATH, isSessionValid, SIGN_UP_PATH } from "@/lib/auth";

const aboutInter = localFont({
  src: "../fonts/inter-latin.woff2",
  weight: "400 700",
  display: "swap",
});

const aboutHeading = localFont({
  src: "../fonts/bricolage-grotesque-96pt-800-latin.woff2",
  weight: "800",
  display: "swap",
});

export const metadata: Metadata = createPageMetadata({
  title: "Tentang Artoku | Aplikasi Pencatat Keuangan Pribadi",
  description: "Kenali Artoku, aplikasi pencatat keuangan pribadi untuk mencatat pemasukan dan pengeluaran, mengelola saldo, serta memantau kondisi keuangan Anda.",
  path: "/about",
});

const FINANCE_FEATURES = [
  {
    number: "01",
    title: "Catat Pemasukan",
    description: "Catat setiap uang yang masuk agar sumber pemasukan lebih mudah dipantau.",
    Icon: ArrowDown,
    iconClass: "bg-[#ddf5e6] text-[#10733e]",
    numberClass: "text-[#b5d9c7]",
    exampleLabel: "Gaji",
    exampleAmount: "+Rp 4.360.000",
    amountClass: "text-[#10733e]",
  },
  {
    number: "02",
    title: "Catat Pengeluaran",
    description: "Pantau pengeluaran harian untuk memahami bagaimana uang digunakan.",
    Icon: ArrowUp,
    iconClass: "bg-[#ffdbd1] text-[#b93d2f]",
    numberClass: "text-[#f4c5bb]",
    exampleLabel: "Makan siang",
    exampleAmount: "-Rp 28.000",
    amountClass: "text-[#b93d2f]",
  },
  {
    number: "03",
    title: "Pantau Kondisi Keuangan",
    description: "Lihat riwayat transaksi dan pantau aktivitas keuangan pribadi dalam satu tempat.",
    Icon: ChartLine,
    iconClass: "bg-[#d5f497] text-[#0d4f30]",
    numberClass: "text-[#bcd0c5]",
    exampleLabel: "Total saldo",
    exampleAmount: "Rp 1.875.600",
    amountClass: "text-[#0d4f30]",
  },
] as const;

export default async function AboutPage() {
  const cookieStore = await cookies();
  const isLoggedIn = isSessionValid(
    cookieStore.get(AUTH_TOKEN_COOKIE)?.value,
    cookieStore.get(AUTH_EXPIRED_AT_COOKIE)?.value,
  );

  return (
    <div className="min-h-screen bg-white">
      <HomeNavbar isLoggedIn={isLoggedIn} />
      <main id="main-content" tabIndex={-1}>
        <section
          aria-labelledby="about-hero-title"
          className={`${aboutInter.className} relative isolate overflow-hidden bg-[#fbf7ef] px-5 py-12 sm:px-8 sm:py-15`}
        >
          <div aria-hidden="true" className="pointer-events-none absolute -top-18 -left-20 -z-10 size-74 rounded-full bg-[#ddf5e6]" />
          <div className="mx-auto grid max-w-[54.25rem] items-center gap-10 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#c8f169] px-3 py-1 text-xs font-bold text-[#0d4f30]">
                <Heart aria-hidden="true" className="size-3 fill-current" />
                Tentang Artoku
              </p>
              <h1 id="about-hero-title" className={`${aboutHeading.className} mt-4 max-w-[9.4em] text-[clamp(2.25rem,5vw,3.25rem)] leading-[1.04] font-extrabold tracking-[-0.035em] text-[#0d4f30]`}>
                Kenali Artoku, pahami kondisi keuanganmu lebih baik.
              </h1>
              <p className="mt-4 text-base leading-snug text-[#334b4a]">
                Artoku (MyArtoku) adalah aplikasi pencatat keuangan pribadi yang membantu kamu mencatat dan mengelola pemasukan, pengeluaran, serta tabungan dalam satu tempat dengan mudah.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#334b4a]">
                Lewat ringkasan dan visualisasi keuangan, kamu jadi paham ke mana uangmu pergi dan pelan-pelan membangun kebiasaan yang lebih baik.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href={isLoggedIn ? DEFAULT_AUTHED_PATH : SIGN_UP_PATH} className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#128247] px-6 text-sm font-bold text-white hover:bg-[#10733e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128247]">
                  Mulai Catat
                </Link>
                <Link href="#cerita-kami" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[#128247] bg-white px-6 text-sm font-bold text-[#0d4f30] hover:bg-[#ddf5e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128247]">
                  Baca cerita kami
                  <ArrowDown aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            </div>
            <div className="relative isolate mx-auto w-full max-w-[20rem]">
              <div aria-hidden="true" className="absolute inset-x-0 inset-y-4 -z-10 -rotate-3 rounded-[1.75rem] bg-[#e0f0ad]" />
              <div className="rounded-[1.75rem] border border-[#e9eeec] bg-white px-5 pt-6 pb-5 text-center shadow-[0_12px_22px_-12px_#0005,0_4px_8px_-5px_#0003]">
                <Image src={greetingMascot} alt="" unoptimized className="mx-auto h-auto w-36" />
                <p className={`${aboutHeading.className} text-lg font-extrabold text-[#0d4f30]`}>Halo, aku Koku!</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#334b4a]">
                  Aku temani kamu mencatat, dari transaksi pertama sampai jadi kebiasaan.
                </p>
                <ul className="mt-4 flex flex-wrap justify-center gap-1.5 text-[0.6875rem] font-bold text-[#153b36]">
                  <li className="rounded-full bg-[#ddf5e6] px-2.5 py-1">Pemasukan</li>
                  <li className="rounded-full bg-[#ffdbd1] px-2.5 py-1">Pengeluaran</li>
                  <li className="rounded-full bg-[#d5f497] px-2.5 py-1">Tabungan</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
        <section
          id="cerita-kami"
          aria-labelledby="our-story-title"
          className={`${aboutInter.className} scroll-mt-[4.5rem] bg-[#fbf7ef] px-5 pt-8 pb-14 sm:px-8 sm:pb-16`}
        >
          <div className="mx-auto grid max-w-[54.25rem] items-center gap-7 md:grid-cols-2">
            <figure className="flex flex-col justify-between gap-6 rounded-[1.75rem] bg-[#ffdbd1] p-6 sm:p-7 md:min-h-64">
              <blockquote className={`${aboutHeading.className} text-2xl leading-[1.1] font-extrabold text-[#102b2d] sm:text-[1.75rem]`}>
                <p>“Uang bulanan kok cepat berkurang, ya? Perginya ke mana?”</p>
              </blockquote>
              <figcaption className="flex items-end justify-between gap-3 text-sm font-medium text-[#334b4a]">
                <span>Pertanyaan yang sering muncul di akhir bulan.</span>
                <Image src={thinkingMascot} alt="" className="h-auto w-20 shrink-0" />
              </figcaption>
            </figure>
            <div>
              <p className="text-sm font-bold tracking-wide text-[#10733e] uppercase">Cerita Kami</p>
              <h2 id="our-story-title" className={`${aboutHeading.className} mt-2 max-w-[12em] text-3xl leading-none font-extrabold tracking-tight text-[#0d4f30] sm:text-4xl`}>
                Mengapa Artoku dibuat?
              </h2>
              <div className="mt-4 space-y-3 text-base leading-relaxed text-[#334b4a]">
                <p>
                  Pernah merasa uang bulanan mulai berkurang tanpa tahu ke mana uang itu digunakan? Hal ini sering dialami mahasiswa dan pekerja muda yang baru mengelola keuangannya sendiri, terutama ketika mencatat transaksi belum jadi kebiasaan.
                </p>
                <p>
                  Dari situlah Artoku dikembangkan: solusi sederhana yang tidak hanya membantu mencatat, tetapi juga membangun kesadaran dalam mengelola uang dan mengambil keputusan finansial.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section
          aria-labelledby="about-benefits-title"
          className={`${aboutInter.className} bg-[#0d4f30] px-5 py-14 sm:px-8 sm:py-16`}
        >
          <div className="mx-auto max-w-[54.25rem]">
            <header>
              <p className="text-sm font-bold tracking-wide text-[#c8f169] uppercase">
                Manfaat dan Kemampuan
              </p>
              <h2 id="about-benefits-title" className={`${aboutHeading.className} mt-2 max-w-[15em] text-3xl leading-none font-extrabold tracking-tight text-white sm:text-4xl`}>
                Apa yang bisa kamu lakukan dengan Artoku?
              </h2>
            </header>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {FINANCE_FEATURES.map(({ number, title, description, Icon, iconClass, numberClass, exampleLabel, exampleAmount, amountClass }) => (
                <li key={title} className="flex flex-col rounded-[1.375rem] bg-white p-4.5">
                  <div aria-hidden="true" className="flex items-center justify-between">
                    <span className={`grid size-11 place-items-center rounded-xl ${iconClass}`}>
                      <Icon className="size-5" />
                    </span>
                    <span className={`${aboutHeading.className} text-2xl font-extrabold ${numberClass}`}>
                      {number}
                    </span>
                  </div>
                  <h3 className={`${aboutHeading.className} mt-3 text-lg font-extrabold text-[#102b2d]`}>
                    {title}
                  </h3>
                  <p className="mt-2 mb-4 text-sm leading-relaxed text-[#334b4a]">
                    {description}
                  </p>
                  <dl className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-xl bg-[#fbf7ef] px-2.5 py-2 text-xs font-bold">
                    <dt className="text-[#102b2d]">{exampleLabel}</dt>
                    <dd className={`whitespace-nowrap tabular-nums ${amountClass}`}>{exampleAmount}</dd>
                  </dl>
                  <p className="mt-1.5 text-xs text-[#526664]">Contoh data</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section
          aria-labelledby="our-team-title"
          className={`${aboutInter.className} bg-[#fbf7ef] px-5 py-14 sm:px-8 sm:py-[4.5rem]`}
        >
          <div className="mx-auto grid max-w-[54.25rem] items-center gap-6 rounded-[1.75rem] border border-[#e2e8e4] bg-white p-6 sm:p-7 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <div>
              <p className="text-sm font-bold tracking-wide text-[#10733e] uppercase">Tim Kami</p>
              <h2 id="our-team-title" className={`${aboutHeading.className} mt-2 text-3xl leading-none font-extrabold tracking-tight text-[#0d4f30] sm:text-4xl`}>
                Siapa di balik Artoku?
              </h2>
              <div className="mt-4 space-y-3 text-base leading-relaxed text-[#334b4a]">
                <p>
                  Artoku adalah produk digital yang terus dikembangkan untuk membantu masyarakat membangun kebiasaan mencatat keuangan pribadi.
                </p>
                <p>
                  Saat ini Artoku masih dalam tahap pengembangan dan penyempurnaan berdasarkan pengalaman serta masukan pengguna.
                </p>
              </div>
              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                <li className="flex items-start gap-2 rounded-xl bg-[#ddf5e6] p-3 text-sm font-semibold text-[#102b2d]">
                  <Sprout aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#10733e]" />
                  Terus tumbuh bersama masukan pengguna
                </li>
                <li className="flex items-start gap-2 rounded-xl bg-[#e2f6b2] p-3 text-sm font-semibold text-[#102b2d]">
                  <Users aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#0d4f30]" />
                  Dibangun dari kebutuhan nyata penggunanya
                </li>
              </ul>
            </div>
            <div className="rounded-[1.375rem] bg-[#dff5a6] p-6 text-center">
              <Image src={winkingMascot} alt="" className="mx-auto h-auto w-32" />
              <p className={`${aboutHeading.className} mx-auto max-w-[16rem] text-base leading-snug font-extrabold text-[#0d4f30]`}>
                Kami percaya produk yang bermanfaat dibangun dengan memahami kebutuhan nyata penggunanya.
              </p>
            </div>
          </div>
        </section>
        <section
          aria-labelledby="about-contact-title"
          className={`${aboutInter.className} bg-[#fbf7ef] px-5 pb-14 sm:px-8 sm:pb-[4.5rem]`}
        >
          <div className="mx-auto grid max-w-[54.25rem] items-center gap-6 rounded-[1.75rem] bg-[#128247] p-6 text-white sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:p-9">
            <div>
              <h2 id="about-contact-title" className={`${aboutHeading.className} text-2xl leading-tight font-extrabold sm:text-[1.75rem]`}>
                Punya pertanyaan atau masukan?
              </h2>
              <p className="mt-2 max-w-[55ch] text-base leading-relaxed">
                Hubungi kami lewat halaman Kontak. Kamu juga bisa membaca bagaimana datamu dikelola di Kebijakan Privasi.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link href="/contact" className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#c8f169] px-6 text-sm font-bold text-[#0d4f30] hover:bg-[#dff5a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Hubungi Kami
                </Link>
                <Link href="/kebijakan-pivasi" className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/80 px-6 text-sm font-bold text-white hover:bg-[#0d4f30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Kebijakan Privasi
                </Link>
              </div>
            </div>
            <Image src={cheeringMascot} alt="" className="mx-auto h-auto w-28 sm:w-32" />
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
