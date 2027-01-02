"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Delete,
  Loader2,
  LogOut,
  RefreshCw,
  UserCheck,
  UserRound,
  X,
} from "lucide-react";
import { useStudy } from "./StudyContext";
import { readDsaSolvedIds } from "@/lib/sync";
import { readQaPracticedIds, readSqlSolvedIds } from "@/lib/cloudProfile";

export function AccountSyncButton() {
  const {
    progress,
    hydrated,
    cloudSync,
    loginPersonalAccount,
    logoutPersonalAccount,
    syncNow,
  } = useStudy();

  const pinLength = cloudSync.pinLength;
  const [open, setOpen] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const submitPin = useCallback(
    async (pin: string) => {
      setVerifying(true);
      setPinError(null);
      const res = await loginPersonalAccount(pin);
      setVerifying(false);
      if (res.ok) {
        setPinInput("");
      } else {
        setPinError(res.error || "PIN salah.");
        setTimeout(() => setPinInput(""), 360);
      }
    },
    [loginPersonalAccount]
  );

  const pushDigit = useCallback(
    (d: string) => {
      if (verifying) return;
      setPinError(null);
      setPinInput((prev) => {
        if (prev.length >= pinLength) return prev;
        const next = prev + d;
        if (next.length === pinLength) {
          void submitPin(next);
        }
        return next;
      });
    },
    [verifying, submitPin, pinLength]
  );

  const popDigit = useCallback(() => {
    if (verifying) return;
    setPinError(null);
    setPinInput((prev) => prev.slice(0, -1));
  }, [verifying]);

  // Keyboard support when PIN modal is open
  useEffect(() => {
    if (!open || cloudSync.authenticated) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        pushDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        popDigit();
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, cloudSync.authenticated, pushDigit, popDigit]);

  const dsaCount = open && hydrated ? readDsaSolvedIds().length : 0;
  const sqlCount = open && hydrated ? readSqlSolvedIds().length : 0;
  const qaCount = open && hydrated ? readQaPracticedIds().length : 0;

  return (
    <>
      <button
        onClick={() => {
          setPinInput("");
          setPinError(null);
          setOpen(true);
        }}
        title={
          cloudSync.authenticated
            ? "Akun Personal Aktif (Auto-Sync HP ↔ Laptop)"
            : "Login Akun Personal (PIN) untuk Auto-Sync HP ↔ Laptop"
        }
        aria-label="Akun Personal & Cloud Sync"
        className={`relative h-8 sm:h-9 px-2 sm:px-2.5 rounded-md border inline-flex items-center gap-1.5 text-[11px] font-mono font-medium transition-colors cursor-pointer active:scale-95 ${
          cloudSync.authenticated
            ? "border-[#1f6e4a]/45 bg-[#eef5f0] text-[#1f5e42] dark:bg-[#172820] dark:text-[#6cc49a] dark:border-[#244234]"
            : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
        }`}
      >
        {cloudSync.syncing ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : cloudSync.authenticated ? (
          <UserCheck className="w-3.5 h-3.5" />
        ) : (
          <UserRound className="w-3.5 h-3.5" />
        )}
        <span className="hidden sm:inline md:hidden lg:inline">
          {cloudSync.authenticated ? "Alex" : "Sync"}
        </span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-5 card-stack my-auto"
            >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
                  Personal Cloud Profile
                </p>
                <h2 className="font-editorial text-2xl text-[var(--ink)] mt-0.5">
                  {cloudSync.authenticated ? "Akun Alexander" : "Login Akun Personal"}
                </h2>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-lg border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!cloudSync.authenticated ? (
              <div className="space-y-4">
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Masukkan PIN {pinLength} digit sekali di HP dan sekali di laptop. Sesi aktif <strong>30 hari</strong> — semua progress Cards, Cases, DSA, SQL Dojo, dan Q&amp;A otomatis sinkron via Vercel Blob.
                </p>

                {/* PIN Dots */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-center gap-2 py-1">
                    {Array.from({ length: pinLength }, (_, i) => {
                      const filled = i < pinInput.length;
                      return (
                        <div
                          key={i}
                          className={`${
                            pinLength > 6 ? "w-8" : "w-10"
                          } h-11 rounded-xl border-2 flex items-center justify-center transition-all ${
                            pinError
                              ? "border-[#c84b28] bg-[#c84b28]/10"
                              : filled
                              ? "border-[var(--ink)] bg-[var(--ink)]/6"
                              : "border-[var(--hairline)] bg-[var(--paper)]"
                          }`}
                        >
                          <span
                            className={`w-2.5 h-2.5 rounded-full transition-transform ${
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
                    {verifying
                      ? "Memverifikasi & menarik progress..."
                      : pinError || "Ketik angka atau tap keypad"}
                  </p>
                </div>

                {/* Compact Keypad */}
                <div className="grid grid-cols-3 gap-2">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                    <button
                      key={d}
                      type="button"
                      disabled={verifying}
                      onClick={() => pushDigit(d)}
                      className="h-11 rounded-xl border border-[var(--hairline)] bg-[var(--paper)] hover:bg-[var(--surface-muted)] font-mono text-base font-semibold text-[var(--ink)] cursor-pointer active:scale-95"
                    >
                      {d}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={verifying}
                    onClick={() => {
                      setPinInput("");
                      setPinError(null);
                    }}
                    className="h-11 rounded-xl border border-[var(--hairline)] bg-[var(--surface-muted)]/60 font-mono text-[10px] uppercase text-[var(--ink-muted)] cursor-pointer"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    disabled={verifying}
                    onClick={() => pushDigit("0")}
                    className="h-11 rounded-xl border border-[var(--hairline)] bg-[var(--paper)] hover:bg-[var(--surface-muted)] font-mono text-base font-semibold text-[var(--ink)] cursor-pointer active:scale-95"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    disabled={verifying}
                    onClick={popDigit}
                    aria-label="Hapus digit"
                    className="h-11 rounded-xl border border-[var(--hairline)] bg-[var(--surface-muted)]/60 text-[var(--ink-muted)] flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    <Delete className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Status Banner */}
                <div
                  className={`rounded-xl border p-3 flex items-center gap-2.5 text-xs ${
                    cloudSync.blobConfigured
                      ? "border-[#1f6e4a]/35 bg-[#eef5f0] text-[#1f5e42] dark:bg-[#172820] dark:text-[#6cc49a]"
                      : "border-[#c84b28]/35 bg-[#c84b28]/10 text-[var(--accent)]"
                  }`}
                >
                  {cloudSync.blobConfigured ? (
                    <Cloud className="w-4 h-4 shrink-0" />
                  ) : (
                    <CloudOff className="w-4 h-4 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {cloudSync.blobConfigured
                        ? "Auto-Sync Aktif (30 Hari)"
                        : "Mode Lokal (Blob belum aktif di env ini)"}
                    </p>
                    <p className="text-[11px] opacity-85">
                      {cloudSync.syncing
                        ? "Sedang menyinkronkan..."
                        : cloudSync.lastSyncedAt
                        ? `Terakhir sync: ${new Date(
                            cloudSync.lastSyncedAt
                          ).toLocaleTimeString("id-ID")}`
                        : "Siap menyinkronkan HP ↔ Laptop"}
                    </p>
                  </div>
                </div>

                {cloudSync.error && (
                  <p className="text-xs text-[var(--accent)] font-mono">
                    {cloudSync.error}
                  </p>
                )}

                {/* Synced Progress Summary */}
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                  <div className="rounded-lg border border-[var(--hairline)] bg-[var(--paper)] p-2.5">
                    <p className="text-[10px] text-[var(--ink-muted)]">CARDS SEEN</p>
                    <p className="text-sm font-bold text-[var(--ink)] tabular-nums">
                      {progress.seenIds.length}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--hairline)] bg-[var(--paper)] p-2.5">
                    <p className="text-[10px] text-[var(--ink-muted)]">TOTAL XP</p>
                    <p className="text-sm font-bold text-[var(--accent)] tabular-nums">
                      {progress.xp} XP
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--hairline)] bg-[var(--paper)] p-2.5">
                    <p className="text-[10px] text-[var(--ink-muted)]">DSA / SQL</p>
                    <p className="text-sm font-bold text-[var(--ink)] tabular-nums">
                      {dsaCount} DSA · {sqlCount} SQL
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--hairline)] bg-[var(--paper)] p-2.5">
                    <p className="text-[10px] text-[var(--ink-muted)]">CASES / Q&amp;A</p>
                    <p className="text-sm font-bold text-[var(--ink)] tabular-nums">
                      {(progress.solvedCaseIds ?? []).length} Case · {qaCount} Q&amp;A
                    </p>
                  </div>
                </div>

                <div className="text-[11px] text-[var(--ink-muted)] flex items-start gap-1.5 leading-relaxed">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1f6e4a] dark:text-[#34a874] shrink-0 mt-0.5" />
                  <span>
                    Perubahan otomatis dikirim 4 detik setelah selesai aksi, dan otomatis ditarik saat kamu buka app di device lain.
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => void syncNow()}
                    disabled={cloudSync.syncing || !cloudSync.blobConfigured}
                    className="flex-1 h-9 px-3 rounded-xl bg-[var(--ink)] text-[var(--paper)] text-xs font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer active:scale-95"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        cloudSync.syncing ? "animate-spin" : ""
                      }`}
                    />
                    <span>Sync Sekarang</span>
                  </button>

                  <button
                    onClick={async () => {
                      await logoutPersonalAccount();
                      setOpen(false);
                    }}
                    className="h-9 px-3 rounded-xl border border-[var(--hairline)] text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]/40 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
