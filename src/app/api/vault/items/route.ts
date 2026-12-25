import { NextResponse } from "next/server";
import { del, list, put } from "@vercel/blob";
import {
  CloudVaultItem,
  isBlobConfigured,
  isVaultAuthenticated,
} from "@/lib/vaultAuth";

const META_PREFIX = "vault/items/";
const FILE_PREFIX = "vault/files/";
const MAX_UPLOAD_BYTES = 4.4 * 1024 * 1024; // Safe ceiling under Vercel 4.5 MB function payload limit

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "file";
}

async function ensureAuthorized() {
  const authed = await isVaultAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Vault terkunci. Masukkan PIN terlebih dahulu." },
      { status: 401 }
    );
  }
  if (!isBlobConfigured()) {
    return NextResponse.json(
      {
        error:
          "Vercel Blob belum dikonfigurasi (BLOB_READ_WRITE_TOKEN tidak ditemukan).",
      },
      { status: 503 }
    );
  }
  return null;
}

export async function GET() {
  const denied = await ensureAuthorized();
  if (denied) return denied;

  try {
    const { blobs } = await list({ prefix: META_PREFIX, limit: 250 });

    const settled: (CloudVaultItem | null)[] = await Promise.all(
      blobs.map(async (blob): Promise<CloudVaultItem | null> => {
        try {
          const res = await fetch(blob.url, { cache: "no-store" });
          if (!res.ok) return null;
          const data = (await res.json()) as CloudVaultItem;
          return {
            ...data,
            metaUrl: blob.url,
            metaPathname: blob.pathname,
          };
        } catch {
          return null;
        }
      })
    );

    const items = settled
      .filter((item): item is CloudVaultItem => item !== null)
      .sort((a, b) => b.updatedAt - a.updatedAt);

    return NextResponse.json(
      { items },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[vault GET]", err);
    return NextResponse.json(
      { error: "Gagal mengambil data dari Vercel Blob." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const denied = await ensureAuthorized();
  if (denied) return denied;

  const contentType = request.headers.get("content-type") || "";
  const now = Date.now();

  try {
    // 1. Multipart File Upload
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const tag = String(formData.get("tag") || "Document").slice(0, 40);

      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "File tidak ditemukan dalam permintaan." },
          { status: 400 }
        );
      }

      if (file.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: "Ukuran file melebihi batas 4.4 MB per upload." },
          { status: 413 }
        );
      }

      const id = `file_${now}_${Math.random().toString(36).slice(2, 8)}`;
      const safeName = sanitizeFileName(file.name);
      const fileBlob = await put(`${FILE_PREFIX}${id}-${safeName}`, file, {
        access: "public",
        addRandomSuffix: true,
        contentType: file.type || "application/octet-stream",
      });

      const metaItem: CloudVaultItem = {
        id,
        kind: "file",
        title: file.name,
        tag,
        createdAt: now,
        updatedAt: now,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        fileUrl: fileBlob.url,
        downloadUrl: fileBlob.downloadUrl,
        filePathname: fileBlob.pathname,
      };

      const metaBlob = await put(
        `${META_PREFIX}${id}.json`,
        JSON.stringify(metaItem),
        {
          access: "public",
          addRandomSuffix: false,
          contentType: "application/json",
        }
      );

      return NextResponse.json({
        item: {
          ...metaItem,
          metaUrl: metaBlob.url,
          metaPathname: metaBlob.pathname,
        },
      });
    }

    // 2. JSON Note Creation
    const body = (await request.json()) as {
      title?: string;
      tag?: string;
      content?: string;
    };

    const title = (body.title || "").trim() || "Catatan Tanpa Judul";
    const tag = (body.tag || "Personal").trim().slice(0, 40) || "Personal";
    const content = (body.content || "").trim();

    if (!title && !content) {
      return NextResponse.json(
        { error: "Judul atau isi catatan tidak boleh kosong." },
        { status: 400 }
      );
    }

    const id = `note_${now}_${Math.random().toString(36).slice(2, 8)}`;
    const metaItem: CloudVaultItem = {
      id,
      kind: "note",
      title,
      tag,
      createdAt: now,
      updatedAt: now,
      content,
    };

    const metaBlob = await put(
      `${META_PREFIX}${id}.json`,
      JSON.stringify(metaItem),
      {
        access: "public",
        addRandomSuffix: false,
        contentType: "application/json",
      }
    );

    return NextResponse.json({
      item: {
        ...metaItem,
        metaUrl: metaBlob.url,
        metaPathname: metaBlob.pathname,
      },
    });
  } catch (err) {
    console.error("[vault POST]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan item ke Vercel Blob." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const denied = await ensureAuthorized();
  if (denied) return denied;

  try {
    const body = (await request.json()) as {
      id?: string;
      title?: string;
      tag?: string;
      content?: string;
      createdAt?: number;
    };

    const id = (body.id || "").trim();
    if (!id || !id.startsWith("note_")) {
      return NextResponse.json(
        { error: "ID catatan tidak valid." },
        { status: 400 }
      );
    }

    const title = (body.title || "").trim() || "Catatan Tanpa Judul";
    const tag = (body.tag || "Personal").trim().slice(0, 40) || "Personal";
    const content = (body.content || "").trim();
    const now = Date.now();

    const updatedItem: CloudVaultItem = {
      id,
      kind: "note",
      title,
      tag,
      createdAt: typeof body.createdAt === "number" ? body.createdAt : now,
      updatedAt: now,
      content,
    };

    const metaBlob = await put(
      `${META_PREFIX}${id}.json`,
      JSON.stringify(updatedItem),
      {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
      }
    );

    return NextResponse.json({
      item: {
        ...updatedItem,
        metaUrl: metaBlob.url,
        metaPathname: metaBlob.pathname,
      },
    });
  } catch (err) {
    console.error("[vault PATCH]", err);
    return NextResponse.json(
      { error: "Gagal memperbarui catatan di Vercel Blob." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const denied = await ensureAuthorized();
  if (denied) return denied;

  try {
    const body = (await request.json()) as {
      id?: string;
      metaUrl?: string;
      fileUrl?: string;
    };

    const targets: string[] = [];
    if (body.metaUrl) {
      targets.push(body.metaUrl);
    } else if (body.id) {
      targets.push(`${META_PREFIX}${body.id}.json`);
    }
    if (body.fileUrl) {
      targets.push(body.fileUrl);
    }

    if (targets.length === 0) {
      return NextResponse.json(
        { error: "Target item untuk dihapus tidak valid." },
        { status: 400 }
      );
    }

    await del(targets);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[vault DELETE]", err);
    return NextResponse.json(
      { error: "Gagal menghapus item dari Vercel Blob." },
      { status: 500 }
    );
  }
}
