import { SITE_URL } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { PWA_THEME_COLOR } from "@/lib/pwa";
import { Toaster } from "@/components/ui/sonner";
import "driver.js/dist/driver.css";
import "./globals.css";
import { ScrollToTop } from "@/components/scroll-to-top";
import { GuidanceProvider } from "@/components/guidance/guidance-provider";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Artoku",
  description: "Kelola keuangan pribadi dengan lebih mudah: catat transaksi, pantau pengeluaran, dan pahami kondisi finansialmu bersama Artoku.",
  icons: {
    icon: { url: "/icon.png", sizes: "48x48", type: "image/png" },
    apple: { url: "/pwa/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export const viewport: Viewport = { themeColor: PWA_THEME_COLOR };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className="h-full antialiased"
    >
      <body className="min-h-full bg-[#F3F3FC]">
        <GuidanceProvider>{children}</GuidanceProvider>
        <ScrollToTop />
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
