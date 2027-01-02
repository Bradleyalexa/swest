"use client";

import { memo, useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import {
  JOB_STATUSES,
  Job,
  JobStatus,
  JobUpdate,
  daysUntil,
  deadlineDate,
} from "@/lib/jobs";

const STATUS_DOT: Record<JobStatus, string> = {
  "To Apply": "bg-[#2563eb]",
  "To Verify": "bg-[#b7791f]",
  Applied: "bg-[#1f6e4a]",
  "OA / Tes": "bg-[#7c3aed]",
  Interview: "bg-[#7c3aed]",
  Offer: "bg-[#1f6e4a]",
  Hold: "bg-[#8a867b]",
  Rejected: "bg-[#8a867b]",
  Skip: "bg-[#8a867b]",
  Expired: "bg-[#8a867b]",
};

function deadlineLabel(job: Job, today: string) {
  const date = deadlineDate(job);
  if (!date) return null;
  const days = daysUntil(date, today);
  if (days < 0) return { text: "Deadline lewat", urgent: false };
  if (days === 0) return { text: "Tutup hari ini", urgent: true };
  return { text: `Tutup ${days} hari lagi`, urgent: days <= 7 };
}

const FIELD_CLASS =
  "w-full rounded-lg border border-[var(--hairline)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink-muted)]";

export const JobRow = memo(function JobRow({
  job,
  today,
  onStatus,
  onEdit,
}: {
  job: Job;
  today: string;
  onStatus: (job: Job, status: JobStatus) => void;
  onEdit: (update: JobUpdate) => void;
}) {
  const [open, setOpen] = useState(false);
  const deadline = deadlineLabel(job, today);
  const meta = [
    job.region === "Indonesia" ? job.location || job.region : job.region,
    job.scheme !== "TBD" && job.scheme,
    job.experience,
  ].filter(Boolean);
  const details = [
    ["Lokasi", job.location],
    ["Tipe kerja", job.type],
    ["Kategori", job.category],
    ["Visa", job.eligibility],
    ["Posting", job.posted],
    ["Deadline", job.deadline],
    ["Risiko expired", job.expiryRisk],
    ["Ditambahkan", job.addedAt],
  ].filter(([, value]) => value);

  return (
    <li className="py-4">
      <div className="grid grid-cols-[2.25rem_minmax(0,1fr)] sm:grid-cols-[2.25rem_minmax(0,1fr)_10.5rem] gap-x-3 gap-y-3">
        <span
          title={`Skor ${job.score} · ${job.tier}`}
          className={`font-mono text-lg leading-6 tabular-nums ${
            job.blocker === "BLOCKER"
              ? "text-[var(--ink-muted)] line-through"
              : job.score >= 75
              ? "text-[var(--ink)] font-semibold"
              : "text-[var(--ink-muted)]"
          }`}
        >
          {job.score}
        </span>

        <div className="min-w-0">
          {job.link ? (
            <a
              href={job.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group text-[15px] leading-6 font-medium text-[var(--ink)] hover:text-[var(--accent)] break-words"
            >
              {job.title}
              <ExternalLink className="inline w-3.5 h-3.5 ml-1.5 -mt-0.5 text-[var(--ink-muted)] group-hover:text-[var(--accent)]" />
            </a>
          ) : (
            <span className="text-[15px] leading-6 font-medium">{job.title}</span>
          )}
          <p className="text-sm text-[var(--ink)]">{job.company}</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)] break-words">
            {meta.join(" · ")}
            {deadline && (
              <>
                {" · "}
                <span
                  className={
                    deadline.urgent ? "font-semibold text-[var(--accent)]" : ""
                  }
                >
                  {deadline.text}
                </span>
              </>
            )}
          </p>
          {job.myNote && !open && (
            <p className="mt-1 text-xs text-[var(--ink)] line-clamp-2">
              Catatan: {job.myNote}
            </p>
          )}
        </div>

        <div className="col-start-2 sm:col-start-3 sm:row-start-1 flex sm:flex-col gap-2">
          <label className="relative flex-1 sm:flex-none">
            <span className="sr-only">
              Status {job.title} di {job.company}
            </span>
            <span
              className={`absolute left-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${
                STATUS_DOT[job.status]
              }`}
            />
            <select
              value={job.status}
              onChange={(e) => onStatus(job, e.target.value as JobStatus)}
              className="h-10 sm:h-9 w-full appearance-none rounded-lg border border-[var(--hairline)] bg-[var(--surface)] pl-7 pr-8 text-sm text-[var(--ink)] hover:border-[var(--ink-muted)] cursor-pointer"
            >
              {JOB_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--ink-muted)]" />
          </label>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="h-10 sm:h-7 px-3 rounded-lg text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            {open ? "Tutup" : "Detail"}
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-4 sm:ml-12 rounded-xl bg-[var(--surface-muted)] p-4 space-y-4">
          {job.verifyNote && (
            <p className="text-sm leading-relaxed text-[var(--ink)]">
              {job.verifyNote}
            </p>
          )}
          <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
            {details.map(([label, value]) => (
              <div key={label} className="flex gap-2">
                <dt className="w-24 shrink-0 text-[var(--ink-muted)]">{label}</dt>
                <dd className="min-w-0 break-words text-[var(--ink)]">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="grid sm:grid-cols-[11rem_minmax(0,1fr)] gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--ink-muted)]">
                Tanggal apply
              </span>
              <input
                type="date"
                value={job.appliedAt}
                onChange={(e) =>
                  onEdit({ id: job.id, appliedAt: e.target.value })
                }
                className={`${FIELD_CLASS} h-10`}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs text-[var(--ink-muted)]">
                Catatan saya
              </span>
              <textarea
                rows={3}
                maxLength={2000}
                value={job.myNote}
                onChange={(e) => onEdit({ id: job.id, myNote: e.target.value })}
                placeholder="Misalnya: sudah kirim CV, tunggu balasan recruiter"
                className={`${FIELD_CLASS} py-2 leading-relaxed resize-y`}
              />
            </label>
          </div>
        </div>
      )}
    </li>
  );
});
