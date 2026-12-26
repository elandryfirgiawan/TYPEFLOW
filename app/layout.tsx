import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({ subsets: ["latin", "latin-ext"], weight: ["500", "700", "800"], variable: "--font-montserrat" });

export const metadata: Metadata = {
  title: "TypeFlow",
  description: "Latihan mengetik dengan lirik lagu, artikel, atau teks apa pun yang kamu tempel sendiri. Tanpa akun.",
};
export const viewport: Viewport = { themeColor: "#0f1621" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={montserrat.variable}>
      <body>{children}</body>
    </html>
  );
}
