import { Flag, LockKeyhole, Zap } from "lucide-react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { landingHeading } from "@/components/home/landing-fonts";
import kokuStill from "@/components/images/illustrations/koku/hore-transparent.png";
import kokuPetualang from "@/components/images/illustrations/koku_petualang.webp";

const { props: { alt, ...animatedKoku } } = getImageProps({
  src: kokuPetualang,
  alt: "Koku",
  unoptimized: true,
  loading: "eager",
  className: "aspect-square w-full object-contain",
});

export function SignUpOnboarding() {
  return (
    <section aria-labelledby="onboarding-title" className="flex flex-1 flex-col pt-3 sm:pt-6">
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={kokuStill.src} />
          <img {...animatedKoku} alt={alt} />
        </picture>
        <p className="relative rounded-2xl border border-[#0d4f30]/15 bg-white p-3 text-sm leading-relaxed font-semibold before:absolute before:top-1/2 before:-left-[6px] before:size-2.5 before:-translate-y-1/2 before:rotate-45 before:border-b before:border-l before:border-[#0d4f30]/15 before:bg-white before:content-[''] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both motion-safe:delay-200 motion-safe:duration-500 sm:p-4">
          <strong className="mb-1 block text-[#0d4f30]">Mau bantu aku?</strong>
          Catat satu transaksi setiap hari supaya aku punya energi buat maju di Peta Keuangan.
        </p>
      </div>

      <h1 id="onboarding-title" className={`${landingHeading.className} mt-2 text-3xl leading-tight tracking-tight text-[#0d4f30] sm:text-4xl`}>
        Hai, aku Koku! Aku punya mimpi jadi Sultan.
      </h1>

      <section aria-labelledby="finance-map-title" className="mt-5 rounded-3xl bg-[#ddf5e6] p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2 text-[#0d4f30]">
          <h2 id="finance-map-title" className="font-bold">Peta Keuangan</h2>
          <span className="text-xs font-medium">Level 1</span>
        </div>
        <ol className="space-y-2">
          <li className="flex min-h-13 items-center gap-2.5 rounded-2xl border-2 border-[#eab500] bg-white px-2.5 py-2 text-sm font-bold sm:gap-3 sm:px-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#ffcf29] text-[#0d4f30]">
              <Flag aria-hidden="true" className="size-4" />
            </span>
            Catat uangmu
            <span className="ml-auto shrink-0 rounded-full bg-[#fff0b4] px-2 py-1 text-xs text-[#0d4f30]">Titik awal</span>
          </li>
          {["Kenali kebiasaanmu", "Atur anggaranmu"].map((step) => (
            <li key={step} className="flex min-h-13 items-center gap-2.5 rounded-2xl bg-white/65 px-3 py-2 text-sm text-[#38534a] sm:gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#dce9e2]">
                <LockKeyhole aria-hidden="true" className="size-4" />
              </span>
              {step}
              <span className="sr-only">(terkunci)</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[#0d4f30] sm:text-sm">
          <Zap aria-hidden="true" className="mt-0.5 size-4 shrink-0 fill-[#ffcf29] text-[#845d00]" />
          <span>Kalau kelewat sehari, energiku berkurang. Kita bisa lanjut kapan aja!</span>
        </p>
      </section>

      <div className="mt-auto space-y-4 pt-8 text-center sm:pt-12">
        <Link
          href="/sign-up?step=account"
          className="flex min-h-13 items-center justify-center rounded-full border-b-4 border-[#0d4f30] bg-[#14864a] px-4 font-bold text-white hover:bg-[#10733e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14864a]"
        >
          Mulai Bareng Koku
        </Link>
        <p className="text-sm text-[#334b4a]">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-[#10733e] underline underline-offset-4 hover:text-[#0d4f30]">
            Masuk
          </Link>
        </p>
      </div>
    </section>
  );
}
