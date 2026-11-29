import localFont from "next/font/local";

export const landingInter = localFont({
  src: "../../app/fonts/inter-latin.woff2",
  weight: "400 700",
  variable: "--font-landing-inter",
  display: "swap",
});

export const landingHeading = localFont({
  src: "../../app/fonts/bricolage-grotesque-96pt-800-latin.woff2",
  weight: "800",
  variable: "--font-landing-heading",
  display: "swap",
});
