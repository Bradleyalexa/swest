import crypto from "crypto";
import { cookies } from "next/headers";

export const VAULT_COOKIE_NAME = "swest_vault_auth";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days (personal device session)

export interface CloudVaultItem {
  id: string;
  kind: "file" | "note";
  title: string;
  tag: string;
  createdAt: number;
  updatedAt: number;
  content?: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
  fileUrl?: string;
  downloadUrl?: string;
  filePathname?: string;
  metaUrl?: string;
  metaPathname?: string;
}

const isProd = process.env.NODE_ENV === "production";
export const MIN_JOBS_PIN_LENGTH = 6;
const MIN_SECRET_LENGTH = 32;

/** PIN hanya dari environment. Nilai cadangan hanya ada saat `next dev`. */
export function getVaultPin(): string | null {
  const pin = (process.env.VAULT_PIN || "").trim();
  if (/^\d{4,8}$/.test(pin)) return pin;
  return isProd ? null : "000000";
}

export function isBlobConfigured(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID
  );
}

function getSigningKey(): Buffer | null {
  const pin = getVaultPin();
  const own = process.env.VAULT_SESSION_SECRET || "";
  const secret =
    own.length >= MIN_SECRET_LENGTH
      ? own
      : process.env.BLOB_READ_WRITE_TOKEN || (isProd ? "" : "dev-only-secret");
  if (!pin || !secret) return null;
  // PIN ikut menentukan kunci: ganti PIN = semua perangkat otomatis logout.
  return crypto.createHmac("sha256", secret).update(`session:${pin}`).digest();
}

/** Login bisa dipakai kalau PIN dan rahasia sesi tersedia di server. */
export function isLoginConfigured(): boolean {
  return getSigningKey() !== null;
}

export function getJobsDataKey(): string | null {
  const key = process.env.JOBS_DATA_KEY || "";
  if (key.length >= MIN_SECRET_LENGTH) return key;
  return isProd ? null : "dev-only-jobs-data-key-not-for-production";
}

/** Hal yang belum diatur sebelum halaman Jobs boleh dipakai. */
export function getJobsSetupProblems(): string[] {
  const problems: string[] = [];
  if ((getVaultPin() || "").length < MIN_JOBS_PIN_LENGTH) {
    problems.push(`VAULT_PIN (minimal ${MIN_JOBS_PIN_LENGTH} digit)`);
  }
  if (
    isProd &&
    (process.env.VAULT_SESSION_SECRET || "").length < MIN_SECRET_LENGTH
  ) {
    problems.push("VAULT_SESSION_SECRET");
  }
  if (!getJobsDataKey()) problems.push("JOBS_DATA_KEY");
  if (isProd && !isBlobConfigured()) problems.push("Vercel Blob");
  return problems;
}

function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function verifyPin(candidate: string): boolean {
  const expected = getVaultPin();
  return expected !== null && safeEqual(candidate, expected);
}

/** Tolak request tulis yang datang dari situs lain. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function createSessionToken(): string {
  const key = getSigningKey();
  if (!key) throw new Error("Login belum dikonfigurasi.");
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = `v2.${exp}`;
  const sig = crypto
    .createHmac("sha256", key)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  const key = getSigningKey();
  if (!token || !key) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v2") return false;

  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const payload = `${parts[0]}.${parts[1]}`;
  const expectedSig = crypto
    .createHmac("sha256", key)
    .update(payload)
    .digest("base64url");

  return safeEqual(parts[2], expectedSig);
}

export async function isVaultAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(VAULT_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getVaultCookieOptions() {
  return {
    name: VAULT_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
