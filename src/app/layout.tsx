import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { StudyProvider } from "@/components/StudyContext";
import { Navbar } from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "SWEST — Software Engineering Field Manual & Study Deck",
  description:
    "235 konsep inti Software Engineering (Junior hingga Staff), lengkap dengan Knowledge Cards, Quiz, Trivia Sprint, dan Data Workflows.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#111110" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[var(--paper)] text-[var(--ink)] transition-colors selection:bg-[#c84b28]/20 selection:text-[#c84b28]">
        <StudyProvider>
          <Navbar />
          <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-12 overflow-x-clip">
            {children}
          </main>
          <footer className="hidden md:block border-t border-[var(--hairline)] py-6 text-center font-mono text-[11px] tracking-wide text-[var(--ink-muted)]">
            SWEST • 311 CORE + 30 ADVANCED OPT-IN • 7 CLUSTERS • 16 TRACKS • 24 CASES • 32 DSA
          </footer>
        </StudyProvider>
      </body>
    </html>
  );
}
