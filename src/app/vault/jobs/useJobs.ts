"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useStudy } from "@/components/StudyContext";
import { Job, JobUpdate, applyUpdates } from "@/lib/jobs";

const SAVE_DELAY_MS = 700;
const REFRESH_COOLDOWN_MS = 30_000;

type Phase = "loading" | "locked" | "setup" | "error" | "ready";
export type SaveState = "saved" | "saving" | "failed";

interface ApiBody {
  jobs?: Job[];
  savedAt?: number;
  error?: string;
  setup?: string[];
  added?: number;
  updated?: number;
}

async function callApi(init?: RequestInit) {
  const res = await fetch("/api/jobs", { cache: "no-store", ...init });
  const body = (await res.json().catch(() => ({}))) as ApiBody;
  return { status: res.status, ok: res.ok, body };
}

const jsonInit = (method: string, payload: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});

/**
 * Data lowongan hanya ada di memori halaman ini, tidak pernah di localStorage.
 * Edit langsung tampil, lalu dikirim berkelompok; yang gagal tetap mengantre.
 */
export function useJobs() {
  const { cloudSync, hydrated } = useStudy();
  const { authenticated } = cloudSync;
  const [phase, setPhase] = useState<Phase>("loading");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [problems, setProblems] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("saved");

  const pending = useRef(new Map<string, JobUpdate>());
  const inFlight = useRef<JobUpdate[]>([]);
  const timer = useRef<number | null>(null);
  const lastLoad = useRef(0);

  const queue = useCallback((updates: JobUpdate[], keepNewer: boolean) => {
    for (const u of updates) {
      const old = pending.current.get(u.id);
      pending.current.set(u.id, keepNewer ? { ...u, ...old } : { ...old, ...u });
    }
  }, []);

  const handleDenied = useCallback((status: number, body: ApiBody) => {
    if (status === 401) {
      setJobs([]);
      setPhase("locked");
      return true;
    }
    if (body.setup) {
      setJobs([]);
      setProblems(body.setup);
      setPhase("setup");
      return true;
    }
    return false;
  }, []);

  const load = useCallback(async () => {
    lastLoad.current = Date.now();
    try {
      const { status, ok, body } = await callApi();
      if (handleDenied(status, body)) return;
      if (!ok || !body.jobs) throw new Error(body.error);
      // Edit yang belum sampai ke server tetap tampil di atas data baru.
      setJobs(
        applyUpdates(body.jobs, [
          ...inFlight.current,
          ...pending.current.values(),
        ])
      );
      setPhase("ready");
    } catch (err) {
      setMessage(
        (err instanceof Error && err.message) || "Gagal memuat lowongan."
      );
      setPhase((p) => (p === "ready" ? p : "error"));
    }
  }, [handleDenied]);

  const flush = useCallback(
    async (keepalive = false) => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
      if (inFlight.current.length || pending.current.size === 0) return;
      const batch = [...pending.current.values()].slice(0, 200);
      batch.forEach((u) => pending.current.delete(u.id));
      inFlight.current = batch;
      setSaveState("saving");
      try {
        const { status, ok, body } = await callApi({
          ...jsonInit("PATCH", { updates: batch }),
          keepalive,
        });
        inFlight.current = [];
        if (!ok) {
          queue(batch, true);
          setSaveState("failed");
          handleDenied(status, body);
          return;
        }
        setSaveState(pending.current.size ? "saving" : "saved");
      } catch {
        inFlight.current = [];
        queue(batch, true);
        setSaveState("failed");
      }
    },
    [queue, handleDenied]
  );

  const edit = useCallback(
    (update: JobUpdate) => {
      setJobs((prev) => applyUpdates(prev, [update]));
      queue([update], false);
      setSaveState("saving");
      if (timer.current !== null) window.clearTimeout(timer.current);
      const tick = () => {
        // Tunggu kiriman sebelumnya selesai supaya urutannya tetap benar.
        if (inFlight.current.length) {
          timer.current = window.setTimeout(tick, SAVE_DELAY_MS);
        } else void flush();
      };
      timer.current = window.setTimeout(tick, SAVE_DELAY_MS);
    },
    [flush, queue]
  );

  const importJobs = useCallback(
    async (incoming: Job[]) => {
      const { status, ok, body } = await callApi(
        jsonInit("POST", { jobs: incoming })
      );
      if (handleDenied(status, body)) throw new Error("Masukkan PIN dulu.");
      if (!ok || !body.jobs) throw new Error(body.error || "Gagal mengimpor.");
      setJobs(applyUpdates(body.jobs, [...pending.current.values()]));
      return { added: body.added ?? 0, updated: body.updated ?? 0 };
    },
    [handleDenied]
  );

  // Muat ulang saat login, kosongkan saat logout.
  const wasAuthenticated = useRef(false);
  useEffect(() => {
    if (!hydrated) return;
    const loggedOut = wasAuthenticated.current && !authenticated;
    wasAuthenticated.current = authenticated;
    queueMicrotask(() => {
      if (loggedOut) {
        setJobs([]);
        setPhase("locked");
      } else void load();
    });
  }, [hydrated, authenticated, load]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") void flush(true);
      else if (Date.now() - lastLoad.current > REFRESH_COOLDOWN_MS) void load();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      void flush(true);
    };
  }, [flush, load]);

  return {
    phase,
    jobs,
    problems,
    message,
    saveState,
    edit,
    importJobs,
    reload: load,
    retrySave: flush,
  };
}
