import type { ReactNode } from "react";
import { landingHeading } from "./landing-fonts";

type LegalPageHeaderProps = {
  icon: ReactNode;
  label: string;
  title: string;
  description: string;
  updatedAt: string;
  updatedLabel: string;
};

export function LegalPageHeader({ icon, label, title, description, updatedAt, updatedLabel }: LegalPageHeaderProps) {
  return (
    <header className="relative overflow-hidden bg-[#fbf7ef] px-5 py-12 text-center sm:px-8 sm:py-16 lg:px-10">
      <div aria-hidden="true" className="pointer-events-none absolute -top-28 -right-32 size-64 rounded-full bg-[#ddf5e6] lg:-top-16 lg:size-80" />
      <div className="relative mx-auto max-w-6xl">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-[#c8f169] px-3 py-1 text-sm font-bold text-[#0d4f30]">
          {icon}
          {label}
        </p>
        <h1 className={`${landingHeading.className} mt-4 text-4xl leading-tight font-extrabold tracking-tight text-[#0d4f30] sm:text-5xl`}>
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-[66ch] text-base leading-relaxed text-[#334b4a]">
          {description}
        </p>
        <p className="mt-5 text-sm font-semibold text-[#10733e]">Terakhir diperbarui: <time dateTime={updatedAt}>{updatedLabel}</time></p>
      </div>
    </header>
  );
}
