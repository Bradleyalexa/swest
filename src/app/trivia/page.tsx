"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Flame,
  Heart,
  Play,
  RotateCcw,
  Shield,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import {
  CATEGORIES,
  CATEGORY_MAP,
  generateBalancedTriviaDeck,
  getLevelBadgeClasses,
} from "@/lib/knowledge";
import { EngineerLevel, KnowledgeItem } from "@/data/types";
import { LEVELS } from "@/data/categories";

type TriviaMode = "survival" | "lightning";
type Phase = "setup" | "playing" | "gameover";

interface TriviaMiss {
  item: KnowledgeItem;
  userSaidTrue: boolean;
}

export default function TriviaPage() {
  const { progress, markSeen, recordTriviaResult } = useStudy();

  // Setup
  const [mode, setMode] = useState<TriviaMode>("survival");
  const [categoryId, setCategoryId] = useState("all");
  const [level, setLevel] = useState<EngineerLevel | "All">("All");

  // Gameplay
  const [phase, setPhase] = useState<Phase>("setup");
  const [deck, setDeck] = useState<KnowledgeItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    explanation: string;
  } | null>(null);
  const [misses, setMisses] = useState<TriviaMiss[]>([]);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const finishGame = useCallback(
    (finalScore: number, finalCorrect: number) => {
      const xp = finalCorrect * 15;
      setIsNewRecord(finalScore > progress.bestTriviaScore && finalScore > 0);
      recordTriviaResult(finalScore, xp);
      setPhase("gameover");
    },
    [progress.bestTriviaScore, recordTriviaResult]
  );

  const startTrivia = () => {
    const generated = generateBalancedTriviaDeck({ categoryId, level });
    setDeck(generated);
    setIdx(0);
    setHearts(3);
    setTimeLeft(60);
    setScore(0);
    setStreak(0);
    setAnsweredCount(0);
    setCorrectCount(0);
    setFeedback(null);
    setMisses([]);
    setIsNewRecord(false);
    setPhase("playing");
  };

  // Countdown timer for Lightning mode
  useEffect(() => {
    if (phase !== "playing" || mode !== "lightning") return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          queueMicrotask(() => finishGame(score, correctCount));
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, mode, score, correctCount, finishGame]);

  const currentItem = deck[idx];

  const handleAnswer = useCallback(
    (saidTrue: boolean) => {
      if (!currentItem || feedback !== null) return;

      const isCorrect = saidTrue === currentItem.trivia.isTrue;
      markSeen(currentItem.id);
      setAnsweredCount((c) => c + 1);

      let nextScore = score;
      let nextCorrect = correctCount;

      if (isCorrect) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        const pts = 100 + Math.min(nextStreak - 1, 5) * 25;
        nextScore = score + pts;
        nextCorrect = correctCount + 1;
        setScore(nextScore);
        setCorrectCount(nextCorrect);
      } else {
        setStreak(0);
        setMisses((prev) => [...prev, { item: currentItem, userSaidTrue: saidTrue }]);
        if (mode === "survival") {
          const nextHearts = hearts - 1;
          setHearts(nextHearts);
          if (nextHearts <= 0) {
            setFeedback({
              isCorrect: false,
              explanation: currentItem.trivia.explanation,
            });
            setTimeout(() => finishGame(nextScore, nextCorrect), 1400);
            return;
          }
        }
      }

      setFeedback({
        isCorrect,
        explanation: currentItem.trivia.explanation,
      });
    },
    [currentItem, feedback, markSeen, score, correctCount, streak, mode, hearts, finishGame]
  );

  const handleNext = useCallback(() => {
    if (feedback === null) return;
    if (idx + 1 >= deck.length) {
      finishGame(score, correctCount);
      return;
    }
    setIdx((i) => i + 1);
    setFeedback(null);
  }, [feedback, idx, deck.length, finishGame, score, correctCount]);

  // Keyboard shortcuts
  useEffect(() => {
    if (phase !== "playing") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (feedback === null) {
        if (e.key.toLowerCase() === "t" || e.key === "ArrowLeft") {
          e.preventDefault();
          handleAnswer(true);
        } else if (e.key.toLowerCase() === "f" || e.key === "ArrowRight") {
          e.preventDefault();
          handleAnswer(false);
        }
      } else if (e.key === "Enter" || e.code === "Space") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, feedback, handleAnswer, handleNext]);

  if (phase === "setup") {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
            <Zap className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Trivia Sprint
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Tebak cepat pernyataan Software Engineering — <strong>Benar</strong> atau{" "}
            <strong>Salah</strong>! Cocok buat pemanasan otak biar tidak jenuh.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xs">
          {/* Mode selector */}
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              onClick={() => setMode("survival")}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                mode === "survival"
                  ? "border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 ring-1 ring-amber-500/40"
                  : "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-amber-300"
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <Shield className="w-4 h-4 text-rose-500" />
                Survival (3 Nyawa)
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Santai tanpa timer. Salah 3 kali game over. Bangun combo setinggi mungkin!
              </p>
            </button>

            <button
              onClick={() => setMode("lightning")}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                mode === "lightning"
                  ? "border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 ring-1 ring-amber-500/40"
                  : "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-amber-300"
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <Clock className="w-4 h-4 text-amber-500" />
                60s Lightning Sprint
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Berpacu dengan waktu 60 detik! Jawab sebanyak mungkin pernyataan dengan tepat.
              </p>
            </button>
          </div>

          {/* Filters */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Topik
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              >
                <option value="all">Semua Topik</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    Part {c.part}: {c.shortTitle}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as EngineerLevel | "All")}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              >
                <option value="All">Semua Level</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {progress.bestTriviaScore > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50 text-xs">
              <span className="font-medium text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                Rekor Terbaikmu Saat Ini
              </span>
              <span className="font-bold text-amber-700 dark:text-amber-300 text-sm">
                {progress.bestTriviaScore} pts
              </span>
            </div>
          )}

          <button
            onClick={startTrivia}
            className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Mulai {mode === "survival" ? "Survival Trivia" : "60s Lightning Sprint"}
          </button>
        </div>
      </div>
    );
  }

  if (phase === "gameover") {
    const accuracy =
      answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-5 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            {isNewRecord && (
              <span className="inline-block px-3 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-bold mb-1">
                🎉 REKOR BARU!
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Trivia Selesai!
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Kamu menjawab {correctCount} benar dari {answeredCount} pernyataan ({accuracy}%).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-200/70 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Skor</p>
              <p className="text-xl font-bold text-amber-600 dark:text-amber-400">
                {score}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-200/70 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Benar</p>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {correctCount}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-200/70 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">XP</p>
              <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                +{correctCount * 15}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={startTrivia}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Main Lagi
            </button>
            <button
              onClick={() => setPhase("setup")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              Ganti Mode
            </button>
          </div>
        </div>

        {misses.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Koreksi Pernyataan ({misses.length})
            </h2>
            <div className="space-y-3">
              {misses.map((m, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-rose-200/70 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-4 space-y-1.5"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    &ldquo;{m.item.trivia.statement}&rdquo;
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    <strong>Fakta:</strong> {m.item.trivia.explanation}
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
  const cat = currentItem ? CATEGORY_MAP[currentItem.categoryId] : null;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Arcade HUD */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 shadow-xs">
        {mode === "survival" ? (
          <div className="flex items-center gap-1">
            {[0, 1, 2].map((h) => (
              <Heart
                key={h}
                className={`w-5 h-5 transition-all ${
                  h < hearts
                    ? "text-rose-500 fill-rose-500 scale-100"
                    : "text-slate-300 dark:text-slate-700 scale-90"
                }`}
              />
            ))}
          </div>
        ) : (
          <div
            className={`flex items-center gap-1.5 font-mono font-bold text-sm ${
              timeLeft <= 10 ? "text-rose-600 animate-pulse" : "text-amber-600 dark:text-amber-400"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{timeLeft}s</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-bold">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {streak}x
            </span>
          )}
          <span className="font-mono font-bold text-base text-slate-900 dark:text-white">
            {score} pts
          </span>
          <button
            onClick={() => finishGame(score, correctCount)}
            className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>

      {/* Statement Card */}
      {currentItem && (
        <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300">
                {cat?.shortTitle}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getLevelBadgeClasses(
                  currentItem.level
                )}`}
              >
                {currentItem.level}
              </span>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              #{currentItem.id}
            </span>
          </div>

          <div className="py-4 text-center space-y-3">
            <span className="text-[11px] uppercase tracking-widest font-bold text-amber-500">
              Benar atau Salah?
            </span>
            <p className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed">
              &ldquo;{currentItem.trivia.statement}&rdquo;
            </p>
          </div>

          {/* True / False Buttons */}
          {feedback === null ? (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleAnswer(true)}
                className="py-4 rounded-2xl border-2 border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 text-emerald-700 dark:text-emerald-300 font-bold text-base flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Check className="w-5 h-5" />
                BENAR
              </button>
              <button
                onClick={() => handleAnswer(false)}
                className="py-4 rounded-2xl border-2 border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/40 hover:bg-rose-600 hover:text-white hover:border-rose-600 text-rose-700 dark:text-rose-300 font-bold text-base flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
                SALAH
              </button>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div
                className={`rounded-2xl p-4 border text-sm leading-relaxed ${
                  feedback.isCorrect
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                    : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200"
                }`}
              >
                <p className="font-bold mb-1">
                  {feedback.isCorrect ? "✅ Tepat Sekali!" : "❌ Kurang Tepat!"}
                </p>
                <p>{feedback.explanation}</p>
              </div>

              {!(mode === "survival" && hearts <= 0) && (
                <button
                  onClick={handleNext}
                  className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Pernyataan Berikutnya
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          <p className="text-center text-[11px] text-slate-400">
            Shortcut: <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">T</kbd> /{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">←</kbd> Benar •{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">F</kbd> /{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">→</kbd> Salah •{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Enter</kbd> Lanjut
          </p>
        </div>
      )}
    </div>
  );
}
