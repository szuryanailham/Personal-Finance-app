import Image from "next/image";
import Link from "next/link";
import { StartLink } from "./hero-start-link";
import { landingInter } from "./landing-fonts";
import artokuLogo from "@/components/images/icons/logo-light.png";
import { DEFAULT_AUTHED_PATH, SIGN_UP_PATH } from "@/lib/auth";

interface HomeNavbarProps {
  isLoggedIn: boolean;
}

export function HomeNavbar({ isLoggedIn }: HomeNavbarProps) {
  return (
    <header className={`${landingInter.variable} sticky top-0 z-50 border-b border-[#0d4f30]/15 bg-[#fbf7ef] font-(family-name:--font-landing-inter)`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-[#14864A] focus:px-5 focus:py-3 focus:font-semibold focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-[#10733e]"
      >
        Lewati ke konten utama
      </a>
      <nav aria-label="Navigasi utama" className="mx-auto grid h-16 max-w-[70rem] grid-cols-[1fr_auto] items-center px-5 sm:px-8 lg:w-[80%] lg:px-0">
        <Link href="/" aria-label="Beranda Artoku" className="justify-self-start">
          <Image src={artokuLogo} alt="Artoku" loading="eager" className="h-10 w-auto" />
        </Link>
        <StartLink
          href={isLoggedIn ? DEFAULT_AUTHED_PATH : SIGN_UP_PATH}
          className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#14864a] px-5 text-sm font-bold text-white hover:bg-[#10733e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14864a]"
        >
          Mulai Catat
        </StartLink>
      </nav>
    </header>
  );
}
