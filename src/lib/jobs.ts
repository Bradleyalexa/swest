/** Tipe, CSV, dan logika filter Job Tracker. Dipakai di server dan browser. */

export const JOB_STATUSES = [
  "To Apply",
  "To Verify",
  "Applied",
  "OA / Tes",
  "Interview",
  "Offer",
  "Hold",
  "Rejected",
  "Skip",
  "Expired",
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

/** Status yang tidak perlu dikerjakan lagi. */
export const CLOSED_STATUSES: JobStatus[] = ["Rejected", "Skip", "Expired"];

const TEXT_COLUMNS = [
  ["company", "Perusahaan"],
  ["title", "Posisi"],
  ["category", "Kategori Role"],
  ["type", "Tipe Kerja"],
  ["scheme", "Skema Kerja"],
  ["region", "Wilayah"],
  ["location", "Lokasi Detail"],
  ["experience", "Min. Pengalaman (YOE)"],
  ["eligibility", "Eligibilitas ID / Visa"],
  ["posted", "Waktu Posting / Update"],
  ["deadline", "Deadline / Start"],
  ["expiryRisk", "Risiko Expired"],
  ["group", "Grup Kategori"],
  ["tier", "Tier (Auto)"],
  ["blocker", "Hard-Blocker (Auto)"],
  ["verifyNote", "Catatan Verifikasi"],
] as const;

const NUMBER_COLUMNS = [
  ["score", "Skor (Auto)"],
  ["stackScore", "Stack (30)"],
  ["experienceScore", "Exp (25)"],
  ["timelineScore", "Timeline (20)"],
  ["visaScore", "Visa (15)"],
  ["roleScore", "Role (10)"],
] as const;

type TextField = (typeof TEXT_COLUMNS)[number][0];
type NumberField = (typeof NUMBER_COLUMNS)[number][0];

export type Job = Record<TextField, string> &
  Record<NumberField, number> & {
    id: string;
    /** "YYYY-MM-DD HH:mm" (WIB) */
    addedAt: string;
    link: string;
    status: JobStatus;
    /** "YYYY-MM-DD" atau kosong */
    appliedAt: string;
    myNote: string;
  };

export interface JobUpdate {
  id: string;
  status?: JobStatus;
  appliedAt?: string;
  myNote?: string;
}

export const MAX_JOBS = 3000;
export const MAX_NOTE_LENGTH = 2000;
const MAX_TEXT_LENGTH = 1500;

// ---------------------------------------------------------------------------
// Normalisasi & validasi
// ---------------------------------------------------------------------------
const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7,
  agu: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12,
};
const pad = (n: number) => String(n).padStart(2, "0");

/** "2 Jan 2027 01:53" atau "2027-01-02 01:53" → "2027-01-02 01:53" */
export function normalizeDateTime(raw: string): string {
  const text = raw.trim();
  const iso = text.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (iso) return iso[2] ? `${iso[1]} ${pad(+iso[2])}:${iso[3]}` : iso[1];
  const named = text.match(
    /^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})(?:[ ,]+(\d{1,2}):(\d{2}))?/
  );
  const month = named && MONTHS[named[2].toLowerCase()];
  if (!named || !month) return "";
  const date = `${named[3]}-${pad(month)}-${pad(+named[1])}`;
  return named[4] ? `${date} ${pad(+named[4])}:${named[5]}` : date;
}

export function normalizeStatus(raw: string): JobStatus | null {
  const text = raw.trim().toLowerCase().replace(/\.+$/, "");
  return JOB_STATUSES.find((s) => s.toLowerCase() === text) ?? null;
}

export function safeLink(raw: string): string {
  try {
    const url = new URL(raw.trim());
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : "";
  } catch {
    return "";
  }
}

const str = (v: unknown, max = MAX_TEXT_LENGTH) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

/** Bentuk ulang data dari luar; field yang tidak dikenal dibuang. */
export function parseJob(input: unknown): Job | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const id = str(raw.id, 120);
  if (!id || !str(raw.company) || !str(raw.title)) return null;
  const job = {
    id,
    addedAt: normalizeDateTime(str(raw.addedAt)),
    link: safeLink(str(raw.link, 2000)),
    status: normalizeStatus(str(raw.status)) ?? "To Verify",
    appliedAt: normalizeDateTime(str(raw.appliedAt)).slice(0, 10),
    myNote: str(raw.myNote, MAX_NOTE_LENGTH),
  } as Job;
  for (const [field] of TEXT_COLUMNS) job[field] = str(raw[field]);
  for (const [field] of NUMBER_COLUMNS) {
    const n = Number(raw[field]);
    job[field] = Number.isFinite(n) ? n : 0;
  }
  return job;
}

