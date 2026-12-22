"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ArrowRight,
  Check,
  Flame,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import {
  ADVANCED_ITEMS,
  CATEGORIES,
  CATEGORY_MAP,
  CLUSTERS,
  STANDARD_ITEMS,
  QuizQuestion,
  generateQuizSession,
  getLevelBadgeClasses,
} from "@/lib/knowledge";
import { EngineerLevel } from "@/data/types";
import { LEVELS } from "@/data/categories";

type Phase = "setup" | "playing" | "summary";

interface AnswerRecord {
  question: QuizQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

export default function QuizPage() {
  const { progress, markSeen, recordQuizResult } = useStudy();

  const [categoryId, setCategoryId] = useState("all");
  const [level, setLevel] = useState<EngineerLevel | "All">("All");
  const [count, setCount] = useState(10);
  const [prioritizeUnseen, setPrioritizeUnseen] = useState(true);

  const [phase, setPhase] = useState<Phase>("setup");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);

  const startQuiz = () => {
    const session = generateQuizSession({
      categoryId,
      level,
      count,
      prioritizeUnseen,
      seenIds: progress.seenIds,
    });
    setQuestions(session);
    setCurrentIdx(0);
    setSelectedOpt(null);
    setStreak(0);
    setBestStreak(0);
    setXpEarned(0);
    setRecords([]);
    setPhase("playing");
  };

  const activeQ = questions[currentIdx];

