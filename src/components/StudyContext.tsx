"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { StudyProgress } from "@/data/types";
import { mergeStudyProgress } from "@/lib/sync";
import {
  PROGRESS_CHANGED_EVENT,
  applyMergedSatelliteStores,
  buildLocalCloudSnapshot,
  mergeCloudSnapshots,
} from "@/lib/cloudProfile";
import type { CloudProfileSnapshot } from "@/app/api/profile/sync/route";

const STORAGE_KEY = "swestudy_progress_v1";
const THEME_KEY = "swestudy_theme_v1";
const PUSH_DEBOUNCE_MS = 4_000;
const FOCUS_PULL_COOLDOWN_MS = 30_000;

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

export interface CloudSyncState {
  authenticated: boolean;
  blobConfigured: boolean;
  /** Jumlah digit PIN di server, untuk menggambar kotak PIN */
  pinLength: number;
  syncing: boolean;
  lastSyncedAt: number | null;
  error: string | null;
}

interface StudyContextValue {
  progress: StudyProgress;
  hydrated: boolean;
  darkMode: boolean;
  cloudSync: CloudSyncState;
  loginPersonalAccount: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  logoutPersonalAccount: () => Promise<void>;
  syncNow: () => Promise<void>;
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
  const [cloudSync, setCloudSync] = useState<CloudSyncState>({
    authenticated: false,
    blobConfigured: false,
    pinLength: 6,
    syncing: false,
    lastSyncedAt: null,
    error: null,
  });