export function parseUpdate(input: unknown): JobUpdate | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const id = str(raw.id, 120);
  if (!id) return null;
  const update: JobUpdate = { id };
  if (raw.status !== undefined) {
    const status = normalizeStatus(str(raw.status));
    if (!status) return null;
    update.status = status;
  }
  if (raw.appliedAt !== undefined) {
    const value = str(raw.appliedAt, 10);
    if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    update.appliedAt = value;
  }
  if (raw.myNote !== undefined) {
    if (typeof raw.myNote !== "string") return null;
    update.myNote = raw.myNote.slice(0, MAX_NOTE_LENGTH);
  }
  return update;
}

export function applyUpdates(jobs: Job[], updates: JobUpdate[]): Job[] {
  if (updates.length === 0) return jobs;
  const byId = new Map<string, JobUpdate>();
  for (const u of updates) byId.set(u.id, { ...byId.get(u.id), ...u });
  return jobs.map((job) => {
    const u = byId.get(job.id);
    return u ? { ...job, ...u } : job;
  });
}

/** Impor tidak pernah menimpa status, tanggal apply, dan catatan pribadi. */
export function mergeImport(current: Job[], incoming: Job[]) {
  const existing = new Map(current.map((j) => [j.id, j]));
  let added = 0;
  let updated = 0;
  for (const job of incoming) {
    const old = existing.get(job.id);
    if (old) {
      existing.set(job.id, {
        ...job,
        status: old.status,
        appliedAt: old.appliedAt,
        myNote: old.myNote,
      });
      updated += 1;
    } else {
      existing.set(job.id, job);
      added += 1;
    }
  }
  return { jobs: Array.from(existing.values()), added, updated };
}

