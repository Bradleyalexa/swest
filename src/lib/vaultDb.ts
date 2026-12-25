export type VaultItemKind = "file" | "note";

export interface VaultItem {
  id: string;
  kind: VaultItemKind;
  title: string;
  tag: string;
  createdAt: number;
  updatedAt: number;
  // For notes
  content?: string;
  // For uploaded files
  fileName?: string;
  mimeType?: string;
  size?: number;
  blob?: Blob;
}

export interface VaultExportRecord {
  id: string;
  kind: VaultItemKind;
  title: string;
  tag: string;
  createdAt: number;
  updatedAt: number;
  content?: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
  dataUrl?: string;
}

const DB_NAME = "swest_personal_vault_v1";
const STORE_NAME = "items";
const DB_VERSION = 1;

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB tidak tersedia di browser ini."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("updatedAt", "updatedAt", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Gagal membuka Personal Vault."));
  });
}

export async function getAllVaultItems(): Promise<VaultItem[]> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as VaultItem[]) ?? [];
      items.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function putVaultItem(item: VaultItem): Promise<void> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put(item);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function deleteVaultItem(id: string): Promise<void> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function clearVaultItems(): Promise<void> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function exportVaultJson(): Promise<string> {
  const items = await getAllVaultItems();
  const records: VaultExportRecord[] = [];
  for (const item of items) {
    const rec: VaultExportRecord = {
      id: item.id,
      kind: item.kind,
      title: item.title,
      tag: item.tag,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      content: item.content,
      fileName: item.fileName,
      mimeType: item.mimeType,
      size: item.size,
    };
    if (item.kind === "file" && item.blob) {
      rec.dataUrl = await blobToDataUrl(item.blob);
    }
    records.push(rec);
  }
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      items: records,
    },
    null,
    2
  );
}

export async function importVaultJson(jsonText: string): Promise<number> {
  const parsed = JSON.parse(jsonText) as { items?: VaultExportRecord[] };
  if (!parsed || !Array.isArray(parsed.items)) {
    throw new Error("Format file backup vault tidak valid.");
  }

  let imported = 0;
  for (const rec of parsed.items) {
    if (!rec.id || !rec.kind || !rec.title) continue;
    const item: VaultItem = {
      id: rec.id,
      kind: rec.kind,
      title: rec.title,
      tag: rec.tag || "Personal",
      createdAt: rec.createdAt || Date.now(),
      updatedAt: rec.updatedAt || Date.now(),
      content: rec.content,
      fileName: rec.fileName,
      mimeType: rec.mimeType,
      size: rec.size,
    };
    if (rec.kind === "file" && rec.dataUrl) {
      item.blob = await dataUrlToBlob(rec.dataUrl);
      item.size = item.blob.size;
    }
    await putVaultItem(item);
    imported += 1;
  }
  return imported;
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let idx = 0;
  let value = bytes;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value < 10 && idx > 0 ? value.toFixed(1) : Math.round(value)} ${units[idx]}`;
}
