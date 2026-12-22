"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { StudyProgress } from "@/data/types";
import { mergeStudyProgress } from "@/lib/sync";

const STORAGE_KEY = "swestudy_progress_v1";
const THEME_KEY = "swestudy_theme_v1";

const DEFAULT_PROGRESS: StudyProgress = {
  seenIds: [],
  bookmarkedIds: [],
  solvedCaseIds: [],
  xp: 0,
  streak: 0,
  bestTriviaScore: 0,
  quizzesCompleted: 0,
  totalCorrectAnswers: 0,
  totalAnswered: 0,
  lastStudiedDate: null,
};

interface StudyContextValue {
  progress: StudyProgress;
  hydrated: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  isSeen: (id: number) => boolean;
  markSeen: (id: number) => void;
  toggleSeen: (id: number) => void;
  isBookmarked: (id: number) => boolean;
  toggleBookmark: (id: number) => void;
  isCaseSolved: (id: number) => boolean;
  markCaseSolved: (id: number, gotCorrect: boolean) => void;
  addXp: (amount: number) => void;
  recordQuizResult: (correct: number, total: number, xpEarned: number) => void;
  recordTriviaResult: (score: number, xpEarned: number) => void;
  importProgress: (incoming: StudyProgress, mode: "merge" | "replace") => void;
  clearSeen: () => void;
  resetProgress: () => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

function computeNextStreak(prevDate: string | null, prevStreak: number): number {
  const today = getTodayStr();
  if (prevDate === today) return Math.max(prevStreak, 1);
  if (!prevDate) return 1;
  const diffDays = Math.round(
    (new Date(today).getTime() - new Date(prevDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 1) return prevStreak + 1;
  return 1;
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<StudyProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<StudyProgress>;
          setProgress({ ...DEFAULT_PROGRESS, ...parsed });
        }
        const savedTheme = localStorage.getItem(THEME_KEY);
        if (savedTheme === "dark") {
          setDarkMode(true);
          document.documentElement.classList.add("dark");
        } else if (savedTheme === "light") {
          setDarkMode(false);
          document.documentElement.classList.remove("dark");
        } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
          setDarkMode(true);
          document.documentElement.classList.add("dark");
        }
      } catch {
        // Ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  const persist = useCallback((updater: (prev: StudyProgress) => StudyProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add("dark");
        localStorage.setItem(THEME_KEY, "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem(THEME_KEY, "light");
      }
      return next;
    });
  }, []);

  const isSeen = useCallback(
    (id: number) => progress.seenIds.includes(id),
    [progress.seenIds]
  );

  const markSeen = useCallback(
    (id: number) => {
      persist((prev) => {
        if (prev.seenIds.includes(id)) return prev;
        return {
          ...prev,
          seenIds: [...prev.seenIds, id],
          xp: prev.xp + 5,
          streak: computeNextStreak(prev.lastStudiedDate, prev.streak),
          lastStudiedDate: getTodayStr(),
        };
      });
    },
    [persist]
  );

  const toggleSeen = useCallback(
    (id: number) => {
      persist((prev) => {
        const exists = prev.seenIds.includes(id);
        return {
          ...prev,
          seenIds: exists
            ? prev.seenIds.filter((x) => x !== id)
            : [...prev.seenIds, id],
          xp: exists ? prev.xp : prev.xp + 5,
          streak: computeNextStreak(prev.lastStudiedDate, prev.streak),
          lastStudiedDate: getTodayStr(),
        };
      });
    },
    [persist]
  );

  const isBookmarked = useCallback(
    (id: number) => progress.bookmarkedIds.includes(id),
    [progress.bookmarkedIds]
  );

  const toggleBookmark = useCallback(
    (id: number) => {
      persist((prev) => {
        const exists = prev.bookmarkedIds.includes(id);
        return {
          ...prev,
          bookmarkedIds: exists
            ? prev.bookmarkedIds.filter((x) => x !== id)
            : [...prev.bookmarkedIds, id],
        };
      });
    },
    [persist]
  );

  const isCaseSolved = useCallback(
    (id: number) => (progress.solvedCaseIds ?? []).includes(id),
    [progress.solvedCaseIds]
  );

  const markCaseSolved = useCallback(
    (id: number, gotCorrect: boolean) => {
      persist((prev) => {
        const current = prev.solvedCaseIds ?? [];
        const already = current.includes(id);
        return {
          ...prev,
          solvedCaseIds: already ? current : [...current, id],
          xp: already ? prev.xp : prev.xp + (gotCorrect ? 25 : 10),
          streak: computeNextStreak(prev.lastStudiedDate, prev.streak),
          lastStudiedDate: getTodayStr(),
        };
      });
    },
    [persist]
  );

  const addXp = useCallback(
    (amount: number) => {
      persist((prev) => ({
        ...prev,
        xp: prev.xp + amount,
        streak: computeNextStreak(prev.lastStudiedDate, prev.streak),
        lastStudiedDate: getTodayStr(),
      }));
    },
    [persist]
  );

  const recordQuizResult = useCallback(
    (correct: number, total: number, xpEarned: number) => {
      persist((prev) => ({
        ...prev,
        xp: prev.xp + xpEarned,
        quizzesCompleted: prev.quizzesCompleted + 1,
        totalCorrectAnswers: prev.totalCorrectAnswers + correct,
        totalAnswered: prev.totalAnswered + total,
        streak: computeNextStreak(prev.lastStudiedDate, prev.streak),
        lastStudiedDate: getTodayStr(),
      }));
    },
    [persist]
  );

  const recordTriviaResult = useCallback(
    (score: number, xpEarned: number) => {
      persist((prev) => ({
        ...prev,
        xp: prev.xp + xpEarned,
        bestTriviaScore: Math.max(prev.bestTriviaScore, score),
        streak: computeNextStreak(prev.lastStudiedDate, prev.streak),
        lastStudiedDate: getTodayStr(),
      }));
    },
    [persist]
  );

  const importProgress = useCallback(
    (incoming: StudyProgress, mode: "merge" | "replace") => {
      persist((prev) =>
        mode === "merge" ? mergeStudyProgress(prev, incoming) : { ...DEFAULT_PROGRESS, ...incoming }
      );
    },
    [persist]
  );

  const clearSeen = useCallback(() => {
    persist((prev) => ({
      ...prev,
      seenIds: [],
    }));
  }, [persist]);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <StudyContext.Provider
      value={{
        progress,
        hydrated,
        darkMode,
        toggleDarkMode,
        isSeen,
        markSeen,
        toggleSeen,
        isBookmarked,
        toggleBookmark,
        isCaseSolved,
        markCaseSolved,
        addXp,
        recordQuizResult,
        recordTriviaResult,
        importProgress,
        clearSeen,
        resetProgress,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudy must be used within StudyProvider");
  return ctx;
}
