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
  X,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import {
  CATEGORIES,
  CATEGORY_MAP,
  CLUSTERS,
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

  const [mode, setMode] = useState<TriviaMode>("survival");
  const [categoryId, setCategoryId] = useState("all");
  const [level, setLevel] = useState<EngineerLevel | "All">("All");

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
      <div className="max-w-xl mx-auto space-y-6">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
            Rapid Intuition Drill
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--ink)]">
            Trivia Sprint
          </h1>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            Latih refleks teknis dengan tebak cepat pernyataan <strong>Benar</strong> atau{" "}
            <strong>Salah</strong>.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              onClick={() => setMode("survival")}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.99] ${
                mode === "survival"
                  ? "border-[var(--ink)] bg-[var(--paper)]"
                  : "border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--ink-muted)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-[var(--ink)]">
                  Survival
                </span>
                <Shield className="w-4 h-4 text-[var(--accent)]" />
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-1.5 leading-relaxed">
                3 nyawa, tanpa timer. Cocok untuk fokus membangun combo setinggi mungkin.
              </p>
            </button>

            <button
              onClick={() => setMode("lightning")}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.99] ${
                mode === "lightning"
                  ? "border-[var(--ink)] bg-[var(--paper)]"
                  : "border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--ink-muted)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-[var(--ink)]">
                  60s Lightning
                </span>
                <Clock className="w-4 h-4 text-[var(--accent)]" />
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-1.5 leading-relaxed">
                Berpacu dengan waktu 60 detik. Jawab sebanyak mungkin pernyataan dengan tepat.
              </p>
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold block">
                Cluster / Topik
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] text-sm text-[var(--ink)]"
              >
                <option value="all">Semua Cluster</option>
                {CLUSTERS.map((cluster) => {
                  const cats = CATEGORIES.filter(
                    (c) => c.clusterId === cluster.id
                  );
                  return (
                    <optgroup
                      key={cluster.id}
                      label={`Cluster ${cluster.order}: ${cluster.title}`}
                    >
                      <option value={`cluster:${cluster.id}`}>
                        Semua di {cluster.shortTitle}
                      </option>
                      {cats.map((c) => (
                        <option key={c.id} value={c.id}>
                          {String(c.part).padStart(2, "0")} — {c.shortTitle}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold block">
                Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as EngineerLevel | "All")}
                className="w-full h-11 px-3 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] text-sm text-[var(--ink)]"
              >
                <option value="All">Standard (Junior–Staff)</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l === "Advanced" ? "Advanced Deep-Dive (Opt-in)" : l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {progress.bestTriviaScore > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-[var(--paper)] border border-[var(--hairline)] font-mono text-xs">
              <span className="text-[var(--ink-muted)]">Personal Best</span>
              <span className="font-semibold text-[var(--accent)] tabular-nums">
                {progress.bestTriviaScore} pts
              </span>
            </div>
          )}

          <button
            onClick={startTrivia}
            className="w-full min-h-[48px] rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-mono text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.99]"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Mulai {mode === "survival" ? "Survival" : "60s Lightning"}
          </button>
        </div>
      </div>
    );
  }

  if (phase === "gameover") {
    const accuracy =
      answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            {isNewRecord && (
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
                New Personal Best
              </p>
            )}
            <h1 className="font-editorial text-3xl text-[var(--ink)]">
              Trivia Selesai
            </h1>
            <p className="text-sm text-[var(--ink-muted)]">
              {correctCount} tepat dari {answeredCount} pernyataan ({accuracy}% akurasi).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-px bg-[var(--hairline)] border border-[var(--hairline)] rounded-xl overflow-hidden">
            <div className="bg-[var(--paper)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Skor
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--accent)]">
                {score}
              </p>
            </div>
            <div className="bg-[var(--paper)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Benar
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1f6e4a] dark:text-[#34a874]">
                {correctCount}
              </p>
            </div>
            <div className="bg-[var(--paper)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                XP
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--ink)]">
                +{correctCount * 15}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              onClick={startTrivia}
              className="flex-1 min-h-[48px] rounded-xl bg-[var(--ink)] text-[var(--paper)] font-mono text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Main Lagi
            </button>
            <button
              onClick={() => setPhase("setup")}
              className="flex-1 min-h-[48px] rounded-xl border border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)] font-mono text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center cursor-pointer active:scale-[0.98]"
            >
              Ganti Mode
            </button>
          </div>
        </div>

        {misses.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-editorial text-xl text-[var(--ink)]">
              Koreksi Pernyataan ({misses.length})
            </h2>
            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] divide-y divide-[var(--hairline)] overflow-hidden">
              {misses.map((m, i) => (
                <div key={i} className="p-4 sm:p-5 space-y-1.5">
                  <p className="text-sm font-semibold text-[var(--ink)]">
                    &ldquo;{m.item.trivia.statement}&rdquo;
                  </p>
                  <p className="text-xs sm:text-sm text-[#1f5e42] dark:text-[#6cc49a]">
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
    <div className="max-w-xl mx-auto space-y-4">
      {/* Compact HUD */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] px-4 h-12">
        {mode === "survival" ? (
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map((h) => (
              <Heart
                key={h}
                className={`w-4 h-4 transition-all ${
                  h < hearts
                    ? "text-[#b91c1c] fill-[#b91c1c] dark:text-[#ef4444] dark:fill-[#ef4444]"
                    : "text-[var(--hairline)]"
                }`}
              />
            ))}
          </div>
        ) : (
          <div
            className={`flex items-center gap-1.5 font-mono font-semibold text-sm tabular-nums ${
              timeLeft <= 10
                ? "text-[#b91c1c] dark:text-[#ef4444]"
                : "text-[var(--ink)]"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{timeLeft}s</span>
          </div>
        )}

        <div className="flex items-center gap-3 font-mono text-xs">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--accent)]/12 text-[var(--accent)] font-semibold">
              <Flame className="w-3 h-3" />
              {streak}x
            </span>
          )}
          <span className="font-semibold text-sm tabular-nums text-[var(--ink)]">
            {score} pts
          </span>
          <button
            onClick={() => finishGame(score, correctCount)}
            className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>

      {/* Statement Card */}
      {currentItem && (
        <div className="card-stack rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--ink-muted)]">
                {cat?.shortTitle}
              </span>
              <span
                className={`font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${getLevelBadgeClasses(
                  currentItem.level
                )}`}
              >
                {currentItem.level}
              </span>
            </div>
            <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              #{String(currentItem.id).padStart(3, "0")}
            </span>
          </div>

          <div className="py-4 text-center space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
              Benar atau Salah
            </span>
            <p className="font-editorial text-xl sm:text-[26px] leading-[1.32] text-[var(--ink)]">
              &ldquo;{currentItem.trivia.statement}&rdquo;
            </p>
          </div>

          {feedback === null ? (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleAnswer(true)}
                className="min-h-[56px] rounded-xl border border-[#cde2d4] dark:border-[#244234] bg-[#eef5f0] dark:bg-[#172820] hover:bg-[#1f6e4a] hover:text-white hover:border-[#1f6e4a] text-[#1f5e42] dark:text-[#6cc49a] font-mono text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.98]"
              >
                <Check className="w-4 h-4" />
                Benar
              </button>
              <button
                onClick={() => handleAnswer(false)}
                className="min-h-[56px] rounded-xl border border-[#f4c7c7] dark:border-[#4a2020] bg-[#fef2f2] dark:bg-[#2c1515] hover:bg-[#b91c1c] hover:text-white hover:border-[#b91c1c] text-[#991b1b] dark:text-[#fca5a5] font-mono text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.98]"
              >
                <X className="w-4 h-4" />
                Salah
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className={`rounded-xl p-4 border text-sm leading-relaxed ${
                  feedback.isCorrect
                    ? "bg-[#eef5f0] dark:bg-[#172820] border-[#cde2d4] dark:border-[#244234] text-[#143d2a] dark:text-[#b7e4ce]"
                    : "bg-[#fef2f2] dark:bg-[#2c1515] border-[#f4c7c7] dark:border-[#4a2020] text-[#7f1d1d] dark:text-[#fecaca]"
                }`}
              >
                <p className="font-mono text-[11px] uppercase tracking-wider font-bold mb-1">
                  {feedback.isCorrect ? "Tepat" : "Kurang Tepat"}
                </p>
                <p>{feedback.explanation}</p>
              </div>

              {!(mode === "survival" && hearts <= 0) && (
                <button
                  onClick={handleNext}
                  className="w-full min-h-[48px] rounded-xl bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 font-mono text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-opacity cursor-pointer active:scale-[0.99]"
                >
                  Lanjut
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          <p className="hidden sm:block text-center font-mono text-[11px] text-[var(--ink-muted)]">
            T / ← Benar • F / → Salah • Enter Lanjut
          </p>
        </div>
      )}
    </div>
  );
}
