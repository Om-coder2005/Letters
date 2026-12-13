import type { Metadata } from "next";
import { Caveat, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const caveat = Caveat({
  variable: "--font-hand",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "PivotNPress — Letters From The First Year",
  description:
    "A personalized digital correspondence celebrating the first anniversary of PivotNPress.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${caveat.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--paper-desk)] text-[var(--ink-charcoal)] font-sans selection:bg-[var(--postal-blue)]/15 selection:text-[var(--ink-charcoal)]">
        {children}
      </body>
    </html>
  );
}
