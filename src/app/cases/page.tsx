"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ListFilter,
  Scale,
  X,
} from "lucide-react";
import { CASE_DOMAINS, STUDY_CASES, StudyCase } from "@/data/cases";
import { useStudy } from "@/components/StudyContext";
import { getLevelBadgeClasses } from "@/lib/knowledge";

const LETTERS = ["A", "B", "C", "D"] as const;

// Deterministic per-case option order so the recommended option isn't always "A"
function getOrderedOptions(studyCase: StudyCase) {
  const opts = [...studyCase.options];
  const shift = (studyCase.id * 7 + 1) % opts.length;
  return [...opts.slice(shift), ...opts.slice(0, shift)];
}

function CasesContent() {
  const searchParams = useSearchParams();
  const caseParam = searchParams.get("case");
  const { progress, hydrated, isCaseSolved, markCaseSolved } = useStudy();

  const [selectedDomain, setSelectedDomain] = useState<string>("all");
  const [showList, setShowList] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(() => {
    if (!caseParam) return 0;
    const id = parseInt(caseParam, 10);
    const idx = STUDY_CASES.findIndex((c) => c.id === id);
    return idx >= 0 ? idx : 0;
  });
  const [pickedMap, setPickedMap] = useState<Record<number, string>>({});

  useEffect(() => {
    if (!caseParam) return;
    const id = parseInt(caseParam, 10);
    const idx = STUDY_CASES.findIndex((c) => c.id === id);
    if (idx >= 0) {
      queueMicrotask(() => {
        setSelectedDomain("all");
        setCurrentIdx(idx);
      });
    }
  }, [caseParam]);

  const filteredCases = useMemo(() => {
    if (selectedDomain === "all") return STUDY_CASES;
    return STUDY_CASES.filter((c) => c.domain === selectedDomain);
  }, [selectedDomain]);

  const safeIdx =
    filteredCases.length > 0
      ? Math.min(currentIdx, filteredCases.length - 1)
      : 0;
  const activeCase = filteredCases[safeIdx];
  const orderedOptions = useMemo(
    () => (activeCase ? getOrderedOptions(activeCase) : []),
    [activeCase]
  );

  const pickedId = activeCase ? pickedMap[activeCase.id] ?? null : null;
  const solvedCount = hydrated ? (progress.solvedCaseIds ?? []).length : 0;

  const handlePick = (optionOriginalId: string, isRecommended: boolean) => {
    if (!activeCase || pickedId !== null) return;
    setPickedMap((prev) => ({ ...prev, [activeCase.id]: optionOriginalId }));
    markCaseSolved(activeCase.id, isRecommended);
  };

  const handleNext = () => {
    if (filteredCases.length <= 1) return;
    setCurrentIdx((prev) => (prev + 1) % filteredCases.length);
  };

  const handlePrev = () => {
    if (filteredCases.length <= 1) return;
    setCurrentIdx((prev) =>
      prev - 1 < 0 ? filteredCases.length - 1 : prev - 1
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
            Edge Cases &amp; Trade-Offs • {hydrated ? `${solvedCount}/${STUDY_CASES.length} selesai` : `${STUDY_CASES.length} skenario`}
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl text-[var(--ink)]">
            Study Cases
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-2xl">
            Skenario nyata di dunia programming: kapan lebih baik pakai X dibanding Y, apa yang lazim di produksi, serta kelebihan &amp; kekurangannya.
          </p>
        </div>

        <button
          onClick={() => setShowList((v) => !v)}
          className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
            showList
              ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
              : "bg-[var(--surface)] text-[var(--ink)] border-[var(--hairline)] hover:border-[var(--ink-muted)]"
          }`}
        >
          <ListFilter className="w-3.5 h-3.5" />
          <span>{showList ? "Tutup Daftar" : "Daftar Case"}</span>
        </button>
      </div>

      {/* Domain Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          onClick={() => {
            setSelectedDomain("all");
            setCurrentIdx(0);
          }}
          className={`h-8 px-3 rounded-lg font-mono text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${
            selectedDomain === "all"
              ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
              : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
          }`}
        >
          Semua ({STUDY_CASES.length})
        </button>
        {CASE_DOMAINS.map((domain) => {
          const active = selectedDomain === domain;
          return (
            <button
              key={domain}
              onClick={() => {
                setSelectedDomain(active ? "all" : domain);
                setCurrentIdx(0);
              }}
              className={`h-8 px-3 rounded-lg font-mono text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${
                active
                  ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
              }`}
            >
              {domain}
            </button>
          );
        })}
      </div>

      {/* Optional Case Picker Drawer/List */}
      {showList && (
        <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] divide-y divide-[var(--hairline)] overflow-hidden">
          {filteredCases.map((c, idx) => {
            const solved = hydrated && isCaseSolved(c.id);
            const isCurrent = idx === safeIdx;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setCurrentIdx(idx);
                  setShowList(false);
                }}
                className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer ${
                  isCurrent ? "bg-[var(--surface-muted)]/70" : ""
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums shrink-0">
                    {String(c.id).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--ink)] truncate">
                      {c.title}
                    </p>
                    <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                      {c.domain} • {c.level}
                    </p>
                  </div>
                </div>
                {solved && (
                  <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#eef5f0] text-[#1f5e42] dark:bg-[#172820] dark:text-[#6cc49a] shrink-0">
                    Selesai
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Study Case Card */}
      {activeCase && (
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Progress */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)] shrink-0">
              Case {String(safeIdx + 1).padStart(2, "0")} /{" "}
              {String(filteredCases.length).padStart(2, "0")}
            </span>
            <div className="flex-1 h-[3px] rounded-full bg-[var(--surface-muted)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-300"
                style={{
                  width: `${((safeIdx + 1) / filteredCases.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <article className="card-stack rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] overflow-hidden">
            {/* Case Meta Header */}
            <div className="px-5 sm:px-7 py-3.5 border-b border-[var(--hairline)] bg-[var(--paper)]/70 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[var(--accent)]" />
                <span className="font-mono text-xs font-semibold text-[var(--ink)]">
                  CASE #{String(activeCase.id).padStart(2, "0")}
                </span>
                <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                  • {activeCase.domain}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${getLevelBadgeClasses(
                    activeCase.level
                  )}`}
                >
                  {activeCase.level}
                </span>
                {hydrated && isCaseSolved(activeCase.id) && (
                  <span className="font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border bg-[#eef5f0] text-[#1f5e42] border-[#cde2d4] dark:bg-[#172820] dark:text-[#6cc49a] dark:border-[#244234]">
                    Solved
                  </span>
                )}
              </div>
            </div>

            <div className="p-5 sm:p-7 space-y-5">
              {/* Scenario Box */}
              <div className="space-y-2.5">
                <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] leading-snug">
                  {activeCase.title}
                </h2>
                <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 text-sm sm:text-[15px] text-[var(--ink)]/90 leading-relaxed">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] block mb-1">
                    Skenario Produksi
                  </span>
                  {activeCase.scenario}
                </div>
                <p className="text-sm sm:text-[15px] font-semibold text-[var(--ink)] pt-1">
                  {activeCase.question}
                </p>
              </div>

              {/* Multiple-Choice Options */}
              <div className="space-y-2.5">
                {orderedOptions.map((opt, idx) => {
                  const isPicked = pickedId === opt.id;
                  const isRevealed = pickedId !== null;

                  let style =
                    "border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--ink)] text-[var(--ink)]";
                  if (isRevealed) {
                    if (opt.isRecommended) {
                      style =
                        "border-[#1f6e4a] bg-[#eef5f0] text-[#143d2a] dark:border-[#34a874] dark:bg-[#172820] dark:text-[#b7e4ce]";
                    } else if (isPicked && !opt.isRecommended) {
                      style =
                        "border-[#b91c1c] bg-[#fef2f2] text-[#7f1d1d] dark:border-[#ef4444] dark:bg-[#2c1515] dark:text-[#fecaca]";
                    } else {
                      style =
                        "border-[var(--hairline)] bg-[var(--paper)]/40 text-[var(--ink-muted)] opacity-75";
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      disabled={isRevealed}
                      onClick={() => handlePick(opt.id, opt.isRecommended)}
                      className={`w-full min-h-[54px] text-left p-3.5 sm:p-4 rounded-xl border transition-all flex items-start gap-3 ${style} ${
                        !isRevealed
                          ? "cursor-pointer active:scale-[0.99]"
                          : "cursor-default"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center font-mono text-[11px] font-bold shrink-0 mt-0.5 ${
                          isRevealed && opt.isRecommended
                            ? "bg-[#1f6e4a] text-white"
                            : isRevealed && isPicked && !opt.isRecommended
                              ? "bg-[#b91c1c] text-white"
                              : "bg-[var(--surface)] border border-[var(--hairline)] text-[var(--ink-muted)]"
                        }`}
                      >
                        {LETTERS[idx]}
                      </span>
                      <div className="flex-1 space-y-1.5">
                        <p className="text-sm sm:text-[15px] font-medium leading-snug">
                          {opt.label}
                        </p>
                        {isRevealed && (isPicked || opt.isRecommended) && (
                          <p className="text-xs leading-relaxed opacity-90">
                            {opt.feedback}
                          </p>
                        )}
                      </div>
                      {isRevealed && opt.isRecommended && (
                        <Check className="w-4 h-4 text-[#1f6e4a] dark:text-[#34a874] shrink-0 mt-1" />
                      )}
                      {isRevealed && isPicked && !opt.isRecommended && (
                        <X className="w-4 h-4 text-[#b91c1c] dark:text-[#ef4444] shrink-0 mt-1" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Revealed Trade-off Breakdown: Best Practice, Pros, Cons, Pro Tip */}
              {pickedId !== null && (
                <div className="space-y-4 pt-3 border-t border-[var(--hairline)]">
                  <div className="space-y-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#1f6e4a] dark:text-[#34a874] font-semibold">
                      Praktik Lazim &amp; Alasan Teknis
                    </span>
                    <p className="text-sm sm:text-[15px] text-[var(--ink)] leading-relaxed">
                      {activeCase.bestPractice}
                    </p>
                  </div>

                  {/* Pros & Cons Grid */}
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#cde2d4] dark:border-[#244234] bg-[#eef5f0]/60 dark:bg-[#172820]/60 p-4 space-y-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#1f5e42] dark:text-[#6cc49a] block">
                        Kelebihan (Pros)
                      </span>
                      <ul className="space-y-1.5">
                        {activeCase.pros.map((p, i) => (
                          <li
                            key={i}
                            className="text-xs sm:text-[13px] text-[var(--ink)] flex items-start gap-2 leading-relaxed"
                          >
                            <span className="text-[#1f6e4a] dark:text-[#34a874] font-bold shrink-0">
                              +
                            </span>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-[#f4c7c7] dark:border-[#4a2020] bg-[#fef2f2]/60 dark:bg-[#2c1515]/50 p-4 space-y-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#991b1b] dark:text-[#fca5a5] block">
                        Kekurangan / Trade-off (Cons)
                      </span>
                      <ul className="space-y-1.5">
                        {activeCase.cons.map((c, i) => (
                          <li
                            key={i}
                            className="text-xs sm:text-[13px] text-[var(--ink)] flex items-start gap-2 leading-relaxed"
                          >
                            <span className="text-[#b91c1c] dark:text-[#ef4444] font-bold shrink-0">
                              −
                            </span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Field Pro Tip */}
                  <div className="rounded-lg bg-[var(--surface-muted)] border-l-2 border-[var(--accent)] px-4 py-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] block mb-1 font-semibold">
                      Tips &amp; Tricks Lapangan
                    </span>
                    <p className="text-sm text-[var(--ink)] leading-relaxed">
                      {activeCase.proTip}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </article>

          {/* Bottom Prev / Next Controls */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={handlePrev}
              className="min-h-[48px] rounded-xl border border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs sm:text-sm font-medium text-[var(--ink)] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Case Sebelumnya</span>
            </button>
            <button
              onClick={handleNext}
              className="min-h-[48px] rounded-xl bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>Case Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CasesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          Memuat study cases...
        </div>
      }
    >
      <CasesContent />
    </Suspense>
  );
}
