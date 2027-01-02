import "server-only";
import {
  createKey,
  listKeys,
  openJson,
  readKey,
  removeKeys,
  sealJson,
} from "@/lib/secureStore";
import { getJobsDataKey } from "@/lib/vaultAuth";
import type { Job } from "@/lib/jobs";

const PREFIX = "jobs/v/";
const KEEP_VERSIONS = 10;
const MAX_RETRIES = 6;

interface Snapshot {
  savedAt: number;
  jobs: Job[];
}

function dataKey(): string {
  const key = getJobsDataKey();
  if (!key) throw new Error("JOBS_DATA_KEY belum diatur.");
  return key;
}

const keyFor = (version: number) =>
  `${PREFIX}${String(version).padStart(10, "0")}.enc`;
const versionOf = (key: string) => Number(key.slice(PREFIX.length, -4)) || 0;

async function load() {
  // Versi terbaru bisa saja baru dihapus proses lain, jadi coba sekali lagi.
  for (let attempt = 0; attempt < 2; attempt++) {
    const keys = await listKeys(PREFIX);
    const latest = keys.at(-1);
    if (!latest) return { version: 0, keys, jobs: [] as Job[], savedAt: 0 };
    const sealed = await readKey(latest);
    if (!sealed) continue;
    const snap = await openJson<Snapshot>(sealed, dataKey(), latest.key);
    return { version: versionOf(latest.key), keys, ...snap };
  }
  throw new Error("Data tidak bisa dibaca.");
}

export async function readJobs() {
  const { jobs, savedAt } = await load();
  return { jobs, savedAt };
}

/**
 * Baca → ubah → simpan sebagai versi baru. Kalau perangkat lain menyimpan
 * lebih dulu, nomor versinya sudah terpakai dan perubahan diulang di atas
 * data terbaru, jadi tidak ada edit yang hilang.
 */
export async function updateJobs<T>(
  change: (jobs: Job[]) => { jobs: Job[]; result: T }
): Promise<{ jobs: Job[]; savedAt: number; result: T }> {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const current = await load();
    const { jobs, result } = change(current.jobs);
    const savedAt = Date.now();
    const key = keyFor(current.version + 1);
    const sealed = await sealJson({ savedAt, jobs }, dataKey(), key);
    if ((await createKey(key, sealed)) === "ok") {
      const stale = current.keys.slice(0, -(KEEP_VERSIONS - 1));
      await removeKeys(stale).catch((err) =>
        console.error("[jobs] cleanup", err)
      );
      return { jobs, savedAt, result };
    }
    await new Promise((r) => setTimeout(r, 40 + Math.random() * 160));
  }
  throw new Error("Terlalu banyak perubahan bersamaan.");
}
