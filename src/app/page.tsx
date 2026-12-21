"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import { CategoryIcon } from "@/components/CategoryIcon";
import {
  CATEGORIES,
  CATEGORY_MAP,
  KNOWLEDGE_ITEMS,
  getLevelBadgeClasses,
  getRankForXp,
} from "@/lib/knowledge";

export default function DashboardPage() {
  const { progress, hydrated, isSeen, markSeen, resetProgress } = useStudy();
  const [spotlightRevealed, setSpotlightRevealed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const totalCards = KNOWLEDGE_ITEMS.length;
  const seenCount = progress.seenIds.length;
  const unseenCount = totalCards - seenCount;
  const seenPct = Math.round((seenCount / totalCards) * 100);

  const rank = getRankForXp(progress.xp);
  const rankProgressPct = rank.nextXp
    ? Math.min(
        100,
        Math.round(((progress.xp - rank.minXp) / (rank.nextXp - rank.minXp)) * 100)
      )
    : 100;

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrectAnswers / progress.totalAnswered) * 100)
      : null;

  // Recommend the next unseen concept (or first card if all seen)
  const spotlightItem =
    (hydrated
      ? KNOWLEDGE_ITEMS.find((i) => !progress.seenIds.includes(i.id))
      : null) ?? KNOWLEDGE_ITEMS[0];

  const spotlightCat = CATEGORY_MAP[spotlightItem.categoryId];
  const spotlightIsSeen = hydrated && isSeen(spotlightItem.id);

  const handleRevealSpotlight = () => {
    setSpotlightRevealed((prev) => !prev);
    if (!spotlightRevealed) {
      markSeen(spotlightItem.id);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero & Career Progress */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>220 Konsep Inti • Junior → Mid → Senior → Staff</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Belajar Software Engineering{" "}
              <span className="text-indigo-600 dark:text-indigo-400">
                tanpa jenuh.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Pahami konsep fundamental sampai arsitektur produksi lewat{" "}
              <strong className="text-slate-800 dark:text-slate-100">
                Knowledge Cards
              </strong>{" "}
              beranalogi simpel, uji pemahamanmu di{" "}
              <strong className="text-slate-800 dark:text-slate-100">
                Quiz Arena
              </strong>
              , dan latih refleks di{" "}
              <strong className="text-slate-800 dark:text-slate-100">
                Trivia Sprint
              </strong>
              .
            </p>
          </div>

          {/* Rank & XP Widget */}
          <div className="w-full lg:w-80 shrink-0 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                    Current Rank
                  </p>
                  <p className="font-bold text-slate-900 dark:text-white text-sm">
                    {hydrated ? rank.title : "Loading..."}
                  </p>
                </div>
              </div>
              <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                {hydrated ? `${progress.xp} XP` : "—"}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                  style={{ width: `${hydrated ? rankProgressPct : 0}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  {rank.nextXp
                    ? `${rank.nextXp - progress.xp} XP menuju level berikutnya`
                    : "Level tertinggi tercapai!"}
                </span>
                <span>{hydrated ? `${rankProgressPct}%` : ""}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Key Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/80">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800/70 p-3.5">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-1">
              <Eye className="w-4 h-4" />
              <span>Cards Seen</span>
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {hydrated ? `${seenCount} / ${totalCards}` : "—"}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {hydrated ? `${unseenCount} belum dilihat (${seenPct}%)` : "..."}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800/70 p-3.5">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-semibold mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Akurasi Quiz</span>
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {hydrated ? (accuracy !== null ? `${accuracy}%` : "Belum ada") : "—"}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {hydrated ? `${progress.quizzesCompleted} sesi selesai` : "..."}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800/70 p-3.5">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-semibold mb-1">
              <Trophy className="w-4 h-4" />
              <span>Best Trivia</span>
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {hydrated ? `${progress.bestTriviaScore} pts` : "—"}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Rekor terbaikmu
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800/70 p-3.5">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-semibold mb-1">
              <Flame className="w-4 h-4" />
              <span>Study Streak</span>
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {hydrated ? `${progress.streak} hari` : "—"}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Belajar sedikit tiap hari
            </p>
          </div>
        </div>
      </section>

      {/* 3 Game / Study Modes */}
      <section className="grid md:grid-cols-3 gap-4">
        <Link
          href="/cards"
          className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                Seen / Not Seen Info
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                Knowledge Cards
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Kartu belajar interaktif 3D-flip lengkap dengan penjelasan ringkas, contoh kode, analogi simpel, dan status Seen/Not Seen.
              </p>
            </div>
          </div>
          <div className="mt-5 flex items-center text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            <span>Mulai Baca Kartu</span>
            <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          href="/quiz"
          className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-emerald-400 dark:hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Combo & XP
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Quiz Arena
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Pilihan ganda adaptif per topik & level (Junior–Staff). Dapat pembahasan instan dan review soal yang salah.
              </p>
            </div>
          </div>
          <div className="mt-5 flex items-center text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            <span>Main Quiz Sekarang</span>
            <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          href="/trivia"
          className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-amber-400 dark:hover:border-amber-500 hover:shadow-md transition-all flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                Survival & 60s Sprint
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                Trivia Sprint
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Tebak cepat Benar atau Salah! Mode 3 Nyawa Survival atau 60 Detik Lightning untuk melatih intuisi engineer.
              </p>
            </div>
          </div>
          <div className="mt-5 flex items-center text-sm font-semibold text-amber-600 dark:text-amber-400">
            <span>Gas Trivia Sprint</span>
            <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </section>

      {/* Interactive Card of the Day */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Konsep Hari Ini
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              • #{spotlightItem.id} {spotlightCat?.shortTitle}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getLevelBadgeClasses(
                spotlightItem.level
              )}`}
            >
              {spotlightItem.level}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                spotlightIsSeen
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60"
                  : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
              }`}
            >
              {spotlightIsSeen ? (
                <>
                  <Eye className="w-3 h-3" /> Seen
                </>
              ) : (
                <>
                  <EyeOff className="w-3 h-3" /> Not Seen
                </>
              )}
            </span>
          </div>
        </div>

        <p className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">
          {spotlightItem.question}
        </p>

        {spotlightRevealed ? (
          <div className="mt-4 space-y-3 animate-in fade-in duration-200">
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {spotlightItem.answer}
            </p>
            <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50 p-3.5 text-sm text-amber-900 dark:text-amber-200">
              <span className="font-semibold">Analogi Simpel: </span>
              {spotlightItem.analogy}
            </div>
            <button
              onClick={handleRevealSpotlight}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              Sembunyikan jawaban
            </button>
          </div>
        ) : (
          <div className="mt-4">
            <button
              onClick={handleRevealSpotlight}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Lihat Jawaban & Analogi
            </button>
          </div>
        )}
      </section>

      {/* 11 Learning Tracks */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Jelajahi 11 Jalur Belajar
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              200 Q&A fundamental + 20 konsep CS & Engineering Craft pilihan. Klik topik untuk langsung belajar.
            </p>
          </div>
          <Link
            href="/cards"
            className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
          >
            Lihat semua →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((cat) => {
            const catItems = KNOWLEDGE_ITEMS.filter((i) => i.categoryId === cat.id);
            const catSeen = hydrated
              ? catItems.filter((i) => progress.seenIds.includes(i.id)).length
              : 0;
            const pct = Math.round((catSeen / catItems.length) * 100);

            return (
              <Link
                key={cat.id}
                href={`/cards?category=${cat.id}`}
                className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-sm transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs"
                    style={{ backgroundColor: cat.accentHex }}
                  >
                    <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-400">
                        Part {cat.part}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-medium">
                    <span className="text-slate-500 dark:text-slate-400">
                      {hydrated ? `${catSeen}/${catItems.length} Seen` : `${catItems.length} cards`}
                    </span>
                    <span className="text-slate-700 dark:text-slate-300 font-semibold">
                      {hydrated ? `${pct}%` : "0%"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: cat.accentHex,
                      }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Reset Progress Footer Action */}
      {hydrated && (progress.seenIds.length > 0 || progress.xp > 0) && (
        <div className="flex justify-end pt-2">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset progress belajar
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3 py-1.5 rounded-xl">
              <span className="text-rose-700 dark:text-rose-300 font-medium">
                Yakin hapus semua Seen & XP?
              </span>
              <button
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="px-2 py-0.5 rounded-md bg-rose-600 text-white font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
