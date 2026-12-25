import { NextResponse } from "next/server";
import {
  VAULT_COOKIE_NAME,
  createSessionToken,
  getVaultCookieOptions,
  isBlobConfigured,
  isVaultAuthenticated,
  verifyPin,
} from "@/lib/vaultAuth";

export async function GET() {
  const authenticated = await isVaultAuthenticated();
  return NextResponse.json(
    {
      authenticated,
      blobConfigured: isBlobConfigured(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { pin?: string };
    const pin = typeof body.pin === "string" ? body.pin.trim() : "";

    if (!verifyPin(pin)) {
      return NextResponse.json(
        { ok: false, error: "PIN salah." },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const response = NextResponse.json({
      ok: true,
      blobConfigured: isBlobConfigured(),
    });
    response.cookies.set({
      ...getVaultCookieOptions(),
      value: token,
    });
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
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
