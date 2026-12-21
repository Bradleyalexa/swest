import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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

export const metadata: Metadata = {
  title: "SWEStudy — Interactive Software Engineering Study Hub",
  description:
    "Belajar Software Engineering untuk semua level (Junior hingga Staff) lewat Knowledge Cards, Quiz Arena, dan Trivia Sprint yang interaktif dan mudah dipahami.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
        <StudyProvider>
          <Navbar />
          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {children}
          </main>
          <footer className="border-t border-slate-200/70 dark:border-slate-800/70 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
            SWEStudy • 220 Curated Software Engineering Concepts (Junior → Staff) • Progress tersimpan otomatis di browser
          </footer>
        </StudyProvider>
      </body>
    </html>
  );
}
