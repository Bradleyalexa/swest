import "server-only";
import crypto from "crypto";
import {
  StoredKey,
  createKey,
  isStoreReady,
  listKeys,
  removeKeys,
} from "@/lib/secureStore";

/**
 * Pembatas tebakan PIN. Setiap percobaan harus merebut satu slot SEBELUM PIN
 * dicek. Slot dibuat atomik, jadi mengirim ribuan request sekaligus tetap
 * hanya mendapat MAX_PER_WINDOW tebakan. Login yang berhasil mengembalikan
 * slotnya, dan perangkat yang sudah login tidak terpengaruh.
 */
const PREFIX = "auth/attempts/";
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_PER_DAY = 20;
const DAY_MS = 24 * 60 * 60 * 1000;

// Hemat kuota Blob: selama terkunci, instance ini tidak bertanya lagi.
let lockedUntil = 0;

export type Claim =
  | { allowed: true; release: () => Promise<void> }
  | { allowed: false; retryAfterSeconds: number };

function blocked(until: number, now: number): Claim {
  lockedUntil = until;
  return {
    allowed: false,
    retryAfterSeconds: Math.max(1, Math.ceil((until - now) / 1000)),
  };
}

export async function claimLoginAttempt(now = Date.now()): Promise<Claim> {
  if (now < lockedUntil) return blocked(lockedUntil, now);
  if (!isStoreReady()) throw new Error("Penyimpanan belum siap.");

  const day = Math.floor(now / DAY_MS);
  const win = Math.floor(now / WINDOW_MS);
  const all = await listKeys(PREFIX);
  const today = all.filter((s) => s.key.startsWith(`${PREFIX}${day}/`));
  if (today.length >= MAX_PER_DAY) return blocked((day + 1) * DAY_MS, now);

  for (let slot = 1; slot <= MAX_PER_WINDOW; slot++) {
    const key = `${PREFIX}${day}/${win}-${slot}`;
    if (today.some((s) => s.key === key)) continue;
    if ((await createKey(key, crypto.randomBytes(8))) === "conflict") continue;
    return {
      allowed: true,
      release: async () => {
        const mine: StoredKey[] = (await listKeys(key)).filter(
          (s) => s.key === key
        );
        const old = all.filter((s) => !s.key.startsWith(`${PREFIX}${day}/`));
        await removeKeys([...mine, ...old]);
      },
    };
  }
  return blocked((win + 1) * WINDOW_MS, now);
}
