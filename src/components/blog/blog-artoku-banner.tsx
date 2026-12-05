import Image from "next/image";
import Link from "next/link";
import mascot from "@/components/images/illustrations/koku/hore-transparent.png";
import { DEFAULT_AUTHED_PATH, SIGN_UP_PATH } from "@/lib/auth";

export function BlogArtokuBanner({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section aria-labelledby="blog-artoku-banner-title" className="@container mx-auto mt-8 max-w-[68ch] rounded-3xl bg-[#128044] text-white">
      <div className="grid items-center justify-items-start gap-4 p-5 @min-[28rem]:grid-cols-[minmax(0,1fr)_auto] @min-[28rem]:gap-6 @min-[28rem]:p-8">
        <div>
          <h2 id="blog-artoku-banner-title" className="font-(family-name:--font-landing-heading) text-2xl leading-tight font-extrabold tracking-tight @min-[36rem]:text-3xl">
            Kelola uang dengan cara yang seru!
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#e7f6ed] @min-[36rem]:text-base">
            Catat pemasukan, pengeluaran, dan tabungan untuk masa depan finansial yang lebih baik.
          </p>
          <Link
            href={isLoggedIn ? DEFAULT_AUTHED_PATH : SIGN_UP_PATH}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#c8f169] px-6 py-2 text-sm font-bold text-[#0d4f30] hover:bg-[#dbf899] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Coba Artoku
          </Link>
        </div>
        <Image src={mascot} alt="" className="order-first h-auto w-16 @min-[28rem]:order-0 @min-[28rem]:w-24 @min-[36rem]:w-32" />
      </div>
    </section>
  );
}
