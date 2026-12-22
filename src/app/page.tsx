"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCcw,
  Scale,
  Zap,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SyncPanel } from "@/components/SyncPanel";
import {
  ADVANCED_ITEMS,
  CATEGORIES,
  CATEGORY_MAP,
  CLUSTERS,
  STANDARD_ITEMS,
  getLevelBadgeClasses,
  getRankForXp,
} from "@/lib/knowledge";

export default function DashboardPage() {
  const { progress, hydrated, isSeen, markSeen, clearSeen, resetProgress } =
    useStudy();
  const [spotlightRevealed, setSpotlightRevealed] = useState(false);
  const [confirmMode, setConfirmMode] = useState<"none" | "seen" | "all">(
    "none"
  );

  const totalCards = STANDARD_ITEMS.length;
  const advancedTotal = ADVANCED_ITEMS.length;
  const seenStandardCount = STANDARD_ITEMS.filter((i) =>
    progress.seenIds.includes(i.id)
  ).length;
  const seenAdvancedCount = ADVANCED_ITEMS.filter((i) =>
    progress.seenIds.includes(i.id)
  ).length;
  const seenCount = seenStandardCount;
  const unseenCount = totalCards - seenCount;
  const seenPct = Math.round((seenCount / totalCards) * 100);

  const rank = getRankForXp(progress.xp);
  const rankProgressPct = rank.nextXp
    ? Math.min(
        100,
        Math.round(
          ((progress.xp - rank.minXp) / (rank.nextXp - rank.minXp)) * 100
        )
      )
    : 100;

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrectAnswers / progress.totalAnswered) * 100)
      : null;

  // Next unseen standard card for instant momentum (Advanced stays strictly opt-in)
  const spotlightItem =
    (hydrated
      ? STANDARD_ITEMS.find((i) => !progress.seenIds.includes(i.id))
      : null) ?? STANDARD_ITEMS[0];

  const spotlightCat = CATEGORY_MAP[spotlightItem.categoryId];
  const spotlightIsSeen = hydrated && isSeen(spotlightItem.id);

  const handleRevealSpotlight = () => {
    setSpotlightRevealed((prev) => !prev);
    if (!spotlightRevealed) {
      markSeen(spotlightItem.id);
    }
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Editorial Header */}
      <section className="space-y-6 pb-6 border-b border-[var(--hairline)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
              Edition 01 • {totalCards} Core + {advancedTotal} Advanced Opt-in • {CLUSTERS.length} Clusters • {CATEGORIES.length} Tracks
            </p>
            <h1 className="font-editorial text-3xl sm:text-[42px] leading-[1.12] tracking-tight text-[var(--ink)]">
              Software Engineering,{" "}
              <span className="italic text-[var(--ink-muted)]">
                dipahami satu konsep setiap kali.
              </span>
            </h1>
            <p className="text-sm sm:text-[15px] text-[var(--ink-muted)] leading-relaxed max-w-xl">
              Ringkas, terstruktur dari level Junior hingga Staff—lengkap dengan
              analogi dunia nyata, contoh kode, dan latihan interaktif.
            </p>
          </div>

          {/* Compact Rank & Progress */}
          <div className="w-full md:w-72 shrink-0 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-4 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
                  Rank
                </p>
                <p className="font-semibold text-sm text-[var(--ink)]">
                  {hydrated ? rank.title : "—"}
                </p>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                {hydrated ? `${progress.xp} XP` : "—"}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--surface-muted)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-500"
                style={{ width: `${hydrated ? rankProgressPct : 0}%` }}
              />
            </div>
            <p className="font-mono text-[10px] text-[var(--ink-muted)] flex justify-between">
              <span>
                {rank.nextXp
                  ? `${rank.nextXp - progress.xp} XP ke level berikut`
                  : "Rank maksimal"}
              </span>
              <span className="tabular-nums">
                {hydrated ? `${seenPct}% Seen` : ""}
              </span>
            </p>
          </div>
        </div>

        {/* Hairline Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--hairline)] border border-[var(--hairline)] rounded-xl overflow-hidden">
          <div className="bg-[var(--surface)] p-3.5 sm:p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Cards Seen
            </p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-semibold tabular-nums text-[var(--ink)]">
              {hydrated ? `${seenCount}` : "—"}
              <span className="text-xs font-normal text-[var(--ink-muted)]">
                /{totalCards}
              </span>
            </p>
            <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
              {hydrated ? `${unseenCount} not seen` : "..."}
            </p>
          </div>

          <div className="bg-[var(--surface)] p-3.5 sm:p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Quiz Accuracy
            </p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-semibold tabular-nums text-[var(--ink)]">
              {hydrated ? (accuracy !== null ? `${accuracy}%` : "—") : "—"}
            </p>
            <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
              {hydrated ? `${progress.quizzesCompleted} sesi selesai` : "..."}
            </p>
          </div>

          <div className="bg-[var(--surface)] p-3.5 sm:p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Best Trivia
            </p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-semibold tabular-nums text-[var(--ink)]">
              {hydrated ? `${progress.bestTriviaScore}` : "—"}
              <span className="text-xs font-normal text-[var(--ink-muted)]">
                {" "}
                pts
              </span>
            </p>
            <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
              Rekor tertinggi
            </p>
          </div>

          <div className="bg-[var(--surface)] p-3.5 sm:p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Study Streak
            </p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-semibold tabular-nums text-[var(--ink)]">
              {hydrated ? `${progress.streak}` : "—"}
              <span className="text-xs font-normal text-[var(--ink-muted)]">
                {" "}
                hari
              </span>
            </p>
            <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
              Konsistensi harian
            </p>
          </div>
        </div>
      </section>

      {/* 4 Study Modes — Clean, tactile, zero visual clutter */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Link
          href="/cards"
          className="group rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 hover:border-[var(--ink)] transition-all active:scale-[0.99] flex flex-col justify-between gap-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[var(--ink-muted)]">
              <BookOpen className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <div>
              <h2 className="font-semibold text-base text-[var(--ink)]">
                Knowledge Cards
              </h2>
              <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] mt-1 leading-relaxed">
                Swipe &amp; balik kartu dengan analogi simpel, contoh kode, dan status Seen/Not Seen.
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-[var(--accent)] font-medium">
            Buka Deck →
          </span>
        </Link>

        <Link
          href="/cases"
          className="group rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 hover:border-[var(--ink)] transition-all active:scale-[0.99] flex flex-col justify-between gap-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[var(--ink-muted)]">
              <Scale className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <div>
              <h2 className="font-semibold text-base text-[var(--ink)]">
                Study Cases
              </h2>
              <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] mt-1 leading-relaxed">
                24 edge case &amp; trade-off nyata (verify prod, CSV 10GB, GET vs POST, FDE) + Pros/Cons.
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-[var(--accent)] font-medium">
            Uji Keputusan →
          </span>
        </Link>

        <Link
          href="/quiz"
          className="group rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 hover:border-[var(--ink)] transition-all active:scale-[0.99] flex flex-col justify-between gap-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[var(--ink-muted)]">
              <HelpCircle className="w-5 h-5 text-[var(--ink)]" strokeWidth={1.75} />
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <div>
              <h2 className="font-semibold text-base text-[var(--ink)]">
                Quiz Arena
              </h2>
              <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] mt-1 leading-relaxed">
                Pilihan ganda terarah per topik & level. Langsung dapat pembahasan dan review salah.
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-[var(--ink)] font-medium">
            Mulai Quiz →
          </span>
        </Link>

        <Link
          href="/trivia"
          className="group rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 hover:border-[var(--ink)] transition-all active:scale-[0.99] flex flex-col justify-between gap-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[var(--ink-muted)]">
              <Zap className="w-5 h-5 text-[var(--ink)]" strokeWidth={1.75} />
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <div>
              <h2 className="font-semibold text-base text-[var(--ink)]">
                Trivia Sprint
              </h2>
              <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] mt-1 leading-relaxed">
                Tebak cepat Benar atau Salah dalam mode Survival 3 Nyawa atau 60 Detik Sprint.
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-[var(--ink)] font-medium">
            Main Trivia →
          </span>
        </Link>
      </section>

      {/* Next Unseen Concept — Immediate Reading */}
      <section className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--hairline)]">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
            <span className="uppercase tracking-wider font-semibold text-[var(--accent)]">
              Berikutnya untuk dipelajari
            </span>
            <span>•</span>
            <span>
              #{String(spotlightItem.id).padStart(3, "0")} {spotlightCat?.shortTitle}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${getLevelBadgeClasses(
                spotlightItem.level
              )}`}
            >
              {spotlightItem.level}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${
                spotlightIsSeen
                  ? "bg-[#eef5f0] text-[#1f5e42] border-[#cde2d4] dark:bg-[#172820] dark:text-[#6cc49a] dark:border-[#244234]"
                  : "bg-[var(--surface-muted)] text-[var(--ink-muted)] border-[var(--hairline)]"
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

        <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] mt-4 leading-snug">
          {spotlightItem.question}
        </h2>

        {spotlightRevealed ? (
          <div className="mt-4 space-y-3.5">
            <p className="text-sm sm:text-[15px] text-[var(--ink)]/90 leading-relaxed">
              {spotlightItem.answer}
            </p>
            <div className="rounded-lg bg-[var(--surface-muted)] border-l-2 border-[var(--accent)] px-4 py-3 text-sm text-[var(--ink)]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] block mb-1 font-semibold">
                Analogi Simpel
              </span>
              {spotlightItem.analogy}
            </div>
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={handleRevealSpotlight}
                className="font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                Sembunyikan
              </button>
              <Link
                href="/cards"
                className="font-mono text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Lanjut di Focus Deck →
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <button
              onClick={handleRevealSpotlight}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 text-xs font-mono font-semibold tracking-wide uppercase transition-opacity cursor-pointer active:scale-[0.98]"
            >
              <Eye className="w-3.5 h-3.5" />
              Buka Jawaban
            </button>
          </div>
        )}
      </section>

      {/* Opt-In Advanced Deep-Dive & Interview Playbook */}
      <section className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--surface)] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-[var(--accent)] text-white">
                Advanced • Opt-In Only
              </span>
              <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                {hydrated ? `${seenAdvancedCount}/${advancedTotal} seen` : `${advancedTotal} cards`}
              </span>
            </div>
            <h2 className="font-editorial text-xl text-[var(--ink)]">
              Advanced Deep-Dive Track
            </h2>
            <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] leading-relaxed">
              B-Tree vs LSM, MVCC, Raft, Fencing Tokens, Singleflight, Tail Latency, Kafka Zero-Copy, eBPF, hingga Lock-Free CAS. Hanya tampil jika pilih level Advanced.
            </p>
          </div>
          <Link
            href="/cards?level=Advanced"
            className="min-h-[42px] px-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-mono text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98]"
          >
            Masuk Mode Advanced →
          </Link>
        </div>

        <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)]">
              micro1 AI • Hello Interview • FDE
            </span>
            <h2 className="font-editorial text-xl text-[var(--ink)]">
              Interview Playbook &amp; Anti-Panik
            </h2>
            <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] leading-relaxed">
              Cara jawab AI interviewer (Zara), Delivery Framework System Design 40 menit, kerangka FDE Pushback/De-escalation, 5-Story STAR, dan kalimat penyelamat saat blank.
            </p>
          </div>
          <Link
            href="/interview"
            className="min-h-[42px] px-4 rounded-lg bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 font-mono text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-1.5 transition-opacity active:scale-[0.98]"
          >
            Buka Interview Playbook →
          </Link>
        </div>
      </section>

      {/* 5 Clusters / 14 Curriculum Tracks — Grouped Editorial Table of Contents */}
      <section className="space-y-5">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2 className="font-editorial text-2xl text-[var(--ink)]">
              Cluster &amp; Jalur Belajar
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">
              Dikelompokkan dalam {CLUSTERS.length} cluster utama ({CATEGORIES.length} topik) — termasuk Frontend/TS, Data Workflows, hingga AI/LLM Engineering.
            </p>
          </div>
          <Link
            href="/cards"
            className="font-mono text-xs text-[var(--accent)] hover:underline shrink-0"
          >
            Semua ({totalCards}) →
          </Link>
        </div>

        <div className="space-y-4">
          {CLUSTERS.map((cluster) => {
            const clusterCats = CATEGORIES.filter(
              (c) => c.clusterId === cluster.id
            );
            const clusterItems = STANDARD_ITEMS.filter(
              (i) => CATEGORY_MAP[i.categoryId]?.clusterId === cluster.id
            );
            const clusterSeen = hydrated
              ? clusterItems.filter((i) => progress.seenIds.includes(i.id))
                  .length
              : 0;

            return (
              <div
                key={cluster.id}
                className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] overflow-hidden"
              >
                {/* Cluster Header */}
                <div className="px-4 sm:px-5 py-3.5 bg-[var(--paper)]/70 border-b border-[var(--hairline)] flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
                        Cluster {String(cluster.order).padStart(2, "0")}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--ink-muted)] tabular-nums">
                        • {hydrated ? `${clusterSeen}/${clusterItems.length} seen` : `${clusterItems.length} cards`}
                      </span>
                    </div>
                    <h3 className="font-editorial text-lg sm:text-xl text-[var(--ink)] leading-snug">
                      {cluster.title}
                    </h3>
                  </div>

                  <Link
                    href={`/cards?cluster=${cluster.id}`}
                    className="font-mono text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors shrink-0"
                  >
                    Buka Cluster →
                  </Link>
                </div>

                {/* Cluster Topic Rows */}
                <div className="divide-y divide-[var(--hairline)]">
                  {clusterCats.map((cat) => {
                    const catItems = STANDARD_ITEMS.filter(
                      (i) => i.categoryId === cat.id
                    );
                    const catSeen = hydrated
                      ? catItems.filter((i) => progress.seenIds.includes(i.id))
                          .length
                      : 0;
                    const pct = Math.round((catSeen / catItems.length) * 100);

                    return (
                      <Link
                        key={cat.id}
                        href={`/cards?category=${cat.id}`}
                        className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-[var(--surface-muted)]/60 transition-colors active:bg-[var(--surface-muted)]"
                      >
                        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                          <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums pt-0.5 sm:pt-0 w-6 shrink-0">
                            {String(cat.part).padStart(2, "0")}
                          </span>
                          <div className="w-8 h-8 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] flex items-center justify-center shrink-0 text-[var(--ink-muted)] group-hover:text-[var(--accent)] group-hover:border-[var(--accent)]/40 transition-colors">
                            <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-semibold text-sm text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                              {cat.title}
                            </h4>
                            <p className="text-xs text-[var(--ink-muted)] line-clamp-1 mt-0.5">
                              {cat.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 pl-9 sm:pl-0 shrink-0">
                          <div className="w-24 sm:w-28 h-1 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                            <div
                              className="h-full bg-[var(--accent)] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)] w-14 text-right">
                            {hydrated ? `${catSeen}/${catItems.length}` : `${catItems.length}`}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Separate Portal Door: DSA & Algo Dojo */}
      <section className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <span className="font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border border-[var(--accent)]/40 text-[var(--accent)]">
            Pintu Terpisah • Progress Independen
          </span>
          <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)]">
            DSA &amp; Algo Dojo (Python Live Coding)
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
            Tidak dicampur dengan materi SWE di atas. Berisi 32 soal latihan Brute Force vs Optimal (Easy hingga Medium: Hash Map, Two Pointers, Sliding Window, Stack, Prefix Sum, Intervals, Linked List, Trees, Graphs, Heap/DP), game Tebak Pola, dan Python Live Coding Playbook lengkap.
          </p>
        </div>
        <Link
          href="/dsa"
          className="min-h-[44px] px-4 rounded-lg bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 font-mono text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-opacity active:scale-[0.98]"
        >
          Masuk DSA Dojo →
        </Link>
      </section>

      {/* Device Sync / Transfer (No Account Needed) */}
      <SyncPanel />

      {/* Reset Controls: Clear Seen & Clear All Progress */}
      {hydrated && (
        <section className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
              Local Storage Controls
            </p>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Reset status Seen saja untuk mengulang baca, atau hapus seluruh progress lokal.
            </p>
          </div>

          {confirmMode === "none" ? (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => setConfirmMode("seen")}
                disabled={progress.seenIds.length === 0}
                className="min-h-[38px] px-3 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--ink)] disabled:opacity-40 disabled:cursor-not-allowed font-mono text-[11px] font-medium text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Clear Seen ({progress.seenIds.length})
              </button>
              <button
                onClick={() => setConfirmMode("all")}
                disabled={
                  progress.seenIds.length === 0 &&
                  progress.xp === 0 &&
                  (progress.solvedCaseIds ?? []).length === 0 &&
                  progress.bookmarkedIds.length === 0
                }
                className="min-h-[38px] px-3 rounded-lg border border-[#f4c7c7] dark:border-[#4a2020] bg-[#fef2f2] dark:bg-[#2c1515] hover:bg-[#b91c1c] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed font-mono text-[11px] font-medium text-[#991b1b] dark:text-[#fca5a5] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear All Progress
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs bg-[var(--paper)] border border-[#f4c7c7] dark:border-[#4a2020] px-3 py-2 rounded-lg">
              <span className="text-[#991b1b] dark:text-[#fca5a5]">
                {confirmMode === "seen"
                  ? "Reset semua status Seen jadi Not Seen? (XP tetap aman)"
                  : "Hapus semua Seen, XP, Streak, Quiz, Trivia & Cases?"}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    if (confirmMode === "seen") clearSeen();
                    else resetProgress();
                    setConfirmMode("none");
                  }}
                  className="px-2.5 py-1 rounded bg-[#b91c1c] text-white font-semibold cursor-pointer"
                >
                  Ya, Reset
                </button>
                <button
                  onClick={() => setConfirmMode("none")}
                  className="px-2.5 py-1 rounded bg-[var(--surface-muted)] text-[var(--ink)] cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
