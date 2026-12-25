"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Delete,
  Download,
  Eye,
  File as FileIcon,
  FileAudio,
  FileImage,
  FileText,
  FolderUp,
  HardDrive,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  StickyNote,
  Trash2,
  Unlock,
  Upload,
  X,
} from "lucide-react";
import {
  VaultItem,
  deleteVaultItem,
  exportVaultJson,
  formatBytes,
  getAllVaultItems,
  importVaultJson,
  putVaultItem,
} from "@/lib/vaultDb";

const VAULT_PIN = "4137";
const SESSION_KEY = "swest_vault_session_v1";
const TAG_OPTIONS = ["Personal", "Document", "Interview", "Media", "Snippet"] as const;

type FilterKind = "all" | "file" | "note";

function getFileIcon(mimeType?: string) {
  if (!mimeType) return FileIcon;
  if (mimeType.startsWith("image/")) return FileImage;
  if (mimeType.startsWith("audio/")) return FileAudio;
  if (mimeType.includes("pdf") || mimeType.startsWith("text/")) return FileText;
  return FileIcon;
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PersonalVaultPage() {
  const [hydrated, setHydrated] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  // PIN gate state
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  // Vault state
  const [items, setItems] = useState<VaultItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [filterKind, setFilterKind] = useState<FilterKind>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Add panels
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteTag, setNoteTag] = useState<string>("Personal");
  const [noteContent, setNoteContent] = useState("");
  const [uploadTag, setUploadTag] = useState<string>("Document");
  const [isDragging, setIsDragging] = useState(false);

  // Preview & actions
  const [previewItem, setPreviewItem] = useState<VaultItem | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  const loadVault = useCallback(async () => {
    setLoadingItems(true);
    try {
      const all = await getAllVaultItems();
      setItems(all);
    } catch {
      showToast("Gagal membaca penyimpanan lokal browser.");
    } finally {
      setLoadingItems(false);
    }
  }, [showToast]);

  // Restore session unlock state
  useEffect(() => {
    try {
      const isOpen = sessionStorage.getItem(SESSION_KEY) === "unlocked";
      setUnlocked(isOpen);
    } catch {
      setUnlocked(false);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (unlocked) {
      loadVault();
    }
  }, [unlocked, loadVault]);

  // Manage Object URL for file previews
  useEffect(() => {
    if (!previewItem || previewItem.kind !== "file" || !previewItem.blob) {
      setPreviewUrl(null);
      setPreviewText(null);
      return;
    }

    const mime = previewItem.mimeType || "";
    if (
      mime.startsWith("text/") ||
      mime.includes("json") ||
      previewItem.fileName?.endsWith(".md")
    ) {
      let cancelled = false;
      previewItem.blob.text().then((txt) => {
        if (!cancelled) setPreviewText(txt);
      });
      setPreviewUrl(null);
      return () => {
        cancelled = true;
      };
    }

    const url = URL.createObjectURL(previewItem.blob);
    setPreviewUrl(url);
    setPreviewText(null);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [previewItem]);

  // Handle PIN digit entry
  const submitPinDigit = useCallback(
    (digit: string) => {
      setPinError(false);
      setPinInput((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          if (next === VAULT_PIN) {
            try {
              sessionStorage.setItem(SESSION_KEY, "unlocked");
            } catch {
              // Ignore sessionStorage error
            }
            setUnlocked(true);
            return "";
          } else {
            setPinError(true);
            setTimeout(() => {
              setPinInput("");
              setPinError(false);
            }, 450);
            return next;
          }
        }
        return next;
      });
    },
    []
  );

  const backspacePin = useCallback(() => {
    setPinError(false);
    setPinInput((prev) => prev.slice(0, -1));
  }, []);

  // Desktop keyboard support on PIN screen
  useEffect(() => {
    if (!hydrated || unlocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        submitPinDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backspacePin();
      } else if (e.key === "Escape") {
        setPinInput("");
        setPinError(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hydrated, unlocked, submitPinDigit, backspacePin]);

  const handleLock = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    setPreviewItem(null);
    setUnlocked(false);
    setPinInput("");
    setPinError(false);
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const now = Date.now();

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const item: VaultItem = {
          id: `file_${now}_${i}_${Math.random().toString(36).slice(2, 7)}`,
          kind: "file",
          title: file.name,
          tag: uploadTag,
          createdAt: now + i,
          updatedAt: now + i,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          size: file.size,
          blob: file,
        };
        await putVaultItem(item);
      }
      await loadVault();
      showToast(`${files.length} file tersimpan ke Personal Vault.`);
    } catch {
      showToast("Gagal menyimpan file. Cek sisa kuota penyimpanan browser.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteContent.trim()) return;
    const now = Date.now();
    const item: VaultItem = {
      id: `note_${now}_${Math.random().toString(36).slice(2, 7)}`,
      kind: "note",
      title: noteTitle.trim() || "Catatan Tanpa Judul",
      tag: noteTag,
      createdAt: now,
      updatedAt: now,
      content: noteContent.trim(),
    };
    await putVaultItem(item);
    setNoteTitle("");
    setNoteContent("");
    setShowNoteForm(false);
    await loadVault();
    showToast("Catatan tersimpan di Personal Vault.");
  };

  const handleDelete = async (id: string) => {
    await deleteVaultItem(id);
    if (previewItem?.id === id) setPreviewItem(null);
    setConfirmDeleteId(null);
    await loadVault();
    showToast("Item dihapus dari vault.");
  };

  const handleDownloadFile = (item: VaultItem) => {
    if (item.kind !== "file" || !item.blob) return;
    const url = URL.createObjectURL(item.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = item.fileName || item.title;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyNote = async (item: VaultItem) => {
    if (!item.content) return;
    try {
      await navigator.clipboard.writeText(item.content);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((c) => (c === item.id ? null : c)), 1800);
    } catch {
      // Ignore
    }
  };

  const handleExportBackup = async () => {
    try {
      const json = await exportVaultJson();
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `swest-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Backup vault berhasil diunduh.");
    } catch {
      showToast("Gagal membuat backup vault.");
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const count = await importVaultJson(text);
      await loadVault();
      showToast(`${count} item berhasil diimpor ke vault.`);
    } catch {
      showToast("File backup tidak valid atau rusak.");
    } finally {
      if (importInputRef.current) importInputRef.current.value = "";
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filterKind !== "all" && item.kind !== filterKind) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        (item.content?.toLowerCase().includes(q) ?? false) ||
        (item.fileName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, filterKind, searchQuery]);

  const totalStorageBytes = useMemo(
    () =>
      items.reduce(
        (acc, item) =>
          acc + (item.size ?? (item.content ? new Blob([item.content]).size : 0)),
        0
      ),
    [items]
  );

  // =========================================================================
  // PIN LOCK SCREEN
  // =========================================================================
  if (!hydrated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="font-mono text-xs text-[var(--ink-muted)]">Memuat vault...</p>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-[68vh] flex items-center justify-center py-6">
        <div className="w-full max-w-sm rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6 sm:p-7 space-y-6 card-stack">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-muted)] mx-auto flex items-center justify-center">
              <Lock className="w-5 h-5 text-[var(--accent)]" />
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
              Personal Vault • Local Only
            </p>
            <h1 className="font-editorial text-2xl text-[var(--ink)]">
              Masukkan PIN 4 Digit
            </h1>
            <p className="text-xs text-[var(--ink-muted)]">
              Tersimpan lokal di browser tanpa database. Sesi terbuka sampai tab ditutup atau dikunci manual.
            </p>
          </div>

          {/* 4 PIN Dots */}
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-3.5 py-2">
              {[0, 1, 2, 3].map((idx) => {
                const filled = idx < pinInput.length;
                return (
                  <div
                    key={idx}
                    className={`w-11 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${
                      pinError
                        ? "border-[#c84b28] bg-[#c84b28]/10"
                        : filled
                        ? "border-[var(--ink)] bg-[var(--ink)]/6"
                        : "border-[var(--hairline)] bg-[var(--paper)]"
                    }`}
                  >
                    <span
                      className={`w-3 h-3 rounded-full transition-transform ${
                        filled
                          ? pinError
                            ? "bg-[#c84b28] scale-110"
                            : "bg-[var(--ink)] scale-100"
                          : "scale-0"
                      }`}
                    />
                  </div>
                );
              })}
            </div>
            <p
              className={`text-center font-mono text-[11px] min-h-[16px] ${
                pinError ? "text-[var(--accent)]" : "text-[var(--ink-muted)]"
              }`}
            >
              {pinError ? "PIN salah. Coba lagi." : "Ketik angka atau tap keypad"}
            </p>
          </div>

          {/* Touch-friendly 3x4 Keypad */}
          <div className="grid grid-cols-3 gap-2.5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => submitPinDigit(digit)}
                className="h-13 rounded-xl border border-[var(--hairline)] bg-[var(--paper)] hover:bg-[var(--surface-muted)] font-mono text-lg font-semibold text-[var(--ink)] transition-colors cursor-pointer active:scale-95"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPinInput("");
                setPinError(false);
              }}
              className="h-13 rounded-xl border border-[var(--hairline)] bg-[var(--surface-muted)]/60 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer active:scale-95"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => submitPinDigit("0")}
              className="h-13 rounded-xl border border-[var(--hairline)] bg-[var(--paper)] hover:bg-[var(--surface-muted)] font-mono text-lg font-semibold text-[var(--ink)] transition-colors cursor-pointer active:scale-95"
            >
              0
            </button>
            <button
              type="button"
              onClick={backspacePin}
              aria-label="Hapus digit"
              className="h-13 rounded-xl border border-[var(--hairline)] bg-[var(--surface-muted)]/60 text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center transition-colors cursor-pointer active:scale-95"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // UNLOCKED PERSONAL VAULT
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--hairline)]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#1f6e4a] dark:text-[#34a874] font-semibold">
            <Unlock className="w-3.5 h-3.5" />
            <span>Vault Terbuka • Sesi Lokal</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--ink)]">
            Personal Vault
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-xl leading-relaxed">
            Simpan file (PDF, gambar, audio, dokumen) dan catatan pribadi langsung di browser ini tanpa database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportBackup}
            disabled={items.length === 0}
            className="h-9 px-3 rounded-lg border border-[var(--hairline)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink-muted)] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Backup</span>
          </button>

          <button
            onClick={() => importInputRef.current?.click()}
            className="h-9 px-3 rounded-lg border border-[var(--hairline)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink-muted)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FolderUp className="w-3.5 h-3.5" />
            <span>Import</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportBackup}
            className="hidden"
          />

          <button
            onClick={handleLock}
            className="h-9 px-3.5 rounded-lg bg-[var(--ink)] text-[var(--paper)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Kunci Vault</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {statusMessage && (
        <div className="rounded-xl border border-[#1f6e4a]/30 bg-[#eef5f0] dark:bg-[#172820] px-4 py-2.5 text-xs font-medium text-[#1f5e42] dark:text-[#6cc49a] flex items-center justify-between gap-2">
          <span>{statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Storage Stats + Action Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Dropzone Upload Card */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFilesSelected(e.dataTransfer.files);
          }}
          className={`md:col-span-2 rounded-2xl border-2 border-dashed p-5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            isDragging
              ? "border-[var(--accent)] bg-[var(--accent)]/8"
              : "border-[var(--hairline)] bg-[var(--surface)]"
          }`}
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
              <Upload className="w-4 h-4 text-[var(--accent)]" />
              <span>Upload File ke Vault</span>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              Drag &amp; drop atau pilih file apa saja (PDF, gambar, CV, audio, catatan). Tersimpan permanen di IndexedDB browser ini.
            </p>
            <div className="flex items-center gap-1.5 pt-1 flex-wrap">
              <span className="font-mono text-[10px] text-[var(--ink-muted)]">Tag:</span>
              {TAG_OPTIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setUploadTag(t)}
                  className={`px-2 py-0.5 rounded font-mono text-[10px] border cursor-pointer transition-colors ${
                    uploadTag === t
                      ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)] font-semibold"
                      : "border-[var(--hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer active:scale-95 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Pilih File</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={(e) => handleFilesSelected(e.target.files)}
            className="hidden"
          />
        </div>

        {/* Storage & Add Note Card */}
        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
                <HardDrive className="w-3.5 h-3.5" />
                Local Storage
              </span>
              <span className="font-mono text-[11px] font-semibold text-[var(--ink)] tabular-nums">
                {formatBytes(totalStorageBytes)}
              </span>
            </div>
            <p className="font-mono text-[11px] text-[var(--ink-muted)]">
              {items.length} item ({items.filter((i) => i.kind === "file").length} file •{" "}
              {items.filter((i) => i.kind === "note").length} catatan)
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowNoteForm((v) => !v)}
            className="w-full h-10 px-3.5 rounded-xl border border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showNoteForm ? "Tutup Form Catatan" : "Tulis Catatan Pribadi"}</span>
          </button>
        </div>
      </div>

      {/* Add Note Form */}
      {showNoteForm && (
        <form
          onSubmit={handleSaveNote}
          className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] font-semibold">
              Catatan Pribadi Baru
            </p>
            <button
              type="button"
              onClick={() => setShowNoteForm(false)}
              className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Judul catatan (mis. Link CV, Catatan Interview, dll.)"
              className="sm:col-span-2 h-10 px-3.5 rounded-xl border border-[var(--hairline)] bg-[var(--paper)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
            />
            <select
              value={noteTag}
              onChange={(e) => setNoteTag(e.target.value)}
              className="h-10 px-3 rounded-xl border border-[var(--hairline)] bg-[var(--paper)] text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
            >
              {TAG_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  Tag: {t}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={4}
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            placeholder="Tulis catatan, link, atau potongan teks rahasiamu di sini..."
            className="w-full p-3.5 rounded-xl border border-[var(--hairline)] bg-[var(--paper)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] resize-y"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNoteForm(false)}
              className="h-9 px-3.5 rounded-lg border border-[var(--hairline)] text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer hover:bg-[var(--accent-hover)]"
            >
              Simpan Catatan
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari file, catatan, atau tag..."
            className="w-full h-10 pl-10 pr-8 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 sm:inline-flex gap-1.5">
          {(
            [
              { id: "all", label: `Semua (${items.length})` },
              {
                id: "file",
                label: `File (${items.filter((i) => i.kind === "file").length})`,
              },
              {
                id: "note",
                label: `Catatan (${items.filter((i) => i.kind === "note").length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterKind(tab.id)}
              className={`h-10 px-3 rounded-xl border font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                filterKind === tab.id
                  ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Vault Items List */}
      {loadingItems ? (
        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-10 text-center">
          <p className="font-mono text-xs text-[var(--ink-muted)]">Membaca isi vault...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-10 text-center space-y-2">
          <ShieldCheck className="w-7 h-7 text-[var(--ink-muted)] mx-auto" />
          <p className="font-editorial text-lg text-[var(--ink)]">
            {items.length === 0 ? "Vault masih kosong" : "Tidak ada item yang cocok"}
          </p>
          <p className="text-xs text-[var(--ink-muted)] max-w-sm mx-auto">
            {items.length === 0
              ? "Upload file pertama atau tulis catatan pribadi di atas. Semuanya tersimpan aman secara lokal di browser ini."
              : "Coba ubah kata kunci pencarian atau filter tipe item."}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3.5">
          {filteredItems.map((item) => {
            const Icon = item.kind === "note" ? StickyNote : getFileIcon(item.mimeType);
            const isConfirming = confirmDeleteId === item.id;

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl border border-[var(--hairline)] bg-[var(--surface-muted)] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[var(--accent)]" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--ink-muted)]">
                        {item.tag}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                        {item.kind === "file"
                          ? formatBytes(item.size ?? 0)
                          : "Catatan"}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--ink)] truncate">
                      {item.title}
                    </h3>
                    {item.kind === "note" && item.content && (
                      <p className="text-xs text-[var(--ink-muted)] line-clamp-2 whitespace-pre-line">
                        {item.content}
                      </p>
                    )}
                    <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                      {formatDate(item.updatedAt)}
                    </p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--hairline)]">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPreviewItem(item)}
                      className="h-8 px-2.5 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] text-[11px] font-medium text-[var(--ink)] hover:border-[var(--ink-muted)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Lihat</span>
                    </button>

                    {item.kind === "file" ? (
                      <button
                        onClick={() => handleDownloadFile(item)}
                        className="h-8 px-2.5 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] text-[11px] font-medium text-[var(--ink)] hover:border-[var(--ink-muted)] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleCopyNote(item)}
                        className="h-8 px-2.5 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] text-[11px] font-medium text-[var(--ink)] hover:border-[var(--ink-muted)] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#1f6e4a] dark:text-[#34a874]" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {isConfirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="h-8 px-2.5 rounded-lg bg-[var(--accent)] text-white text-[11px] font-medium cursor-pointer"
                      >
                        Hapus?
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="h-8 px-2 rounded-lg border border-[var(--hairline)] text-[11px] text-[var(--ink-muted)] cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label="Hapus item"
                      className="h-8 w-8 rounded-lg text-[var(--ink-muted)] hover:text-[var(--accent)] hover:bg-[var(--accent)]/10 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Local-Only Info Note */}
      <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface-muted)]/50 p-3.5 text-[11px] text-[var(--ink-muted)] leading-relaxed">
        <strong className="text-[var(--ink)]">Cara kerja tanpa DB:</strong> File dan catatan disimpan lokal di{" "}
        <span className="font-mono">IndexedDB</span> browser (kapasitas jauh lebih besar dari cookie 4 KB), sedangkan status terbuka PIN disimpan di{" "}
        <span className="font-mono">sessionStorage</span> sehingga otomatis terkunci lagi saat tab ditutup. Data hanya ada di perangkat/browser ini—pakai tombol{" "}
        <strong className="text-[var(--ink)]">Backup</strong> jika ingin pindah perangkat.
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] flex flex-col overflow-hidden"
          >
            <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--hairline)] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                  {previewItem.tag} •{" "}
                  {previewItem.kind === "file"
                    ? formatBytes(previewItem.size ?? 0)
                    : "Catatan"}
                </p>
                <h2 className="text-sm sm:text-base font-semibold text-[var(--ink)] truncate">
                  {previewItem.title}
                </h2>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="w-8 h-8 rounded-lg border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto flex-1">
              {previewItem.kind === "note" ? (
                <pre className="text-sm text-[var(--ink)] whitespace-pre-wrap font-sans leading-relaxed">
                  {previewItem.content || "(Kosong)"}
                </pre>
              ) : previewText !== null ? (
                <pre className="text-xs font-mono text-[var(--ink)] whitespace-pre-wrap leading-relaxed bg-[var(--paper)] p-4 rounded-xl border border-[var(--hairline)]">
                  {previewText}
                </pre>
              ) : previewUrl && previewItem.mimeType?.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt={previewItem.title}
                  className="max-h-[60vh] mx-auto rounded-xl object-contain"
                />
              ) : previewUrl && previewItem.mimeType?.includes("pdf") ? (
                <iframe
                  src={previewUrl}
                  title={previewItem.title}
                  className="w-full h-[60vh] rounded-xl border border-[var(--hairline)]"
                />
              ) : previewUrl && previewItem.mimeType?.startsWith("audio/") ? (
                <div className="py-8 flex flex-col items-center gap-4">
                  <FileAudio className="w-10 h-10 text-[var(--accent)]" />
                  <audio controls src={previewUrl} className="w-full max-w-md" />
                </div>
              ) : (
                <div className="py-10 text-center space-y-3">
                  <FileIcon className="w-10 h-10 text-[var(--ink-muted)] mx-auto" />
                  <p className="text-sm text-[var(--ink)]">
                    Preview langsung tidak tersedia untuk tipe file ini ({previewItem.mimeType || "unknown"}).
                  </p>
                  <button
                    onClick={() => handleDownloadFile(previewItem)}
                    className="h-9 px-4 rounded-lg bg-[var(--accent)] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh File</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
