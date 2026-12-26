import type { Metadata } from "next";
import { CartProvider } from "@/features/cart/context";
import { DemoSync } from "@/lib/client";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Toko Alat Tulis · Semua kebutuhan, satu tempat",
    template: "%s · Toko Alat Tulis",
  },
  description:
    "Alat tulis, print, dan fotocopy untuk kebutuhan sehari-hari, kantor, dan sekolah di Papua. Demo interaktif.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <a className="skip-link" href="#main">
          Lewati ke konten
        </a>
        <CartProvider>
          <DemoSync />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