  const handleSelectOption = useCallback(
    (optIndex: number) => {
      if (selectedOpt !== null || !activeQ) return;
      setSelectedOpt(optIndex);

      const isCorrect = activeQ.options[optIndex].isCorrect;
      markSeen(activeQ.item.id);

      if (isCorrect) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        const gained = 20 + Math.min(nextStreak - 1, 4) * 5;
        setXpEarned((prev) => prev + gained);
      } else {
        setStreak(0);
      }

      setRecords((prev) => [
        ...prev,
        { question: activeQ, selectedIndex: optIndex, isCorrect },
      ]);
    },
    [selectedOpt, activeQ, markSeen, streak]
  );

  const handleNext = useCallback(() => {
    if (selectedOpt === null) return;
    if (currentIdx + 1 >= questions.length) {
      const correctCount = records.filter((r) => r.isCorrect).length;
      recordQuizResult(correctCount, questions.length, xpEarned);
      setPhase("summary");
    } else {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOpt(null);
    }
  }, [selectedOpt, currentIdx, questions.length, records, recordQuizResult, xpEarned]);

  useEffect(() => {
    if (phase !== "playing") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedOpt === null && ["1", "2", "3", "4"].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (activeQ && idx < activeQ.options.length) {
          handleSelectOption(idx);
        }
      } else if (selectedOpt !== null && e.key === "Enter") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, selectedOpt, activeQ, handleSelectOption, handleNext]);

  if (phase === "setup") {
    return (
      <div className="max-w-xl mx-auto space-y-6">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
            Practice Mode
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--ink)]">
            Quiz Arena
          </h1>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            Latihan pilihan ganda terarah dari {STANDARD_ITEMS.length} konsep standar, plus {ADVANCED_ITEMS.length} soal khusus jika memilih level <strong>Advanced</strong>.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div className="space-y-2">
            <label className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold block">
              Cluster / Topik
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
            >
              <option value="all">
                {level === "Advanced"
                  ? `Semua Cluster Advanced (${ADVANCED_ITEMS.length} Soal)`
                  : `Campuran Semua Cluster (${STANDARD_ITEMS.length} Soal)`}
              </option>
              {CLUSTERS.map((cluster) => {
                const cats = CATEGORIES.filter((c) => c.clusterId === cluster.id);
                return (
                  <optgroup
                    key={cluster.id}
                    label={`Cluster ${cluster.order}: ${cluster.title}`}
                  >
                    <option value={`cluster:${cluster.id}`}>
                      Semua di {cluster.title}
                    </option>
                    {cats.map((c) => (
                      <option key={c.id} value={c.id}>
                        {String(c.part).padStart(2, "0")} — {c.title}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>

          <div className="space-y-2">
            <label className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold block">
              Level Engineer
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {(["All", ...LEVELS] as const).map((lvl) => {
                const isAdv = lvl === "Advanced";
                const active = level === lvl;
                return (
                  <button
                    key={lvl}
                    onClick={() => setLevel(lvl)}
                    className={`min-h-[42px] rounded-lg text-xs font-medium border transition-colors cursor-pointer active:scale-[0.98] ${
                      active
                        ? isAdv
                          ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                          : "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                        : isAdv
                          ? "bg-[var(--paper)] text-[var(--accent)] border-[var(--accent)]/40 hover:border-[var(--accent)]"
                          : "bg-[var(--paper)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {lvl === "All" ? "Standard" : lvl}
                  </button>
                );
              })}
            </div>
            {level === "Advanced" && (
              <p className="font-mono text-[11px] text-[var(--accent)]">
                Mode Advanced aktif — hanya mengambil dari {ADVANCED_ITEMS.length} materi internals, distributed systems, &amp; production reliability.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold block">
              Jumlah Soal
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[5, 10, 15, 20].map((n) => (
                <button
                  key={n}
                  onClick={() => setCount(n)}
                  className={`min-h-[42px] rounded-lg font-mono text-xs font-medium border transition-colors cursor-pointer active:scale-[0.98] ${
                    count === n
                      ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                      : "bg-[var(--paper)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--hairline)] cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[var(--ink)]">
                Prioritaskan kartu Not Seen
              </p>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                Utamakan konsep yang belum pernah kamu pelajari.
              </p>
            </div>
            <input
              type="checkbox"
              checked={prioritizeUnseen}
              onChange={(e) => setPrioritizeUnseen(e.target.checked)}
              className="w-5 h-5 accent-[var(--accent)] rounded cursor-pointer shrink-0"
            />
          </label>

          <button
            onClick={startQuiz}
            className="w-full min-h-[48px] rounded-xl bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 font-mono text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-opacity cursor-pointer active:scale-[0.99]"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Mulai Sesi ({count} Soal)
          </button>
        </div>
      </div>
    );
  }

  if (phase === "summary") {
    const correctCount = records.filter((r) => r.isCorrect).length;
    const accuracy = Math.round((correctCount / records.length) * 100);
    const missed = records.filter((r) => !r.isCorrect);

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
              Session Report
            </p>
            <h1 className="font-editorial text-3xl text-[var(--ink)]">
              Quiz Selesai
            </h1>
            <p className="text-sm text-[var(--ink-muted)]">
              {accuracy >= 80
                ? "Pemahaman sangat solid. Siap naik ke topik atau level berikutnya."
                : accuracy >= 50
                  ? "Cukup baik. Tinjau kembali poin yang meleset di bawah."
                  : "Awal yang bagus—setiap koreksi di bawah adalah penguat ingatan tercepat."}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-px bg-[var(--hairline)] border border-[var(--hairline)] rounded-xl overflow-hidden">
            <div className="bg-[var(--paper)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Benar
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--ink)]">
                {correctCount}/{records.length}
              </p>
            </div>
            <div className="bg-[var(--paper)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Akurasi
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1f6e4a] dark:text-[#34a874]">
                {accuracy}%
              </p>
            </div>
            <div className="bg-[var(--paper)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                XP
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--accent)]">
                +{xpEarned}
              </p>
            </div>
          </div>

          {bestStreak >= 2 && (
            <p className="font-mono text-xs text-[var(--ink-muted)] inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[var(--accent)]" />
              Best combo streak: {bestStreak}x berturut-turut
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              onClick={startQuiz}
              className="flex-1 min-h-[48px] rounded-xl bg-[var(--ink)] text-[var(--paper)] font-mono text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ulangi Sesi
            </button>
            <button
              onClick={() => setPhase("setup")}
              className="flex-1 min-h-[48px] rounded-xl border border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)] font-mono text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center cursor-pointer active:scale-[0.98]"
            >
              Ubah Pengaturan
            </button>
          </div>
        </div>

        {missed.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-editorial text-xl text-[var(--ink)]">
              Review Soal Meleset ({missed.length})
            </h2>
            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] divide-y divide-[var(--hairline)] overflow-hidden">
              {missed.map((rec, i) => (
                <div key={i} className="p-4 sm:p-5 space-y-2">
                  <p className="font-semibold text-sm text-[var(--ink)]">
                    <span className="font-mono text-xs text-[var(--ink-muted)] mr-2">
                      #{String(rec.question.item.id).padStart(3, "0")}
                    </span>
                    {rec.question.item.question}
                  </p>
                  <p className="text-xs sm:text-sm text-[#1f5e42] dark:text-[#6cc49a] leading-relaxed">
                    <strong>Jawaban:</strong> {rec.question.item.shortAnswer}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    <strong>Analogi:</strong> {rec.question.item.analogy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // PLAYING PHASE
  const cat = activeQ ? CATEGORY_MAP[activeQ.item.categoryId] : null;
  const labels = ["A", "B", "C", "D"];

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Top HUD */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 font-mono text-xs tabular-nums">
          <span className="font-semibold text-[var(--ink)]">
            {String(currentIdx + 1).padStart(2, "0")} /{" "}
            {String(questions.length).padStart(2, "0")}
          </span>
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--accent)]/12 text-[var(--accent)] font-semibold">
              <Flame className="w-3 h-3" />
              {streak}x
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="text-[var(--accent)] tabular-nums">+{xpEarned} XP</span>
          <button
            onClick={() => setPhase("setup")}
            className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            Keluar
          </button>
        </div>
      </div>

      {/* Progress Hairline */}
      <div className="h-[3px] w-full rounded-full bg-[var(--surface-muted)] overflow-hidden">
        <div
          className="h-full bg-[var(--accent)] transition-all duration-300"
          style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
        />
      </div>

      {activeQ && (
        <div className="card-stack rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-[var(--ink-muted)]">
              #{String(activeQ.item.id).padStart(3, "0")}
            </span>
            <span className="text-xs text-[var(--ink-muted)]">
              {cat?.shortTitle}
            </span>
            <span
              className={`font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${getLevelBadgeClasses(
                activeQ.item.level
              )}`}
            >
              {activeQ.item.level}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--paper)] border border-[var(--hairline)] text-[var(--ink-muted)]">
              {activeQ.quizFormat === "identify-term"
                ? "Tebak Konsep"
                : activeQ.quizFormat === "compare-xy"
                  ? "Bandingkan"
                  : "Cocokkan Skenario"}
            </span>
          </div>

          <div className="space-y-3">
            <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] leading-snug">
              {activeQ.prompt}
            </h2>

            {activeQ.promptQuote && (
              <blockquote className="rounded-xl bg-[var(--paper)] border-l-2 border-[var(--accent)] px-4 py-3.5 text-sm sm:text-[15px] text-[var(--ink)] leading-relaxed">
                &ldquo;{activeQ.promptQuote}&rdquo;
              </blockquote>
            )}
          </div>

          {/* Options — 48px+ tactile mobile buttons */}
          <div className="space-y-2.5">
            {activeQ.options.map((opt, idx) => {
              const isPicked = selectedOpt === idx;
              const isRevealed = selectedOpt !== null;

              let btnStyle =
                "border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--ink)] text-[var(--ink)]";
              if (isRevealed) {
                if (opt.isCorrect) {
                  btnStyle =
                    "border-[#1f6e4a] bg-[#eef5f0] text-[#143d2a] dark:border-[#34a874] dark:bg-[#172820] dark:text-[#b7e4ce]";
                } else if (isPicked && !opt.isCorrect) {
                  btnStyle =
                    "border-[#b91c1c] bg-[#fef2f2] text-[#7f1d1d] dark:border-[#ef4444] dark:bg-[#2c1515] dark:text-[#fecaca]";
                } else {
                  btnStyle =
                    "border-[var(--hairline)] bg-[var(--paper)]/40 text-[var(--ink-muted)] opacity-60";
                }
              }

              return (
                <button
                  key={idx}
                  disabled={isRevealed}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full min-h-[54px] text-left p-3.5 sm:p-4 rounded-xl border transition-all flex items-start gap-3 ${btnStyle} ${
                    !isRevealed ? "cursor-pointer active:scale-[0.99]" : "cursor-default"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md flex items-center justify-center font-mono text-[11px] font-bold shrink-0 mt-0.5 ${
                      isRevealed && opt.isCorrect
                        ? "bg-[#1f6e4a] text-white"
                        : isRevealed && isPicked && !opt.isCorrect
                          ? "bg-[#b91c1c] text-white"
                          : "bg-[var(--surface)] border border-[var(--hairline)] text-[var(--ink-muted)]"
                    }`}
                  >
                    {labels[idx]}
                  </span>
                  <span className="text-sm sm:text-[15px] leading-relaxed flex-1">
                    {opt.text}
                  </span>
                  {isRevealed && opt.isCorrect && (
                    <Check className="w-4 h-4 text-[#1f6e4a] dark:text-[#34a874] shrink-0 mt-1" />
                  )}
                  {isRevealed && isPicked && !opt.isCorrect && (
                    <X className="w-4 h-4 text-[#b91c1c] dark:text-[#ef4444] shrink-0 mt-1" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOpt !== null && (
            <div className="space-y-4 pt-2 border-t border-[var(--hairline)]">
              <div className="rounded-lg bg-[var(--surface-muted)] border-l-2 border-[var(--accent)] px-4 py-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] block mb-1 font-semibold">
                  Analogi Simpel
                </span>
                <p className="text-sm text-[var(--ink)] leading-relaxed">
                  {activeQ.item.analogy}
                </p>
              </div>

              <button
                onClick={handleNext}
                className="w-full min-h-[48px] rounded-xl bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 font-mono text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-opacity cursor-pointer active:scale-[0.99]"
              >
                {currentIdx + 1 >= questions.length
                  ? "Lihat Ringkasan"
                  : "Soal Berikutnya"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
