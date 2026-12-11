import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

/**
 * Typography (antislop-design): display face Cabinet Grotesk (Fontshare,
 * playful/consumer category) + body Inter 400/500. Two families, three
 * weights. If Fontshare is unreachable the display falls back to Bricolage
 * Grotesque, the skill's fallback face — never to Inter-as-display.
 */
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nusantara Open Trip — Booking Open Trip Wisata Indonesia",
  description:
    "Booking open trip ke Bromo, Dieng, Labuan Bajo, Raja Ampat, dan destinasi terkenal Indonesia lainnya. Berangkat bareng, harga jelas per orang.",
};

function LogoMark() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      role="img"
      aria-label="Logo Nusantara Open Trip"
    >
      <rect width="32" height="32" rx="8" fill="#7F1D1D" />
      <path
        d="M6 22 L13 9 L17 16 L20 11 L26 22 Z"
        fill="none"
        stroke="#F8FAFC"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="23" cy="9" r="2.5" fill="#F8FAFC" />
    </svg>
  );
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <head>
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@700,800&display=swap"
        />
      </head>
      <body className={inter.variable}>
        <header className="site-header">
          <div className="header-inner">
            <Link href="/" className="brand">
              <LogoMark />
              <span className="brand-text">
                <strong>Nusantara Open Trip</strong>
                <span>Berangkat bareng, harga jelas</span>
              </span>
            </Link>
            <nav aria-label="Navigasi utama">
              <Link href="/">Beranda</Link>
              <Link href="/trips">Semua Trip</Link>
              <Link href="/bookings">Booking Saya</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="footer-inner">
            <p>
              <strong>Nusantara Open Trip</strong> — proyek portofolio. Data
              trip di halaman ini adalah sample data; ganti sebelum dipakai
              untuk penjualan sungguhan.
            </p>
            <p className="footer-note">
              Dibangun dengan Next.js App Router + TypeScript. Harga dalam
              Rupiah, per orang, belum termasuk tiket menuju meeting point.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
