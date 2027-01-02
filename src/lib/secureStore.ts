import "server-only";
import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { promisify } from "util";
import { gunzip, gzip } from "zlib";
import { del, list, put } from "@vercel/blob";
import { isBlobConfigured } from "@/lib/vaultAuth";

/**
 * Penyimpanan key → bytes yang hanya bisa dibuat SEKALI per key.
 * `create` gagal ("conflict") kalau key sudah ada, jadi bisa dipakai sebagai
 * kunci atomik antar serverless function. Key tidak pernah ditimpa, sehingga
 * cache CDN Vercel Blob tidak bisa mengembalikan isi lama.
 */
export interface StoredKey {
  key: string;
  url: string;
}

const LOCAL_DIR = path.join(process.cwd(), ".data");
const isProd = process.env.NODE_ENV === "production";

export function isStoreReady(): boolean {
  return isBlobConfigured() || !isProd;
}

export async function listKeys(prefix: string): Promise<StoredKey[]> {
  if (isBlobConfigured()) {
    const out: StoredKey[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix, limit: 1000, cursor });
      out.push(...page.blobs.map((b) => ({ key: b.pathname, url: b.url })));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return out.sort((a, b) => (a.key < b.key ? -1 : 1));
  }
  const names = await fs.readdir(LOCAL_DIR).catch(() => [] as string[]);
  return names
    .map((n) => decodeURIComponent(n))
    .filter((key) => key.startsWith(prefix))
    .sort()
    .map((key) => ({ key, url: "" }));
}

export async function readKey(stored: StoredKey): Promise<Buffer | null> {
  if (isBlobConfigured()) {
    const res = await fetch(stored.url, { cache: "no-store" });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Blob read failed: ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  }
  return fs
    .readFile(path.join(LOCAL_DIR, encodeURIComponent(stored.key)))
    .catch(() => null);
}

export async function createKey(
  key: string,
  data: Buffer
): Promise<"ok" | "conflict"> {
  if (isBlobConfigured()) {
    try {
      await put(key, data, {
        access: "public", // Isi selalu dienkripsi sebelum sampai ke sini.
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: "application/octet-stream",
      });
      return "ok";
    } catch (err) {
      const existing = await listKeys(key);
      if (existing.some((s) => s.key === key)) return "conflict";
      throw err;
    }
  }
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  try {
    await fs.writeFile(path.join(LOCAL_DIR, encodeURIComponent(key)), data, {
      flag: "wx",
    });
    return "ok";
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "EEXIST") return "conflict";
    throw err;
  }
}

export async function removeKeys(keys: StoredKey[]): Promise<void> {
  if (keys.length === 0) return;
  if (isBlobConfigured()) {
    await del(keys.map((k) => k.url));
    return;
  }
  await Promise.all(
    keys.map((k) =>
      fs
        .unlink(path.join(LOCAL_DIR, encodeURIComponent(k.key)))
        .catch(() => undefined)
    )
  );
}

// ---------------------------------------------------------------------------
// Enkripsi AES-256-GCM. Nama key ikut diautentikasi (AAD), jadi isi satu file
// tidak bisa ditukar dengan file lain tanpa ketahuan.
// ---------------------------------------------------------------------------
const gzipAsync = promisify(gzip);
const gunzipAsync = promisify(gunzip);

function deriveKey(secret: string): Buffer {
  return Buffer.from(
    crypto.hkdfSync("sha256", secret, "swest-jobs", "aes-256-gcm", 32)
  );
}

export async function sealJson(
  value: unknown,
  secret: string,
  key: string
): Promise<Buffer> {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", deriveKey(secret), iv);
  cipher.setAAD(Buffer.from(key));
  const plain = await gzipAsync(Buffer.from(JSON.stringify(value)));
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  return Buffer.concat([Buffer.from([1]), iv, cipher.getAuthTag(), body]);
}

export async function openJson<T>(
  sealed: Buffer,
  secret: string,
  key: string
): Promise<T> {
  if (sealed.length < 29 || sealed[0] !== 1) {
    throw new Error("Format data tidak dikenal.");
  }
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    deriveKey(secret),
    sealed.subarray(1, 13)
  );
  decipher.setAAD(Buffer.from(key));
  decipher.setAuthTag(sealed.subarray(13, 29));
  const plain = Buffer.concat([
    decipher.update(sealed.subarray(29)),
    decipher.final(),
  ]);
  return JSON.parse((await gunzipAsync(plain)).toString("utf8")) as T;
}
