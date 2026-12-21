"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  BrainCircuit,
  Eye,
  Flame,
  LayoutDashboard,
  Moon,
  Sun,
  Terminal,
  Zap,
} from "lucide-react";
import { useStudy } from "./StudyContext";
import { KNOWLEDGE_ITEMS, getRankForXp } from "@/lib/knowledge";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cards", label: "Knowledge Cards", icon: BookOpen },
  { href: "/quiz", label: "Quiz Arena", icon: BrainCircuit },
  { href: "/trivia", label: "Trivia Sprint", icon: Zap },
];

export function Navbar() {
  const pathname = usePathname();
  const { progress, hydrated, darkMode, toggleDarkMode } = useStudy();
  const rank = getRankForXp(progress.xp);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <Terminal className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-slate-900 dark:text-white tracking-tight text-base block">
              SWEStudy
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
              All-Level Engineer Prep
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/60 dark:border-slate-800">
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
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Stats & Theme */}
        <div className="flex items-center gap-2 sm:gap-3">
          {hydrated && (
            <>
              <Link
                href="/cards"
                title="Jumlah Knowledge Cards yang sudah dilihat"
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>
                  {progress.seenIds.length}/{KNOWLEDGE_ITEMS.length}
                </span>
              </Link>

              <div
                title={`Rank: ${rank.title}`}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 text-xs font-semibold"
              >
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{progress.xp} XP</span>
              </div>
            </>
          )}

          <button
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Bottom-style Sub-Nav */}
      <nav className="md:hidden flex items-center justify-around border-t border-slate-200/70 dark:border-slate-800/70 bg-white dark:bg-slate-950 px-2 py-1.5">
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
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                active
                  ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/50"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