  const progressRef = useRef<StudyProgress>(DEFAULT_PROGRESS);
  const authRef = useRef<{ authenticated: boolean; blobConfigured: boolean }>({
    authenticated: false,
    blobConfigured: false,
  });
  const pushTimerRef = useRef<number | null>(null);
  const lastPullAtRef = useRef<number>(0);
  const syncInFlightRef = useRef<boolean>(false);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    authRef.current = {
      authenticated: cloudSync.authenticated,
      blobConfigured: cloudSync.blobConfigured,
    };
  }, [cloudSync.authenticated, cloudSync.blobConfigured]);

  const pushSnapshotToCloud = useCallback(async (snapshot: CloudProfileSnapshot) => {
    if (!authRef.current.authenticated || !authRef.current.blobConfigured) return;
    setCloudSync((prev) => ({ ...prev, syncing: true, error: null }));
    try {
      const res = await fetch("/api/profile/sync", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: snapshot }),
      });
      if (res.status === 401) {
        setCloudSync((prev) => ({
          ...prev,
          authenticated: false,
          syncing: false,
        }));
        return;
      }
      if (!res.ok) {
        throw new Error("Gagal menyimpan progress ke cloud.");
      }
      const data = (await res.json()) as { updatedAt?: number };
      setCloudSync((prev) => ({
        ...prev,
        syncing: false,
        lastSyncedAt: data.updatedAt ?? Date.now(),
        error: null,
      }));
    } catch (err) {
      setCloudSync((prev) => ({
        ...prev,
        syncing: false,
        error: err instanceof Error ? err.message : "Gagal sync ke cloud.",
      }));
    }
  }, []);

  const scheduleDebouncedPush = useCallback(() => {
    if (!authRef.current.authenticated || !authRef.current.blobConfigured) return;
    if (pushTimerRef.current !== null) {
      window.clearTimeout(pushTimerRef.current);
    }
    pushTimerRef.current = window.setTimeout(() => {
      pushTimerRef.current = null;
      const snapshot = buildLocalCloudSnapshot(progressRef.current);
      void pushSnapshotToCloud(snapshot);
    }, PUSH_DEBOUNCE_MS);
  }, [pushSnapshotToCloud]);

  const pullAndMergeCloud = useCallback(
    async (pushAfterMerge: boolean) => {
      if (!authRef.current.authenticated || !authRef.current.blobConfigured) return;
      if (syncInFlightRef.current) return;
      syncInFlightRef.current = true;
      lastPullAtRef.current = Date.now();
      setCloudSync((prev) => ({ ...prev, syncing: true, error: null }));

      try {
        const res = await fetch("/api/profile/sync", { cache: "no-store" });
        if (res.status === 401) {
          setCloudSync((prev) => ({
            ...prev,
            authenticated: false,
            syncing: false,
          }));
          return;
        }
        if (!res.ok) {
          throw new Error("Gagal mengambil progress dari cloud.");
        }
        const data = (await res.json()) as { profile: CloudProfileSnapshot | null };
        const localSnap = buildLocalCloudSnapshot(progressRef.current);
        const merged = mergeCloudSnapshots(localSnap, data.profile);

        // Apply merged progress locally
        progressRef.current = merged.progress;
        setProgress(merged.progress);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged.progress));
        } catch {
          // ignore
        }
        applyMergedSatelliteStores(merged);

        // Push merged result back if requested or if remote was empty
        if (pushAfterMerge || !data.profile) {
          const putRes = await fetch("/api/profile/sync", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ profile: merged }),
          });
          if (putRes.ok) {
            const putData = (await putRes.json()) as { updatedAt?: number };
            setCloudSync((prev) => ({
              ...prev,
              syncing: false,
              lastSyncedAt: putData.updatedAt ?? Date.now(),
              error: null,
            }));
            return;
          }
        }

        setCloudSync((prev) => ({
          ...prev,
          syncing: false,
          lastSyncedAt: Date.now(),
          error: null,
        }));
      } catch (err) {
        setCloudSync((prev) => ({
          ...prev,
          syncing: false,
          error: err instanceof Error ? err.message : "Gagal sync cloud.",
        }));
      } finally {
        syncInFlightRef.current = false;
      }
    },
    []
  );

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

  const persist = useCallback(
    (updater: (prev: StudyProgress) => StudyProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        progressRef.current = next;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
        return next;
      });
      scheduleDebouncedPush();
    },
    [scheduleDebouncedPush]
  );

  // Check existing 30-day PIN session cookie on mount & auto-pull if logged in
  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    fetch("/api/vault/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { authenticated?: boolean; blobConfigured?: boolean; pinLength?: number }) => {
        if (!active) return;
        const authed = Boolean(data.authenticated);
        const hasBlob = Boolean(data.blobConfigured);
        authRef.current = { authenticated: authed, blobConfigured: hasBlob };
        setCloudSync((prev) => ({
          ...prev,
          authenticated: authed,
          blobConfigured: hasBlob,
          pinLength: data.pinLength ?? prev.pinLength,
        }));
        if (authed && hasBlob) {
          void pullAndMergeCloud(false);
        }
      })
      .catch(() => {
        // Ignore offline/network errors silently
      });
    return () => {
      active = false;
    };
  }, [hydrated, pullAndMergeCloud]);

  // Listen to satellite store updates (DSA, SQL, Interview Q&A) + tab-focus pull
  useEffect(() => {
    if (!hydrated) return;

    const onLocalSatelliteChanged = () => {
      scheduleDebouncedPush();
    };

    const onTabFocus = () => {
      if (document.visibilityState !== "visible") return;
      if (!authRef.current.authenticated || !authRef.current.blobConfigured) return;
      if (Date.now() - lastPullAtRef.current < FOCUS_PULL_COOLDOWN_MS) return;
      void pullAndMergeCloud(false);
    };

    window.addEventListener(PROGRESS_CHANGED_EVENT, onLocalSatelliteChanged);
    document.addEventListener("visibilitychange", onTabFocus);
    window.addEventListener("focus", onTabFocus);
    window.addEventListener("online", onTabFocus);

    return () => {
      window.removeEventListener(PROGRESS_CHANGED_EVENT, onLocalSatelliteChanged);
      document.removeEventListener("visibilitychange", onTabFocus);
      window.removeEventListener("focus", onTabFocus);
      window.removeEventListener("online", onTabFocus);
      if (pushTimerRef.current !== null) {
        window.clearTimeout(pushTimerRef.current);
      }
    };
  }, [hydrated, scheduleDebouncedPush, pullAndMergeCloud]);

  const loginPersonalAccount = useCallback(
    async (pin: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch("/api/vault/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          blobConfigured?: boolean;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || "PIN salah." };
        }
        const hasBlob = Boolean(data.blobConfigured);
        authRef.current = { authenticated: true, blobConfigured: hasBlob };
        setCloudSync((prev) => ({
          ...prev,
          authenticated: true,
          blobConfigured: hasBlob,
          error: null,
        }));
        if (hasBlob) {
          await pullAndMergeCloud(true);
        }
        return { ok: true };
      } catch {
        return { ok: false, error: "Gagal terhubung ke server." };
      }
    },
    [pullAndMergeCloud]
  );

  const logoutPersonalAccount = useCallback(async () => {
    try {
      await fetch("/api/vault/auth", { method: "DELETE" });
    } catch {
      // ignore
    }
    authRef.current = {
      ...authRef.current,
      authenticated: false,
    };
    setCloudSync((prev) => ({
      ...prev,
      authenticated: false,
      syncing: false,
      error: null,
    }));
  }, []);

  const syncNow = useCallback(async () => {
    if (pushTimerRef.current !== null) {
      window.clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    await pullAndMergeCloud(true);
  }, [pullAndMergeCloud]);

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
        cloudSync,
        loginPersonalAccount,
        logoutPersonalAccount,
        syncNow,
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
