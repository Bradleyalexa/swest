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

export function getVaultPin(): string {
  return process.env.VAULT_PIN || "4137";
}

export function isBlobConfigured(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID
  );
}

function getSigningSecret(): string {
  return (
    process.env.VAULT_SESSION_SECRET ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    process.env.BLOB_WEBHOOK_PUBLIC_KEY ||
    `swest-local-vault-secret-${getVaultPin()}`
  );
}

export function verifyPin(candidate: string): boolean {
  const expected = getVaultPin();
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = `v1.${exp}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;

  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const payload = `${parts[0]}.${parts[1]}`;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(parts[2]);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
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