// ---------------------------------------------------------------------------
// CSV (judul kolom sama dengan tab "Semua Lowongan" di Google Sheets)
// ---------------------------------------------------------------------------
const CSV_COLUMNS: (readonly [keyof Job, string])[] = [
  ["id", "Job_ID"],
  ["company", "Perusahaan"],
  ["title", "Posisi"],
  ["addedAt", "Ditambahkan"],
  ...TEXT_COLUMNS.slice(2, 13),
  NUMBER_COLUMNS[0],
  ...TEXT_COLUMNS.slice(13, 15),
  ...NUMBER_COLUMNS.slice(1),
  ["status", "Status Lamaran"],
  ["appliedAt", "Tanggal Apply"],
  ["verifyNote", "Catatan Verifikasi"],
  ["myNote", "Catatan Saya"],
  ["link", "Link Apply"],
];

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (src[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows.filter((r) => r.some((v) => v.trim()));
}

export function jobsFromCsv(text: string): { jobs: Job[]; skipped: number } {
  const [header = [], ...rows] = parseCsvRows(text);
  const titles = header.map((h) => h.trim());
  const missing = ["Job_ID", "Perusahaan", "Posisi", "Link Apply"].filter(
    (t) => !titles.includes(t)
  );
  if (missing.length) {
    throw new Error(`Kolom tidak ditemukan: ${missing.join(", ")}.`);
  }
  const index = CSV_COLUMNS.map(([, title]) => titles.indexOf(title));
  const jobs: Job[] = [];
  let skipped = 0;
  for (const row of rows) {
    const raw: Record<string, string> = {};
    CSV_COLUMNS.forEach(([field], i) => {
      const value = index[i] >= 0 ? row[index[i]] ?? "" : "";
      raw[field] = value.replace(/^'(?=[=+\-@])/, "");
    });
    const job = parseJob(raw);
    if (job) jobs.push(job);
    else skipped += 1;
  }
  return { jobs, skipped };
}

export function jobsToCsv(jobs: Job[]): string {
  const cell = (value: unknown) => {
    // Awali dengan ' supaya Excel/Sheets tidak menjalankannya sebagai rumus.
    const text = String(value ?? "").replace(/^(?=[=+\-@])/, "'");
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return [
    CSV_COLUMNS.map(([, title]) => cell(title)).join(","),
    ...jobs.map((j) => CSV_COLUMNS.map(([field]) => cell(j[field])).join(",")),
  ].join("\r\n");
}

// ---------------------------------------------------------------------------
// Filter
// ---------------------------------------------------------------------------
export type ExperienceFilter = "all" | "lt1" | "eq1" | "gt1" | "unknown";

export interface JobFilters {
  role: string;
  keyword: string;
  status: JobStatus | "open" | "all";
  experience: ExperienceFilter;
  region: string;
  scheme: string;
  category: string;
  minScore: number;
  sort: "newest" | "score" | "deadline";
}

export const DEFAULT_FILTERS: JobFilters = {
  role: "",
  keyword: "",
  status: "open",
  experience: "all",
  region: "",
  scheme: "",
  category: "",
  minScore: 0,
  sort: "newest",
};

const compact = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** "backend, full stack" → cocok kalau salah satu ada di posisi/kategori. */
export function matchesRole(job: Job, query: string): boolean {
  const terms = query.split(",").map(compact).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = [compact(job.title), compact(job.category)];
  return terms.some((t) => haystack.some((h) => h.includes(t)));
}

export function matchesExperience(job: Job, filter: ExperienceFilter) {
  if (filter === "all") return true;
  const text = job.experience.toLowerCase();
  const found = text.match(/\d+(?:\.\d+)?/);
  const years = found ? Number(found[0]) : null;
  if (filter === "lt1") {
    return (years !== null && years < 1) || /semua level|fresh/.test(text);
  }
  if (filter === "eq1") return years === 1;
  if (filter === "gt1") return years !== null && years > 1;
  return years === null;
}

export function matchesStatus(job: Job, filter: JobFilters["status"]) {
  if (filter === "all") return true;
  if (filter === "open") return !CLOSED_STATUSES.includes(job.status);
  return job.status === filter;
}

/** Tanggal tutup, hanya kalau teksnya memang deadline (bukan "Start ..."). */
export function deadlineDate(job: Job): string {
  const text = job.deadline;
  const pattern = /\d{1,2} [A-Za-z]{3}[a-z]* \d{4}/g;
  const dates = text.match(pattern);
  if (!dates) return "";
  const pure = text.replace(pattern, "").trim() === "";
  if (!pure && !/deadline|tenggat|tutup/i.test(text)) return "";
  const upTo = text.search(/\(|mulai/i);
  const usable = (upTo > 0 ? text.slice(0, upTo) : text).match(pattern);
  return normalizeDateTime((usable ?? dates).at(-1) ?? "");
}

export function daysUntil(date: string, today: string): number {
  return Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
}

export function todayInJakarta(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

/** Semua filter kecuali status, supaya jumlah per status bisa dihitung. */
export function filterExceptStatus(jobs: Job[], f: JobFilters): Job[] {
  const words = f.keyword.toLowerCase().split(/\s+/).filter(Boolean);
  return jobs.filter((job) => {
    if (job.score < f.minScore) return false;
    if (f.region && job.region !== f.region) return false;
    if (f.scheme && !job.scheme.split(" / ").includes(f.scheme)) return false;
    if (f.category && job.category !== f.category) return false;
    if (!matchesRole(job, f.role)) return false;
    if (!matchesExperience(job, f.experience)) return false;
    if (words.length === 0) return true;
    const text =
      `${job.company} ${job.title} ${job.category} ${job.location} ${job.verifyNote} ${job.myNote}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

export function sortJobs(jobs: Job[], sort: JobFilters["sort"]): Job[] {
  const newest = (a: Job, b: Job) =>
    b.addedAt.localeCompare(a.addedAt) || b.score - a.score;
  const today = todayInJakarta();
  const rank = (j: Job) => {
    const d = deadlineDate(j);
    return d && d >= today ? d : "9999";
  };
  return [...jobs].sort((a, b) => {
    if (sort === "score") return b.score - a.score || newest(a, b);
    if (sort === "deadline") {
      return rank(a).localeCompare(rank(b)) || b.score - a.score;
    }
    return newest(a, b);
  });
}
