import { StudyProgress } from "@/data/types";
import {
  DSA_STORAGE_KEY,
  mergeStudyProgress,
  readDsaSolvedIds,
  writeDsaSolvedIds,
} from "@/lib/sync";
import type { CloudProfileSnapshot } from "@/app/api/profile/sync/route";

export const SQL_SOLVED_STORAGE_KEY = "swest_sql_solved_v1";
export const QA_PRACTICED_STORAGE_KEY = "swest_interview_qa_practiced_v1";

export const PROGRESS_CHANGED_EVENT = "swest-progress-changed";
export const CLOUD_PULLED_EVENT = "swest-cloud-pulled";

function uniqueSorted(nums: unknown): number[] {
  if (!Array.isArray(nums)) return [];
  const set = new Set<number>();
  for (const n of nums) {
    if (typeof n === "number" && Number.isInteger(n) && n > 0) {
      set.add(n);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function readSqlSolvedIds(): number[] {
  try {
    const raw = localStorage.getItem(SQL_SOLVED_STORAGE_KEY);
    if (!raw) return [];
    return uniqueSorted(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function writeSqlSolvedIds(ids: number[]) {
  try {
    localStorage.setItem(SQL_SOLVED_STORAGE_KEY, JSON.stringify(uniqueSorted(ids)));
  } catch {
    // ignore
  }
}

export function readQaPracticedIds(): number[] {
  try {
    const raw = localStorage.getItem(QA_PRACTICED_STORAGE_KEY);
    if (!raw) return [];
    return uniqueSorted(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function writeQaPracticedIds(ids: number[]) {
  try {
    localStorage.setItem(
      QA_PRACTICED_STORAGE_KEY,
      JSON.stringify(uniqueSorted(ids))
    );
  } catch {
    // ignore
  }
}

export function notifyLocalProgressChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PROGRESS_CHANGED_EVENT));
  }
}

export function notifyCloudPulled() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CLOUD_PULLED_EVENT));
  }
}

export function buildLocalCloudSnapshot(
  progress: StudyProgress
): CloudProfileSnapshot {
  return {
    version: 1,
    updatedAt: Date.now(),
    progress,
    dsaSolvedIds: readDsaSolvedIds(),
    sqlSolvedIds: readSqlSolvedIds(),
    qaPracticedIds: readQaPracticedIds(),
  };
}

export function mergeCloudSnapshots(
  local: CloudProfileSnapshot,
  remote: CloudProfileSnapshot | null
): CloudProfileSnapshot {
  if (!remote) return local;
  return {
    version: 1,
    updatedAt: Math.max(local.updatedAt, remote.updatedAt || 0),
    progress: mergeStudyProgress(local.progress, remote.progress),
    dsaSolvedIds: uniqueSorted([
      ...local.dsaSolvedIds,
      ...(remote.dsaSolvedIds ?? []),
    ]),
    sqlSolvedIds: uniqueSorted([
      ...local.sqlSolvedIds,
      ...(remote.sqlSolvedIds ?? []),
    ]),
    qaPracticedIds: uniqueSorted([
      ...local.qaPracticedIds,
      ...(remote.qaPracticedIds ?? []),
    ]),
  };
}

export function applyMergedSatelliteStores(merged: CloudProfileSnapshot) {
  writeDsaSolvedIds(merged.dsaSolvedIds);
  writeSqlSolvedIds(merged.sqlSolvedIds);
  writeQaPracticedIds(merged.qaPracticedIds);
  notifyCloudPulled();
}

export { DSA_STORAGE_KEY };
