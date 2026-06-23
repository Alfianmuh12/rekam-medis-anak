import type { Metadata } from "next";
import { Lexend, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const display = Lexend({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});

const readout = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-readout",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Rekam Medis Anak",
  description: "Aplikasi rekam medis online untuk pasien anak",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`h-full antialiased ${display.variable} ${readout.variable}`}>
      <body className="min-h-full flex flex-col font-sans bg-bg text-ink-900">{children}</body>
    </html>
  );
}
