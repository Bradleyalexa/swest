"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Link2,
  Smartphone,
  Upload,
  X,
} from "lucide-react";
import { useStudy } from "./StudyContext";
import {
  DecodedSyncData,
  decodeSyncInput,
  encodeSyncCode,
  readDsaSolvedIds,
  writeDsaSolvedIds,
} from "@/lib/sync";

export function SyncPanel() {
  const { progress, hydrated, importProgress } = useStudy();

  const [copiedType, setCopiedType] = useState<"link" | "code" | null>(null);
  const [showImportBox, setShowImportBox] = useState(false);
  const [pasteInput, setPasteInput] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingSync, setPendingSync] = useState<DecodedSyncData | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Auto-detect ?sync=... Magic Link when opened on another device
  useEffect(() => {
    if (!hydrated) return;
    queueMicrotask(() => {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("sync");
      if (!token) return;
      const decoded = decodeSyncInput(token);
      if (decoded) {
        setPendingSync(decoded);
      } else {
        setImportError("Magic Sync Link tidak valid atau terpotong.");
      }
      // Clean ?sync= from URL bar so refresh won't re-prompt
      params.delete("sync");
      const nextUrl =
        window.location.pathname +
        (params.toString() ? `?${params.toString()}` : "") +
        window.location.hash;
      window.history.replaceState({}, "", nextUrl);
    });
  }, [hydrated]);

  const buildCode = () => encodeSyncCode(progress, readDsaSolvedIds());

  const handleCopyLink = async () => {
    const code = buildCode();
    const url = `${window.location.origin}/?sync=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedType("link");
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      setImportError("Gagal menyalin otomatis — browser memblokir clipboard.");
    }
  };

  const handleCopyCode = async () => {
    const code = buildCode();
    try {
      await navigator.clipboard.writeText(code);
      setCopiedType("code");
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      setImportError("Gagal menyalin otomatis — browser memblokir clipboard.");
    }
  };

  const handleDownloadJson = () => {
    const snapshot = {
      app: "SWEST",
      exportedAt: new Date().toISOString(),
      progress,
      dsaSolvedIds: readDsaSolvedIds(),
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `swest-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePreviewPaste = () => {
    setImportError(null);
    const decoded = decodeSyncInput(pasteInput);
    if (!decoded) {
      setImportError(
        "Kode / Link / JSON tidak valid. Pastikan seluruh Magic Link atau Sync Code (SW1...) tersalin penuh."
      );
      return;
    }
    setPendingSync(decoded);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const decoded = decodeSyncInput(text);
      if (!decoded) {
        setImportError("File JSON backup tidak valid.");
      } else {
        setPendingSync(decoded);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const applySync = (mode: "merge" | "replace") => {
    if (!pendingSync) return;
    importProgress(pendingSync.progress, mode);
    if (mode === "merge") {
      const mergedDsa = Array.from(
        new Set([...readDsaSolvedIds(), ...pendingSync.dsaSolvedIds])
      ).sort((a, b) => a - b);
      writeDsaSolvedIds(mergedDsa);
    } else {
      writeDsaSolvedIds(pendingSync.dsaSolvedIds);
    }

    setPendingSync(null);
    setPasteInput("");
    setShowImportBox(false);
    setImportError(null);
    setStatusMessage(
      mode === "merge"
        ? "Progress berhasil digabungkan (Merge) dari device lain!"
        : "Progress berhasil ditimpa (Replace) dari device lain!"
    );
    setTimeout(() => setStatusMessage(null), 4000);
  };

  if (!hydrated) return null;

  return (
    <section className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
      {/* Incoming Magic Sync Confirmation Modal/Banner — immediately visible at top of viewport */}
      {pendingSync && (
        <div className="fixed top-16 inset-x-4 z-50 max-w-lg mx-auto rounded-2xl border-2 border-[var(--accent)] bg-[var(--surface)] p-5 space-y-3.5 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-[var(--accent)]">
                Data Progress Ditemukan
              </p>
              <p className="text-sm font-semibold text-[var(--ink)] mt-0.5">
                Impor progress ini ke device sekarang?
              </p>
            </div>
            <button
              onClick={() => setPendingSync(null)}
              aria-label="Tutup"
              className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 font-mono text-[11px] text-[var(--ink)] tabular-nums">
            <span className="px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--hairline)]">
              {pendingSync.progress.seenIds.length} Seen
            </span>
            <span className="px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--hairline)]">
              {pendingSync.progress.xp} XP
            </span>
            <span className="px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--hairline)]">
              {(pendingSync.progress.solvedCaseIds ?? []).length} Cases
            </span>
            <span className="px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--hairline)]">
              {pendingSync.dsaSolvedIds.length} DSA
            </span>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => applySync("merge")}
              className="min-h-[40px] px-3.5 rounded-lg bg-[var(--ink)] text-[var(--paper)] font-mono text-[11px] uppercase tracking-wider font-semibold cursor-pointer active:scale-[0.98]"
            >
              Gabungkan (Merge)
            </button>
            <button
              onClick={() => applySync("replace")}
              className="min-h-[40px] px-3.5 rounded-lg border border-[var(--accent)] text-[var(--accent)] font-mono text-[11px] uppercase tracking-wider font-semibold cursor-pointer active:scale-[0.98]"
            >
              Timpa (Replace)
            </button>
            <button
              onClick={() => setPendingSync(null)}
              className="min-h-[40px] px-3 rounded-lg border border-[var(--hairline)] text-[var(--ink-muted)] font-mono text-[11px] cursor-pointer"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Main Sync Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Pindah / Sync Device (Tanpa Akun)</span>
          </div>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            Salin <strong>Magic Sync Link</strong> lalu kirim ke WA/Telegram sendiri dan buka di HP/laptop lain — termasuk progress Seen, XP, Cases, &amp; DSA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleCopyLink}
            className="min-h-[38px] px-3 rounded-lg bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 font-mono text-[11px] font-semibold inline-flex items-center gap-1.5 transition-opacity cursor-pointer active:scale-[0.98]"
          >
            {copiedType === "link" ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Link Tersalin!
              </>
            ) : (
              <>
                <Link2 className="w-3.5 h-3.5" />
                Copy Sync Link
              </>
            )}
          </button>

          <button
            onClick={handleCopyCode}
            className="min-h-[38px] px-3 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--ink)] font-mono text-[11px] font-medium text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
          >
            {copiedType === "code" ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#1f6e4a]" />
                Kode Tersalin!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Code
              </>
            )}
          </button>

          <button
            onClick={() => {
              setShowImportBox((v) => !v);
              setImportError(null);
            }}
            className="min-h-[38px] px-3 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--ink)] font-mono text-[11px] font-medium text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Import
          </button>

          <button
            onClick={handleDownloadJson}
            title="Download backup JSON"
            className="min-h-[38px] px-2.5 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--ink)] font-mono text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">JSON</span>
          </button>
        </div>
      </div>

      {/* Collapsible Manual Import Box */}
      {showImportBox && (
        <div className="pt-3 border-t border-[var(--hairline)] space-y-2.5">
          <textarea
            rows={2}
            value={pasteInput}
            onChange={(e) => setPasteInput(e.target.value)}
            placeholder="Tempel Magic Sync Link, Sync Code (SW1...), atau isi JSON backup di sini..."
            className="w-full p-3 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] font-mono text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePreviewPaste}
                className="min-h-[38px] px-3.5 rounded-lg bg-[var(--accent)] text-white font-mono text-[11px] uppercase tracking-wider font-semibold cursor-pointer"
              >
                Cek &amp; Impor
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[38px] px-3 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] font-mono text-[11px] text-[var(--ink)] cursor-pointer"
              >
                Upload File .json
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
            <button
              onClick={() => setShowImportBox(false)}
              className="font-mono text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {importError && (
        <p className="font-mono text-xs text-[#b91c1c] dark:text-[#fca5a5]">
          {importError}
        </p>
      )}
      {statusMessage && (
        <p className="font-mono text-xs text-[#1f6e4a] dark:text-[#6cc49a] font-semibold">
          {statusMessage}
        </p>
      )}
    </section>
  );
}
