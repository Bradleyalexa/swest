"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Code2,
  Compass,
  Database,
  Eye,
  Flame,
  HelpCircle,
  Lock,
  MessageSquareQuote,
  Mic,
  Moon,
  Scale,
  Sun,
  Zap,
} from "lucide-react";
import { useStudy } from "./StudyContext";
import { QuickSearch } from "./QuickSearch";
import { AccountSyncButton } from "./AccountSyncButton";
import { KNOWLEDGE_ITEMS, getRankForXp } from "@/lib/knowledge";

const NAV_ITEMS = [
  { href: "/", label: "Overview", mobileLabel: "Home", icon: Compass },
  { href: "/cards", label: "Cards", mobileLabel: "Cards", icon: BookOpen },
  { href: "/cases", label: "Cases", mobileLabel: "Cases", icon: Scale },
  { href: "/quiz", label: "Quiz", mobileLabel: "Quiz", icon: HelpCircle },
  { href: "/trivia", label: "Trivia", mobileLabel: "Trivia", icon: Zap },
];

const DESKTOP_NAV_ITEMS = [
  ...NAV_ITEMS,
  { href: "/interview", label: "Interview", mobileLabel: "Prep", icon: Mic },
  { href: "/interview/qa", label: "Q&A", mobileLabel: "Q&A", icon: MessageSquareQuote },
];

export function Navbar() {
  const pathname = usePathname();
  const { progress, hydrated, darkMode, toggleDarkMode } = useStudy();
  const rank = getRankForXp(progress.xp);

  return (
    <>
      {/* Top Bar — Slim, editorial, hairline */}
      <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--paper)]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2 lg:gap-4">
          {/* Editorial Wordmark */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] group-hover:scale-110 transition-transform" />
            <span className="font-mono font-bold tracking-tight text-sm uppercase text-[var(--ink)]">
              SWEST
            </span>
            <span className="hidden xl:inline font-mono text-[11px] text-[var(--ink-muted)] border-l border-[var(--hairline)] pl-2.5 whitespace-nowrap">
              SWE Field Manual
            </span>
          </Link>

          {/* Desktop Navigation — minimal underline tabs */}
          <nav className="hidden md:flex items-center gap-0.5 lg:gap-1 h-full min-w-0">
            {DESKTOP_NAV_ITEMS.map((item) => {
              const active =
                item.href === "/" || item.href === "/interview"
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative h-full px-2 lg:px-3 flex items-center text-[12.5px] lg:text-[13px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "text-[var(--ink)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0 inset-x-2 h-[2px] bg-[var(--accent)] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Compact Metrics & Theme Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Global Keyword Search (Cmd+K) */}
            <QuickSearch />

            {/* Separate Portal Door for DSA Dojo (Desktop) */}
            <Link
              href="/dsa"
              title="Pintu terpisah: DSA & Algo Dojo (Python Live Coding)"
              className={`hidden md:inline-flex items-center gap-1 px-2.5 h-8 rounded-md border text-[11px] font-mono font-semibold transition-colors ${
                pathname.startsWith("/dsa")
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--accent)]/40 bg-[var(--surface)] text-[var(--accent)] hover:border-[var(--accent)]"
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>DSA</span>
            </Link>

            {/* Separate Portal Door for SQL Dojo (Desktop) */}
            <Link
              href="/sql"
              title="SQL Query Practice Dojo (Live SQLite Checker + Edge Cases)"
              className={`hidden md:inline-flex items-center gap-1 px-2.5 h-8 rounded-md border text-[11px] font-mono font-semibold transition-colors ${
                pathname.startsWith("/sql")
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--accent)]/40 bg-[var(--surface)] text-[var(--accent)] hover:border-[var(--accent)]"
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>SQL</span>
            </Link>

            {hydrated && (
              <>
                <Link
                  href="/cards"
                  title="Kartu yang sudah dilihat"
                  className="hidden xl:inline-flex items-center gap-1.5 px-2.5 h-8 rounded-md border border-[var(--hairline)] bg-[var(--surface)] text-[11px] font-mono tabular-nums text-[var(--ink)] hover:border-[var(--ink-muted)] transition-colors whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5 text-[#1f6e4a] dark:text-[#34a874]" />
                  <span>
                    {progress.seenIds.length}/{KNOWLEDGE_ITEMS.length}
                  </span>
                </Link>

                <div
                  title={`Rank: ${rank.title}`}
                  className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 h-8 rounded-md border border-[var(--hairline)] bg-[var(--surface)] text-[11px] font-mono tabular-nums text-[var(--ink)] whitespace-nowrap"
                >
                  <Flame className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{progress.xp} XP</span>
                </div>
              </>
            )}

            <AccountSyncButton />

            <Link
              href="/vault"
              title="Personal Vault (PIN Locked)"
              aria-label="Personal Vault"
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md border flex items-center justify-center transition-colors ${
                pathname.startsWith("/vault")
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>

            <button
              onClick={toggleDarkMode}
              aria-label="Ubah tema terang/gelap"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-md border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center transition-colors cursor-pointer active:scale-95"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Quick Portal Sub-Bar (zero horizontal overflow) */}
        <div className="md:hidden border-t border-[var(--hairline)]/70 px-3 py-1.5">
          <div className="grid grid-cols-4 gap-1.5">
            <Link
              href="/dsa"
              className={`h-8 rounded-md border text-[11px] font-mono font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                pathname.startsWith("/dsa")
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              <Code2 className="w-3.5 h-3.5 text-current" />
              <span>DSA</span>
            </Link>

            <Link
              href="/sql"
              className={`h-8 rounded-md border text-[11px] font-mono font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                pathname.startsWith("/sql")
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              <Database className="w-3.5 h-3.5 text-current" />
              <span>SQL</span>
            </Link>

            <Link
              href="/interview"
              className={`h-8 rounded-md border text-[11px] font-mono font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                pathname === "/interview"
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              <Mic className="w-3.5 h-3.5 text-current" />
              <span>Prep</span>
            </Link>

            <Link
              href="/interview/qa"
              className={`h-8 rounded-md border text-[11px] font-mono font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                pathname.startsWith("/interview/qa")
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              <MessageSquareQuote className="w-3.5 h-3.5 text-current" />
              <span>Q&amp;A</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Native-Style Fixed Bottom Tab Bar */}
      <nav
        aria-label="Navigasi utama mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-[var(--hairline)] bg-[var(--surface)]/95 backdrop-blur-lg pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 transition-colors active:scale-95 ${
                  active
                    ? "text-[var(--accent)]"
                    : "text-[var(--ink-muted)]"
                }`}
              >
                <div
                  className={`px-3 py-1 rounded-full transition-colors ${
                    active ? "bg-[var(--accent)]/12" : ""
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.25 : 1.75} />
                </div>
                <span className="text-[11px] font-medium tracking-tight">
                  {item.mobileLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
