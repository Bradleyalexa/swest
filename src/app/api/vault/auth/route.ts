import { NextResponse } from "next/server";
import {
  VAULT_COOKIE_NAME,
  createSessionToken,
  getVaultCookieOptions,
  getVaultPin,
  isBlobConfigured,
  isLoginConfigured,
  isSameOrigin,
  isVaultAuthenticated,
  verifyPin,
} from "@/lib/vaultAuth";
import { claimLoginAttempt } from "@/lib/loginGuard";

export async function GET() {
  const authenticated = await isVaultAuthenticated();
  return NextResponse.json(
    {
      authenticated,
      blobConfigured: isBlobConfigured(),
      pinLength: getVaultPin()?.length ?? 6,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const fail = (status: number, error: string, headers?: HeadersInit) =>
    NextResponse.json({ ok: false, error }, { status, headers });

  if (!isSameOrigin(request)) return fail(403, "Permintaan ditolak.");
  if (!isLoginConfigured()) {
    return fail(503, "Login belum diatur. Isi VAULT_PIN di Vercel dulu.");
  }

  let pin = "";
  try {
    const body = (await request.json()) as { pin?: unknown };
    pin = typeof body.pin === "string" ? body.pin.trim() : "";
  } catch {
    return fail(400, "Permintaan tidak valid.");
  }
  if (!/^\d{4,8}$/.test(pin)) return fail(401, "PIN salah.");

  let claim: Awaited<ReturnType<typeof claimLoginAttempt>>;
  try {
    claim = await claimLoginAttempt();
  } catch (err) {
    console.error("[vault auth]", err);
    return fail(503, "Login sedang tidak tersedia. Coba lagi nanti.");
  }
  if (!claim.allowed) {
    const minutes = Math.ceil(claim.retryAfterSeconds / 60);
    const wait =
      minutes > 90 ? `${Math.ceil(minutes / 60)} jam` : `${minutes} menit`;
    return fail(429, `Terlalu banyak percobaan. Coba lagi ${wait} lagi.`, {
      "Retry-After": String(claim.retryAfterSeconds),
    });
  }

  if (!verifyPin(pin)) return fail(401, "PIN salah.");

  await claim
    .release()
    .catch((err) => console.error("[vault auth] release", err));

  const response = NextResponse.json({
    ok: true,
    blobConfigured: isBlobConfigured(),
  });
  response.cookies.set({
    ...getVaultCookieOptions(),
    value: createSessionToken(),
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: VAULT_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
