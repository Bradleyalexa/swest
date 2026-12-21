"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Flame,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import {
  CATEGORIES,
  CATEGORY_MAP,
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

  // Setup state
  const [categoryId, setCategoryId] = useState("all");
  const [level, setLevel] = useState<EngineerLevel | "All">("All");
  const [count, setCount] = useState(10);
  const [prioritizeUnseen, setPrioritizeUnseen] = useState(true);

  // Game state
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

      let gained = 0;
      if (isCorrect) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        gained = 20 + Math.min(nextStreak - 1, 4) * 5;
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

  // Keyboard shortcuts: 1-4 to pick option, Enter to continue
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
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Quiz Arena
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Uji pemahaman Software Engineering lewat pilihan ganda interaktif. Setiap jawaban langsung disertai penjelasan & analogi simpel.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xs">
          {/* Topic */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pilih Topik
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            >
              <option value="all">Campuran Semua Topik (220 Soal)</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  Part {c.part}: {c.title}
                </option>
              ))}
            </select>
          </div>

          {/* Level */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Level Engineer
            </label>
            <div className="grid grid-cols-5 gap-2">
              {(["All", ...LEVELS] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLevel(lvl)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    level === lvl
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                      : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-400"
                  }`}
                >
                  {lvl === "All" ? "Semua" : lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Question Count */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Jumlah Soal
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[5, 10, 15, 20].map((n) => (
                <button
                  key={n}
                  onClick={() => setCount(n)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    count === n
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                      : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400"
                  }`}
                >
                  {n} Soal
                </button>
              ))}
            </div>
          </div>

          {/* Prioritize Unseen */}
          <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Prioritaskan kartu Not Seen
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Utamakan konsep yang belum pernah kamu buka agar cepat melengkapi materi.
              </p>
            </div>
            <input
              type="checkbox"
              checked={prioritizeUnseen}
              onChange={(e) => setPrioritizeUnseen(e.target.checked)}
              className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
            />
          </label>

          <button
            onClick={startQuiz}
            className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Mulai Quiz ({count} Soal)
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
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-5 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Quiz Selesai!
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {accuracy >= 80
                ? "Mantap! Pemahamanmu sudah sangat solid."
                : accuracy >= 50
                  ? "Bagus! Review soal yang meleset di bawah biar makin nempel."
                  : "Awal yang keren! Setiap kesalahan adalah bahan belajar paling cepat."}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-200/70 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Skor</p>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {correctCount}/{records.length}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-200/70 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Akurasi</p>
              <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                {accuracy}%
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-200/70 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">XP Didapat</p>
              <p className="text-xl font-bold text-amber-600 dark:text-amber-400">
                +{xpEarned}
              </p>
            </div>
          </div>

          {bestStreak >= 2 && (
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-current" /> Best Combo Streak: {bestStreak}x berturut-turut!
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={startQuiz}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Main Lagi
            </button>
            <button
              onClick={() => setPhase("setup")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              Ubah Pengaturan
            </button>
          </div>
        </div>

        {/* Review Missed Questions */}
        {missed.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Review Soal yang Meleset ({missed.length})
            </h2>
            <div className="space-y-3">
              {missed.map((rec, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-rose-200/70 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-4 space-y-2"
                >
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    #{rec.question.item.id} — {rec.question.item.question}
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl p-2.5">
                    <strong>Jawaban Benar:</strong> {rec.question.item.shortAnswer}
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-200">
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
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top HUD */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Soal {currentIdx + 1} / {questions.length}
          </span>
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 text-xs font-bold animate-bounce">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {streak}x Combo!
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="text-amber-600 dark:text-amber-400">+{xpEarned} XP</span>
          <button
            onClick={() => setPhase("setup")}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            Keluar
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      {activeQ && (
        <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold text-slate-400">
              #{activeQ.item.id}
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300">
              {cat?.shortTitle}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getLevelBadgeClasses(
                activeQ.item.level
              )}`}
            >
              {activeQ.item.level}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
            {activeQ.item.question}
          </h2>

          {/* Options */}
          <div className="space-y-2.5">
            {activeQ.options.map((opt, idx) => {
              const isPicked = selectedOpt === idx;
              const isRevealed = selectedOpt !== null;

              let btnStyle =
                "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-indigo-400 dark:hover:border-indigo-500 text-slate-800 dark:text-slate-200";
              if (isRevealed) {
                if (opt.isCorrect) {
                  btnStyle =
                    "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 ring-1 ring-emerald-500/40";
                } else if (isPicked && !opt.isCorrect) {
                  btnStyle =
                    "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100 ring-1 ring-rose-500/40";
                } else {
                  btnStyle =
                    "border-slate-200/60 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-950/30 text-slate-400 dark:text-slate-500 opacity-70";
                }
              }

              return (
                <button
                  key={idx}
                  disabled={isRevealed}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3 ${btnStyle} ${
                    !isRevealed ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      isRevealed && opt.isCorrect
                        ? "bg-emerald-600 text-white"
                        : isRevealed && isPicked && !opt.isCorrect
                          ? "bg-rose-600 text-white"
                          : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {labels[idx]}
                  </span>
                  <span className="text-sm sm:text-base leading-relaxed flex-1">
                    {opt.text}
                  </span>
                  {isRevealed && opt.isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  {isRevealed && isPicked && !opt.isCorrect && (
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation after picking */}
          {selectedOpt !== null && (
            <div className="space-y-3 pt-2 animate-in fade-in duration-200">
              <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50 p-4 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Analogi & Penjelasan Mudah</span>
                </div>
                <p className="text-sm text-amber-950 dark:text-amber-200 leading-relaxed">
                  {activeQ.item.analogy}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Konsep ini otomatis ditandai Seen
                </span>
                <button
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {currentIdx + 1 >= questions.length
                    ? "Lihat Hasil"
                    : "Soal Berikutnya"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
