import type { Metadata } from "next";
import "./globals.css";
import Toaster from "@/components/Toaster";

export const metadata: Metadata = {
  title: "PremiumStore - Apps Premium Original Murah",
  description:
    "Marketplace aplikasi premium original: Netflix, Spotify, ChatGPT, Adobe, dan banyak lagi. Pembayaran QRIS otomatis, pengiriman instan.",
  keywords: ["premium apps", "netflix", "spotify", "chatgpt", "qris", "store"]
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
