"use client";

import { useCallback, useEffect, useState } from "react";
import { Delete, Lock } from "lucide-react";
import { useStudy } from "./StudyContext";

const KEY_CLASS =
  "h-13 rounded-xl border border-[var(--hairline)] font-mono font-semibold text-[var(--ink)] hover:bg-[var(--surface-muted)] disabled:opacity-50 transition-colors cursor-pointer active:scale-95 flex items-center justify-center";

/** Layar PIN satu halaman penuh, memakai akun personal yang sama. */
export function PinGate({ title }: { title: string }) {
  const { cloudSync, loginPersonalAccount } = useStudy();
  const { pinLength } = cloudSync;
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const push = useCallback(
    (digit: string) => {
      if (busy || pin.length >= pinLength) return;
      const next = pin + digit;
      setError(null);
      setPin(next);
      if (next.length < pinLength) return;
      setBusy(true);
      void loginPersonalAccount(next).then((res) => {
        setBusy(false);
        setPin("");
        if (!res.ok) setError(res.error || "PIN salah.");
      });
    },
    [busy, pin, pinLength, loginPersonalAccount]
  );

  const pop = useCallback(() => {
    if (!busy) setPin((p) => p.slice(0, -1));
  }, [busy]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Modal akun / pencarian punya input sendiri.
      if (document.querySelector(".fixed.inset-0")) return;
      if (/^\d$/.test(e.key)) push(e.key);
      else if (e.key === "Backspace") pop();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [push, pop]);

  return (
    <div className="min-h-[68vh] flex items-center justify-center py-6">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6 sm:p-7 space-y-6 card-stack">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-muted)] mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <h1 className="font-editorial text-2xl text-[var(--ink)]">{title}</h1>
          <p className="text-xs text-[var(--ink-muted)]">
            Halaman pribadi. Masukkan PIN {pinLength} digit.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2" aria-hidden>
            {Array.from({ length: pinLength }, (_, i) => (
              <div
                key={i}
                className={`${
                  pinLength > 6 ? "w-8" : "w-10"
                } h-12 rounded-xl border-2 flex items-center justify-center ${
                  error
                    ? "border-[var(--accent)]"
                    : i < pin.length
                    ? "border-[var(--ink)]"
                    : "border-[var(--hairline)] bg-[var(--paper)]"
                }`}
              >
                {i < pin.length && (
                  <span className="w-3 h-3 rounded-full bg-[var(--ink)]" />
                )}
              </div>
            ))}
          </div>
          <p
            role="status"
            className={`text-center text-xs min-h-[18px] ${
              error ? "text-[var(--accent)]" : "text-[var(--ink-muted)]"
            }`}
          >
            {busy ? "Memeriksa PIN..." : error}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0"].map((d) =>
            d ? (
              <button
                key={d}
                type="button"
                disabled={busy}
                onClick={() => push(d)}
                className={`${KEY_CLASS} bg-[var(--paper)] text-lg`}
              >
                {d}
              </button>
            ) : (
              <span key="blank" />
            )
          )}
          <button
            type="button"
            disabled={busy}
            onClick={pop}
            aria-label="Hapus digit"
            className={`${KEY_CLASS} bg-[var(--surface-muted)]`}
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
