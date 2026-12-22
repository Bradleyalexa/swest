import { StudyProgress } from "@/data/types";

export const DSA_STORAGE_KEY = "swest_dsa_progress_v1";

export interface DecodedSyncData {
  progress: StudyProgress;
  dsaSolvedIds: number[];
}

interface CompactSyncPayload {
  v: 1;
  s?: number[]; // seenIds
  b?: number[]; // bookmarkedIds
  c?: number[]; // solvedCaseIds
  d?: number[]; // dsaSolvedIds
  x?: number; // xp
  st?: number; // streak
  bt?: number; // bestTriviaScore
  q?: number; // quizzesCompleted
  tc?: number; // totalCorrectAnswers
  ta?: number; // totalAnswered
  ld?: string | null; // lastStudiedDate
}

function toUniqueSortedNumbers(arr: unknown): number[] {
  if (!Array.isArray(arr)) return [];
  const set = new Set<number>();
  for (const item of arr) {
    if (typeof item === "number" && Number.isInteger(item) && item > 0) {
      set.add(item);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

function toNonNegInt(val: unknown): number {
  return typeof val === "number" && Number.isFinite(val) && val >= 0
    ? Math.floor(val)
    : 0;
}

export function readDsaSolvedIds(): number[] {
  try {
    const raw = localStorage.getItem(DSA_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { solvedIds?: unknown };
    return toUniqueSortedNumbers(parsed.solvedIds);
  } catch {
    return [];
  }
}

export function writeDsaSolvedIds(ids: number[]) {
  try {
    localStorage.setItem(
      DSA_STORAGE_KEY,
      JSON.stringify({ solvedIds: toUniqueSortedNumbers(ids) })
    );
  } catch {
    // ignore storage errors
  }
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(b64url.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeSyncCode(
  progress: StudyProgress,
  dsaSolvedIds: number[]
): string {
  const payload: CompactSyncPayload = {
    v: 1,
    s: toUniqueSortedNumbers(progress.seenIds),
    b: toUniqueSortedNumbers(progress.bookmarkedIds),
    c: toUniqueSortedNumbers(progress.solvedCaseIds ?? []),
    d: toUniqueSortedNumbers(dsaSolvedIds),
    x: toNonNegInt(progress.xp),
    st: toNonNegInt(progress.streak),
    bt: toNonNegInt(progress.bestTriviaScore),
    q: toNonNegInt(progress.quizzesCompleted),
    tc: toNonNegInt(progress.totalCorrectAnswers),
    ta: toNonNegInt(progress.totalAnswered),
    ld: progress.lastStudiedDate ?? null,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return `SW1.${bytesToBase64Url(bytes)}`;
}

function normalizeDecodedObject(obj: Record<string, unknown>): DecodedSyncData | null {
  // Compact format (v: 1)
  if (obj.v === 1) {
    return {
      progress: {
        seenIds: toUniqueSortedNumbers(obj.s),
        bookmarkedIds: toUniqueSortedNumbers(obj.b),
        solvedCaseIds: toUniqueSortedNumbers(obj.c),
        xp: toNonNegInt(obj.x),
        streak: toNonNegInt(obj.st),
        bestTriviaScore: toNonNegInt(obj.bt),
        quizzesCompleted: toNonNegInt(obj.q),
        totalCorrectAnswers: toNonNegInt(obj.tc),
        totalAnswered: toNonNegInt(obj.ta),
        lastStudiedDate: typeof obj.ld === "string" ? obj.ld : null,
      },
      dsaSolvedIds: toUniqueSortedNumbers(obj.d),
    };
  }

  // Human-readable JSON backup format
  if ("progress" in obj && typeof obj.progress === "object" && obj.progress !== null) {
    const p = obj.progress as Record<string, unknown>;
    return {
      progress: {
        seenIds: toUniqueSortedNumbers(p.seenIds),
        bookmarkedIds: toUniqueSortedNumbers(p.bookmarkedIds),
        solvedCaseIds: toUniqueSortedNumbers(p.solvedCaseIds),
        xp: toNonNegInt(p.xp),
        streak: toNonNegInt(p.streak),
        bestTriviaScore: toNonNegInt(p.bestTriviaScore),
        quizzesCompleted: toNonNegInt(p.quizzesCompleted),
        totalCorrectAnswers: toNonNegInt(p.totalCorrectAnswers),
        totalAnswered: toNonNegInt(p.totalAnswered),
        lastStudiedDate: typeof p.lastStudiedDate === "string" ? p.lastStudiedDate : null,
      },
      dsaSolvedIds: toUniqueSortedNumbers(obj.dsaSolvedIds),
    };
  }

  return null;
}

export function decodeSyncInput(rawInput: string): DecodedSyncData | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // 1. If user pasted a full Magic Sync URL, extract the ?sync= param
  let token = trimmed;
  if (/^https?:\/\//i.test(trimmed) || trimmed.includes("sync=")) {
    try {
      const url = new URL(trimmed);
      const param = url.searchParams.get("sync");
      if (param) token = param.trim();
    } catch {
      const match = trimmed.match(/[?&]sync=([^&#\s]+)/);
      if (match) token = decodeURIComponent(match[1]);
    }
  }

  // 2. Compact SW1.<base64url> token
  if (token.startsWith("SW1.")) {
    try {
      const bytes = base64UrlToBytes(token.slice(4));
      const json = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(json) as Record<string, unknown>;
      return normalizeDecodedObject(parsed);
    } catch {
      return null;
    }
  }

  // 3. Raw JSON backup file
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      return normalizeDecodedObject(parsed);
    } catch {
      return null;
    }
  }

  return null;
}

export function mergeStudyProgress(
  local: StudyProgress,
  incoming: StudyProgress
): StudyProgress {
  const latestDate =
    local.lastStudiedDate && incoming.lastStudiedDate
      ? local.lastStudiedDate >= incoming.lastStudiedDate
        ? local.lastStudiedDate
        : incoming.lastStudiedDate
      : local.lastStudiedDate || incoming.lastStudiedDate;

  return {
    seenIds: toUniqueSortedNumbers([...local.seenIds, ...incoming.seenIds]),
    bookmarkedIds: toUniqueSortedNumbers([
      ...local.bookmarkedIds,
      ...incoming.bookmarkedIds,
    ]),
    solvedCaseIds: toUniqueSortedNumbers([
      ...(local.solvedCaseIds ?? []),
      ...(incoming.solvedCaseIds ?? []),
    ]),
    xp: Math.max(local.xp, incoming.xp),
    streak: Math.max(local.streak, incoming.streak),
    bestTriviaScore: Math.max(local.bestTriviaScore, incoming.bestTriviaScore),
    quizzesCompleted: Math.max(local.quizzesCompleted, incoming.quizzesCompleted),
    totalCorrectAnswers: Math.max(
      local.totalCorrectAnswers,
      incoming.totalCorrectAnswers
    ),
    totalAnswered: Math.max(local.totalAnswered, incoming.totalAnswered),
    lastStudiedDate: latestDate,
  };
}
