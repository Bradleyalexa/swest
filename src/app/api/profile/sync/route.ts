import { NextResponse } from "next/server";
import { list, put } from "@vercel/blob";
import { isBlobConfigured, isVaultAuthenticated } from "@/lib/vaultAuth";
import type { StudyProgress } from "@/data/types";

export interface CloudProfileSnapshot {
  version: 1;
  updatedAt: number;
  progress: StudyProgress;
  dsaSolvedIds: number[];
  sqlSolvedIds: number[];
  qaPracticedIds: number[];
}

const PROFILE_PATH = "profile/alexander-progress.json";

async function ensureAuthAndBlob() {
  const authed = await isVaultAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Belum login akun personal. Masukkan PIN terlebih dahulu." },
      { status: 401 }
    );
  }
  if (!isBlobConfigured()) {
    return NextResponse.json(
      { error: "Vercel Blob belum terkonfigurasi di environment ini." },
      { status: 503 }
    );
  }
  return null;
}

export async function GET() {
  const denied = await ensureAuthAndBlob();
  if (denied) return denied;

  try {
    const { blobs } = await list({ prefix: PROFILE_PATH, limit: 5 });
    const match = blobs.find((b) => b.pathname === PROFILE_PATH) ?? blobs[0];

    if (!match) {
      return NextResponse.json(
        { profile: null },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const res = await fetch(match.url, { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json(
        { profile: null },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const profile = (await res.json()) as CloudProfileSnapshot;
    return NextResponse.json(
      { profile },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[profile/sync GET]", err);
    return NextResponse.json(
      { error: "Gagal mengambil progress cloud." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const denied = await ensureAuthAndBlob();
  if (denied) return denied;

  try {
    const body = (await request.json()) as { profile?: CloudProfileSnapshot };
    if (!body?.profile || !body.profile.progress) {
      return NextResponse.json(
        { error: "Payload progress tidak valid." },
        { status: 400 }
      );
    }

    const snapshot: CloudProfileSnapshot = {
      version: 1,
      updatedAt: Date.now(),
      progress: body.profile.progress,
      dsaSolvedIds: Array.isArray(body.profile.dsaSolvedIds)
        ? body.profile.dsaSolvedIds
        : [],
      sqlSolvedIds: Array.isArray(body.profile.sqlSolvedIds)
        ? body.profile.sqlSolvedIds
        : [],
      qaPracticedIds: Array.isArray(body.profile.qaPracticedIds)
        ? body.profile.qaPracticedIds
        : [],
    };

    await put(PROFILE_PATH, JSON.stringify(snapshot), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });

    return NextResponse.json({
      ok: true,
      updatedAt: snapshot.updatedAt,
    });
  } catch (err) {
    console.error("[profile/sync PUT]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan progress ke cloud." },
      { status: 500 }
    );
  }
}
