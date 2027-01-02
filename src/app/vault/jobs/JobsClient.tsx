"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  Loader2,
  Search,
  SlidersHorizontal,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { PinGate } from "@/components/PinGate";
import {
  DEFAULT_FILTERS,
  JOB_STATUSES,
  Job,
  JobFilters,
  JobStatus,
  JobUpdate,
  filterExceptStatus,
  jobsFromCsv,
  jobsToCsv,
  matchesStatus,
  sortJobs,
  todayInJakarta,
} from "@/lib/jobs";
import { JobRow } from "./JobRow";
import { useJobs } from "./useJobs";

const PAGE_SIZE = 40;
const INPUT_CLASS =
  "h-10 w-full rounded-lg border border-[var(--hairline)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink-muted)]";
const BUTTON_CLASS =
  "h-9 px-3 rounded-lg border border-[var(--hairline)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink-muted)] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer";

const unique = (values: string[]) =>
  Array.from(new Set(values.filter(Boolean))).sort();

function Notice({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="max-w-md space-y-3 text-sm leading-relaxed text-[var(--ink-muted)]">
        <h1 className="font-editorial text-2xl text-[var(--ink)]">{title}</h1>
        {children}
      </div>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [value: string, label: string][];
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs text-[var(--ink-muted)]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${INPUT_CLASS} cursor-pointer`}
      >
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Pintu masuk: papan lowongan baru dirender setelah PIN diverifikasi. */
export function JobsClient() {
  const store = useJobs();
  const { phase, problems, message, reload } = store;

  if (phase === "loading") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-2 text-sm text-[var(--ink-muted)]">
        <Loader2 className="w-4 h-4 animate-spin" />
        Memuat...
      </div>
    );
  }
  if (phase === "locked") return <PinGate title="Job Tracker" />;
  if (phase === "setup") {
    return (
      <Notice title="Pengaturan keamanan belum lengkap">
        <p>
          Halaman ini sengaja dikunci sampai nilai berikut diisi di Vercel
          (Settings, Environment Variables), lalu situsnya di-deploy ulang:
        </p>
        <ul className="font-mono text-xs text-[var(--ink)] space-y-1">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Notice>
    );
  }
  if (phase === "error") {
    return (
      <Notice title="Lowongan gagal dimuat">
        <p>{message}</p>
        <button onClick={() => void reload()} className={BUTTON_CLASS}>
          Coba lagi
        </button>
      </Notice>
    );
  }
  return <JobsBoard store={store} />;
}

function JobsBoard({ store }: { store: ReturnType<typeof useJobs> }) {
  const { jobs, saveState, edit, importJobs, retrySave } = store;

  const [filters, setFilters] = useState<JobFilters>(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [importing, setImporting] = useState(false);
  const [toast, setToast] = useState<{ text: string; undo?: JobUpdate } | null>(
    null
  );
  const fileInput = useRef<HTMLInputElement>(null);
  const today = todayInJakarta();

  const setFilter = useCallback((patch: Partial<JobFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setVisible(PAGE_SIZE);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 7000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const candidates = useMemo(
    () => filterExceptStatus(jobs, filters),
    [jobs, filters]
  );
  const results = useMemo(
    () =>
      sortJobs(
        candidates.filter((j) => matchesStatus(j, filters.status)),
        filters.sort
      ),
    [candidates, filters.status, filters.sort]
  );
  const statusTabs = useMemo(() => {
    const count = (s: JobFilters["status"]) =>
      candidates.filter((j) => matchesStatus(j, s)).length;
    return [
      { value: "open" as const, label: "Aktif", count: count("open") },
      ...JOB_STATUSES.map((s) => ({ value: s, label: s, count: count(s) })),
      { value: "all" as const, label: "Semua", count: candidates.length },
    ].filter((t) => t.count > 0 || t.value === filters.status);
  }, [candidates, filters.status]);

  const options = useMemo(
    () => ({
      region: unique(jobs.map((j) => j.region)),
      category: unique(jobs.map((j) => j.category)),
    }),
    [jobs]
  );

  const changeStatus = useCallback(
    (job: Job, status: JobStatus) => {
      const appliedAt =
        status === "Applied" && !job.appliedAt
          ? todayInJakarta()
          : job.appliedAt;
      edit({ id: job.id, status, appliedAt });
      setToast({
        text: `${job.company}: ${status}`,
        undo: { id: job.id, status: job.status, appliedAt: job.appliedAt },
      });
    },
    [edit]
  );

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setImporting(true);
    try {
      const { jobs: incoming, skipped } = jobsFromCsv(await file.text());
      const { added, updated } = await importJobs(incoming);
      setToast({
        text:
          `${added} lowongan baru, ${updated} diperbarui` +
          (skipped ? `, ${skipped} baris dilewati` : ""),
      });
    } catch (err) {
      setToast({
        text: err instanceof Error ? err.message : "File tidak bisa dibaca.",
      });
    } finally {
      setImporting(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const handleExport = () => {
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", jobsToCsv(sortJobs(jobs, "newest"))], {
        type: "text/csv",
      })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `job-tracker-${today}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importButton = (
    <button
      type="button"
      disabled={importing}
      onClick={() => fileInput.current?.click()}
      className={BUTTON_CLASS}
    >
      {importing ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Upload className="w-3.5 h-3.5" />
      )}
      Impor CSV
    </button>
  );
  const activeSelects = [
    filters.experience !== "all",
    filters.region,
    filters.scheme,
    filters.category,
    filters.minScore > 0,
  ].filter(Boolean).length;
  const filtered =
    activeSelects > 0 || Boolean(filters.role || filters.keyword);

  return (
    <div className="space-y-5">
      <input
        ref={fileInput}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--ink)]">
            Job Tracker
          </h1>
          <p
            role="status"
            className="mt-1 h-5 text-xs text-[var(--ink-muted)] flex items-center gap-1.5"
          >
            {saveState === "saving" && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Menyimpan...
              </>
            )}
            {saveState === "saved" && jobs.length > 0 && (
              <>
                <Check className="w-3.5 h-3.5" /> Tersimpan
              </>
            )}
            {saveState === "failed" && (
              <span className="flex items-center gap-1.5 text-[var(--accent)]">
                <TriangleAlert className="w-3.5 h-3.5" /> Belum tersimpan.
                <button
                  onClick={() => void retrySave()}
                  className="underline font-medium cursor-pointer"
                >
                  Coba lagi
                </button>
              </span>
            )}
          </p>
        </div>
        {jobs.length > 0 && (
          <div className="flex gap-2">
            {importButton}
            <button
              type="button"
              onClick={handleExport}
              className={BUTTON_CLASS}
            >
              <Download className="w-3.5 h-3.5" />
              Ekspor CSV
            </button>
          </div>
        )}
      </header>

      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--hairline)] py-16 px-6 text-center space-y-3">
          <p className="text-[var(--ink)]">Belum ada lowongan.</p>
          <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
            Impor file CSV tracker kamu. Kolomnya sama dengan tab Semua Lowongan
            di Google Sheets.
          </p>
          {importButton}
        </div>
      ) : (
        <>
          <section aria-label="Filter" className="space-y-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-2 gap-2">
              <label className="relative">
                <span className="sr-only">Cari role</span>
                <Search className="absolute left-3 top-3 w-4 h-4 text-[var(--ink-muted)]" />
                <input
                  value={filters.role}
                  onChange={(e) => setFilter({ role: e.target.value })}
                  placeholder="Role: vibe coder, backend"
                  className={`${INPUT_CLASS} pl-9`}
                />
              </label>
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                aria-expanded={showFilters}
                className={`${BUTTON_CLASS} h-10 sm:hidden`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filter{activeSelects > 0 && ` (${activeSelects})`}
              </button>
              <label className="col-span-2 sm:col-span-1">
                <span className="sr-only">Cari kata kunci</span>
                <input
                  value={filters.keyword}
                  onChange={(e) => setFilter({ keyword: e.target.value })}
                  placeholder="Perusahaan, stack, atau isi catatan"
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <div
              className={`${
                showFilters ? "grid" : "hidden"
              } sm:grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2`}
            >
              <SelectField
                label="Pengalaman"
                value={filters.experience}
                onChange={(v) =>
                  setFilter({ experience: v as JobFilters["experience"] })
                }
                options={[
                  ["all", "Semua"],
                  ["lt1", "< 1 tahun"],
                  ["eq1", "1 tahun"],
                  ["gt1", "> 1 tahun"],
                  ["unknown", "Tidak tercantum"],
                ]}
              />
              <SelectField
                label="Wilayah"
                value={filters.region}
                onChange={(region) => setFilter({ region })}
                options={[["", "Semua"], ...options.region.map((v): [string, string] => [v, v])]}
              />
              <SelectField
                label="Skema kerja"
                value={filters.scheme}
                onChange={(scheme) => setFilter({ scheme })}
                options={[
                  ["", "Semua"],
                  ["Remote", "Remote"],
                  ["Hybrid", "Hybrid"],
                  ["On-site", "On-site"],
                  ["TBD", "Belum jelas"],
                ]}
              />
              <SelectField
                label="Kategori"
                value={filters.category}
                onChange={(category) => setFilter({ category })}
                options={[["", "Semua"], ...options.category.map((v): [string, string] => [v, v])]}
              />
              <SelectField
                label="Skor minimal"
                value={String(filters.minScore)}
                onChange={(v) => setFilter({ minScore: Number(v) })}
                options={[
                  ["0", "Semua"],
                  ["65", "65"],
                  ["75", "75"],
                  ["85", "85"],
                ]}
              />
              <SelectField
                label="Urutkan"
                value={filters.sort}
                onChange={(v) => setFilter({ sort: v as JobFilters["sort"] })}
                options={[
                  ["newest", "Terbaru"],
                  ["score", "Skor tertinggi"],
                  ["deadline", "Deadline"],
                ]}
              />
            </div>

            <div
              className="no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-1.5 overflow-x-auto sm:flex-wrap"
              role="group"
              aria-label="Status"
            >
              {statusTabs.map((t) => {
                const active = filters.status === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter({ status: t.value })}
                    className={`h-9 px-3 shrink-0 rounded-full border text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                        : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink-muted)]"
                    }`}
                  >
                    {t.label}{" "}
                    <span className="tabular-nums opacity-70">{t.count}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {results.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-sm text-[var(--ink-muted)]">
                Tidak ada lowongan yang cocok.
              </p>
              <button
                onClick={() => setFilter(DEFAULT_FILTERS)}
                className={BUTTON_CLASS}
              >
                Hapus semua filter
              </button>
            </div>
          ) : (
            <section>
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] pb-2 border-b border-[var(--hairline)]">
                <span>{results.length} lowongan</span>
                {filtered && (
                  <button
                    onClick={() =>
                      setFilter({
                        ...DEFAULT_FILTERS,
                        status: filters.status,
                        sort: filters.sort,
                      })
                    }
                    className="underline hover:text-[var(--ink)] cursor-pointer"
                  >
                    Hapus filter
                  </button>
                )}
              </div>
              <ul className="divide-y divide-[var(--hairline)]">
                {results.slice(0, visible).map((job) => (
                  <JobRow
                    key={job.id}
                    job={job}
                    today={today}
                    onStatus={changeStatus}
                    onEdit={edit}
                  />
                ))}
              </ul>
              {visible < results.length && (
                <div className="pt-4 text-center">
                  <button
                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                    className={BUTTON_CLASS}
                  >
                    Tampilkan {Math.min(PAGE_SIZE, results.length - visible)}{" "}
                    lagi
                  </button>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {toast && (
        <div
          role="status"
          className="fixed z-[60] left-4 right-4 sm:left-auto sm:right-6 bottom-20 md:bottom-6 sm:max-w-sm rounded-xl bg-[var(--ink)] text-[var(--paper)] px-4 py-3 text-sm flex items-center justify-between gap-4 card-stack"
        >
          <span className="min-w-0 break-words">{toast.text}</span>
          {toast.undo && (
            <button
              onClick={() => {
                if (toast.undo) edit(toast.undo);
                setToast(null);
              }}
              className="shrink-0 font-semibold underline cursor-pointer"
            >
              Urungkan
            </button>
          )}
        </div>
      )}
    </div>
  );
}
