"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  Lightbulb,
  MessageSquareQuote,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { DSA_PATTERNS, DSA_PROBLEMS, DsaPattern } from "@/data/dsa";
import {
  CLOUD_PULLED_EVENT,
  notifyLocalProgressChanged,
} from "@/lib/cloudProfile";

const DSA_STORAGE_KEY = "swest_dsa_progress_v1";

type DsaTab = "dojo" | "drill" | "playbook";

function DsaDojoContent() {
  const searchParams = useSearchParams();
  const problemParam = searchParams.get("problem");
  const [activeTab, setActiveTab] = useState<DsaTab>("dojo");
  const [solvedIds, setSolvedIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Problem Dojo state
  const [selectedPattern, setSelectedPattern] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<number>(() => {
    if (!problemParam) return DSA_PROBLEMS[0].id;
    const id = parseInt(problemParam, 10);
    return DSA_PROBLEMS.some((p) => p.id === id) ? id : DSA_PROBLEMS[0].id;
  });

  useEffect(() => {
    if (!problemParam) return;
    const id = parseInt(problemParam, 10);
    if (DSA_PROBLEMS.some((p) => p.id === id)) {
      queueMicrotask(() => {
        setActiveTab("dojo");
        setSelectedPattern("all");
        setSelectedId(id);
      });
    }
  }, [problemParam]);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [codeTab, setCodeTab] = useState<"optimal" | "brute">("optimal");
  const [confirmReset, setConfirmReset] = useState(false);

  // Pattern Drill state
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillPicked, setDrillPicked] = useState<DsaPattern | null>(null);
  const [drillScore, setDrillScore] = useState(0);
  const [drillTotal, setDrillTotal] = useState(0);

  // Separate localStorage persistence + sync with Personal Cloud Profile
  useEffect(() => {
    const readLocal = () => {
      try {
        const raw = localStorage.getItem(DSA_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { solvedIds?: number[] };
          if (Array.isArray(parsed.solvedIds)) {
            setSolvedIds(parsed.solvedIds);
          }
        }
      } catch {
        // ignore
      } finally {
        setHydrated(true);
      }
    };
    queueMicrotask(readLocal);
    window.addEventListener(CLOUD_PULLED_EVENT, readLocal);
    return () => window.removeEventListener(CLOUD_PULLED_EVENT, readLocal);
  }, []);

  const persistSolved = (next: number[]) => {
    setSolvedIds(next);
    try {
      localStorage.setItem(DSA_STORAGE_KEY, JSON.stringify({ solvedIds: next }));
    } catch {
      // ignore
    }
    notifyLocalProgressChanged();
  };

  const toggleSolved = (id: number) => {
    const exists = solvedIds.includes(id);
    persistSolved(exists ? solvedIds.filter((x) => x !== id) : [...solvedIds, id]);
  };

  const resetDsaProgress = () => {
    persistSolved([]);
    setConfirmReset(false);
  };

  const filteredProblems = useMemo(() => {
    if (selectedPattern === "all") return DSA_PROBLEMS;
    return DSA_PROBLEMS.filter((p) => p.pattern === selectedPattern);
  }, [selectedPattern]);

  const activeProblem =
    filteredProblems.find((p) => p.id === selectedId) ?? filteredProblems[0];

  const selectProblem = (id: number) => {
    setSelectedId(id);
    setShowHint(false);
    setShowSolution(false);
    setCodeTab("optimal");
  };

  const goRelative = (delta: number) => {
    if (!activeProblem || filteredProblems.length <= 1) return;
    const idx = filteredProblems.findIndex((p) => p.id === activeProblem.id);
    const nextIdx =
      (idx + delta + filteredProblems.length) % filteredProblems.length;
    selectProblem(filteredProblems[nextIdx].id);
  };

  // Pattern Drill active problem
  const drillProblem = DSA_PROBLEMS[drillIdx % DSA_PROBLEMS.length];
  const handleDrillPick = (pattern: DsaPattern) => {
    if (drillPicked !== null) return;
    setDrillPicked(pattern);
    setDrillTotal((t) => t + 1);
    if (pattern === drillProblem.pattern) {
      setDrillScore((s) => s + 1);
    }
  };

  const nextDrill = () => {
    setDrillPicked(null);
    setDrillIdx((i) => (i + 1) % DSA_PROBLEMS.length);
  };

  return (
    <div className="space-y-6">
      {/* Standalone Portal Masthead */}
      <section className="pb-5 border-b border-[var(--hairline)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
            <Code2 className="w-3.5 h-3.5" />
            <span>Standalone Portal • Terpisah dari SWE Tracks</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--ink)]">
            DSA &amp; Algo Dojo
          </h1>
          <p className="text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            Ruang latihan terpisah khusus algoritma, struktur data, dan live coding Python — disusun dari catatan &amp; playbook `belajarDSA` milikmu.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] px-3.5 py-2 font-mono text-xs tabular-nums">
            <span className="text-[var(--ink-muted)] mr-1.5">Solved</span>
            <span className="font-semibold text-[#1f6e4a] dark:text-[#34a874]">
              {hydrated ? solvedIds.length : "—"}/{DSA_PROBLEMS.length}
            </span>
          </div>

          {hydrated && solvedIds.length > 0 && (
            confirmReset ? (
              <div className="flex items-center gap-1.5 font-mono text-xs bg-[var(--surface)] border border-[#f4c7c7] dark:border-[#4a2020] px-2.5 py-1.5 rounded-lg">
                <button
                  onClick={resetDsaProgress}
                  className="px-2 py-0.5 rounded bg-[#b91c1c] text-white font-semibold cursor-pointer"
                >
                  Reset DSA?
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="text-[var(--ink-muted)] cursor-pointer"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmReset(true)}
                title="Reset progress DSA saja"
                className="h-9 px-2.5 rounded-lg border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[#b91c1c] inline-flex items-center gap-1 font-mono text-[11px] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )
          )}
        </div>
      </section>

      {/* 3 Standalone DSA Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: "dojo", label: `Problem Dojo (${DSA_PROBLEMS.length})`, icon: Code2 },
            { id: "drill", label: "Tebak Pola (Pattern Drill)", icon: Target },
            { id: "playbook", label: "Python Live Coding Playbook", icon: BookOpen },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-[13px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 active:scale-[0.98] ${
                active
                  ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PROBLEM DOJO */}
      {activeTab === "dojo" && (
        <div className="space-y-4">
          {/* Pattern Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              onClick={() => setSelectedPattern("all")}
              className={`h-8 px-3 rounded-lg font-mono text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${
                selectedPattern === "all"
                  ? "bg-[var(--surface-muted)] text-[var(--ink)] border-[var(--ink)]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
              }`}
            >
              Semua Pola ({DSA_PROBLEMS.length})
            </button>
            {DSA_PATTERNS.map((pat) => {
              const active = selectedPattern === pat;
              return (
                <button
                  key={pat}
                  onClick={() => setSelectedPattern(active ? "all" : pat)}
                  className={`h-8 px-3 rounded-lg font-mono text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${
                    active
                      ? "bg-[var(--surface-muted)] text-[var(--ink)] border-[var(--ink)]"
                      : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
                  }`}
                >
                  {pat}
                </button>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-12 gap-5 items-start">
            {/* Left Sidebar Problem List (compact horizontal picker on mobile, vertical list on desktop) */}
            <aside className="lg:col-span-4 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] divide-y divide-[var(--hairline)] max-h-[260px] lg:max-h-[680px] overflow-y-auto">
              {filteredProblems.map((p) => {
                const isSelected = activeProblem?.id === p.id;
                const solved = hydrated && solvedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => selectProblem(p.id)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[var(--surface-muted)]"
                        : "hover:bg-[var(--surface-muted)]/50"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-[var(--ink-muted)] tabular-nums">
                          {String(p.id).padStart(2, "0")}
                        </span>
                        <span className="text-xs sm:text-[13px] font-semibold text-[var(--ink)] truncate">
                          {p.title}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] text-[var(--ink-muted)] mt-0.5 truncate">
                        {p.pattern} • {p.difficulty}
                      </p>
                    </div>
                    {solved && (
                      <span className="w-5 h-5 rounded-full bg-[#eef5f0] dark:bg-[#172820] text-[#1f6e4a] dark:text-[#34a874] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </aside>

            {/* Right Active Problem Detail */}
            {activeProblem && (
              <div className="lg:col-span-8 space-y-4">
                <article className="card-stack rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] overflow-hidden">
                  {/* Header */}
                  <div className="px-5 sm:px-6 py-3.5 border-b border-[var(--hairline)] bg-[var(--paper)]/70 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                        #{String(activeProblem.id).padStart(2, "0")}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)]">
                        {activeProblem.pattern}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent)]/12 text-[var(--accent)] font-semibold">
                        {activeProblem.difficulty}
                      </span>
                    </div>

                    <button
                      onClick={() => toggleSolved(activeProblem.id)}
                      className={`h-8 px-3 rounded-lg border font-mono text-[10px] uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        hydrated && solvedIds.includes(activeProblem.id)
                          ? "bg-[#eef5f0] text-[#1f5e42] border-[#cde2d4] dark:bg-[#172820] dark:text-[#6cc49a] dark:border-[#244234]"
                          : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {hydrated && solvedIds.includes(activeProblem.id)
                        ? "Solved"
                        : "Tandai Solved"}
                    </button>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="space-y-2.5">
                      <h2 className="font-editorial text-2xl text-[var(--ink)]">
                        {activeProblem.title}
                      </h2>
                      <p className="text-sm sm:text-[15px] text-[var(--ink)]/90 leading-relaxed">
                        {activeProblem.prompt}
                      </p>
                      <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] overflow-x-auto">
                        {activeProblem.example}
                      </div>
                    </div>

                    {/* Progressive Hint Toggle */}
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setShowHint((v) => !v)}
                        className="min-h-[40px] px-3.5 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5 text-[var(--accent)]" />
                        {showHint ? "Sembunyikan Hint" : "Lihat Hint"}
                      </button>
                      <button
                        onClick={() => setShowSolution((v) => !v)}
                        className="min-h-[40px] px-3.5 rounded-lg bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 text-xs font-mono uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {showSolution
                          ? "Tutup Solusi"
                          : "Buka Solusi Brute vs Optimal"}
                      </button>
                    </div>

                    {showHint && (
                      <div className="rounded-lg bg-[var(--surface-muted)] border-l-2 border-[var(--accent)] px-4 py-3 text-sm text-[var(--ink)]">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] block mb-1 font-semibold">
                          Hint Pola
                        </span>
                        {activeProblem.hint}
                      </div>
                    )}

                    {/* Brute Force vs Optimal Solution Viewer */}
                    {showSolution && (
                      <div className="space-y-4 pt-3 border-t border-[var(--hairline)]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex rounded-lg bg-[var(--surface-muted)] p-0.5 border border-[var(--hairline)]">
                            <button
                              onClick={() => setCodeTab("optimal")}
                              className={`px-3 py-1.5 rounded-md font-mono text-[11px] font-semibold cursor-pointer ${
                                codeTab === "optimal"
                                  ? "bg-[var(--surface)] text-[#1f6e4a] dark:text-[#34a874] shadow-2xs"
                                  : "text-[var(--ink-muted)]"
                              }`}
                            >
                              Optimal ({activeProblem.optimalTime})
                            </button>
                            <button
                              onClick={() => setCodeTab("brute")}
                              className={`px-3 py-1.5 rounded-md font-mono text-[11px] font-semibold cursor-pointer ${
                                codeTab === "brute"
                                  ? "bg-[var(--surface)] text-[var(--ink)] shadow-2xs"
                                  : "text-[var(--ink-muted)]"
                              }`}
                            >
                              Brute Force ({activeProblem.bruteTime})
                            </button>
                          </div>

                          <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                            Space:{" "}
                            <strong className="text-[var(--ink)]">
                              {codeTab === "optimal"
                                ? activeProblem.optimalSpace
                                : activeProblem.bruteSpace}
                            </strong>
                          </span>
                        </div>

                        <div className="rounded-xl bg-[#161614] text-[#f2f0eb] p-4 overflow-x-auto border border-[#2b2926]">
                          <pre className="text-xs sm:text-[13px] font-mono leading-relaxed">
                            <code>
                              {codeTab === "optimal"
                                ? activeProblem.optimalCode
                                : activeProblem.bruteCode}
                            </code>
                          </pre>
                        </div>

                        <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                          {codeTab === "optimal"
                            ? activeProblem.optimalNote
                            : activeProblem.bruteNote}
                        </p>

                        {activeProblem.trace && (
                          <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3 font-mono text-xs text-[var(--ink)]">
                            <span className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)] block mb-1">
                              Dry-Run Trace
                            </span>
                            {activeProblem.trace}
                          </div>
                        )}

                        <div className="rounded-lg bg-[#eef5f0]/70 dark:bg-[#172820]/60 border border-[#cde2d4] dark:border-[#244234] p-4 space-y-1">
                          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider font-bold text-[#1f5e42] dark:text-[#6cc49a]">
                            <MessageSquareQuote className="w-3.5 h-3.5" />
                            <span>Bilang ke Interviewer</span>
                          </div>
                          <p className="text-sm text-[var(--ink)] leading-relaxed italic">
                            &ldquo;{activeProblem.interviewerPitch}&rdquo;
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </article>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => goRelative(-1)}
                    className="min-h-[46px] rounded-xl border border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs sm:text-sm font-medium text-[var(--ink)] inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Soal Sebelumnya
                  </button>
                  <button
                    onClick={() => goRelative(1)}
                    className="min-h-[46px] rounded-xl bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    Soal Berikutnya
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PATTERN RECOGNIZER DRILL */}
      {activeTab === "drill" && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex items-center justify-between font-mono text-xs text-[var(--ink-muted)]">
            <span>
              Soal {String((drillIdx % DSA_PROBLEMS.length) + 1).padStart(2, "0")} /{" "}
              {DSA_PROBLEMS.length}
            </span>
            <span className="tabular-nums text-[var(--ink)] font-semibold">
              Skor: {drillScore}/{drillTotal}
            </span>
          </div>

          <div className="card-stack rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-7 space-y-5">
            <div className="space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
                Tebak Pola Optimal
              </span>
              <h2 className="font-editorial text-2xl text-[var(--ink)]">
                {drillProblem.title}
              </h2>
              <p className="text-sm sm:text-[15px] text-[var(--ink)]/90 leading-relaxed">
                {drillProblem.prompt}
              </p>
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] px-3.5 py-2 font-mono text-xs text-[var(--ink-muted)] overflow-x-auto">
                {drillProblem.example}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {DSA_PATTERNS.map((pat) => {
                const isRight = pat === drillProblem.pattern;
                const isPicked = drillPicked === pat;
                const revealed = drillPicked !== null;

                let cls =
                  "border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--ink)] text-[var(--ink)]";
                if (revealed) {
                  if (isRight) {
                    cls =
                      "border-[#1f6e4a] bg-[#eef5f0] text-[#143d2a] dark:border-[#34a874] dark:bg-[#172820] dark:text-[#b7e4ce]";
                  } else if (isPicked) {
                    cls =
                      "border-[#b91c1c] bg-[#fef2f2] text-[#7f1d1d] dark:border-[#ef4444] dark:bg-[#2c1515] dark:text-[#fecaca]";
                  } else {
                    cls =
                      "border-[var(--hairline)] bg-[var(--paper)]/40 text-[var(--ink-muted)] opacity-55";
                  }
                }

                return (
                  <button
                    key={pat}
                    disabled={revealed}
                    onClick={() => handleDrillPick(pat)}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-all ${cls} ${
                      !revealed ? "cursor-pointer active:scale-[0.98]" : "cursor-default"
                    }`}
                  >
                    <span>{pat}</span>
                    {revealed && isRight && <Check className="w-4 h-4 shrink-0" />}
                    {revealed && isPicked && !isRight && (
                      <X className="w-4 h-4 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {drillPicked !== null && (
              <div className="space-y-4 pt-3 border-t border-[var(--hairline)]">
                <div className="rounded-lg bg-[var(--surface-muted)] border-l-2 border-[var(--accent)] px-4 py-3 space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[var(--accent)]">
                    Target: {drillProblem.optimalTime} Waktu • {drillProblem.optimalSpace} Ruang
                  </span>
                  <p className="text-sm text-[var(--ink)] leading-relaxed">
                    {drillProblem.interviewerPitch}
                  </p>
                </div>

                <button
                  onClick={nextDrill}
                  className="w-full min-h-[48px] rounded-xl bg-[var(--ink)] text-[var(--paper)] font-mono text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  Soal Berikutnya
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PYTHON LIVE CODING PLAYBOOK */}
      {activeTab === "playbook" && (
        <div className="space-y-5">
          {/* 1. Aturan 2 Detik Loop */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
              01 • Aturan 2 Detik: Indeks vs Nilai
            </span>
            <h2 className="font-editorial text-xl text-[var(--ink)]">
              3 Gaya Loop Wajib di Python
            </h2>
            <div className="grid sm:grid-cols-3 gap-3 text-xs sm:text-[13px]">
              <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-1.5">
                <code className="font-mono font-semibold text-[var(--accent)]">
                  for x in nums:
                </code>
                <p className="text-[var(--ink-muted)]">
                  Cukup baca nilai langsung (cek duplikat pakai `set`, hitung frekuensi di `dict`).
                </p>
              </div>
              <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-1.5">
                <code className="font-mono font-semibold text-[var(--accent)]">
                  for i in range(n):
                </code>
                <p className="text-[var(--ink-muted)]">
                  Butuh posisi: mulai dari `i + 1`, bandingkan tetangga `nums[i - 1]`, atau swap in-place.
                </p>
              </div>
              <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-1.5">
                <code className="font-mono font-semibold text-[var(--accent)]">
                  for i, x in enumerate(nums):
                </code>
                <p className="text-[var(--ink-muted)]">
                  Butuh nilainya untuk dihitung DAN butuh indeksnya untuk disimpan/return (mis. Two Sum).
                </p>
              </div>
            </div>
          </section>

          {/* 2. 4 Gaya Two Pointers */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
              02 • Pola Inti
            </span>
            <h2 className="font-editorial text-xl text-[var(--ink)]">
              4 Gaya Two Pointers &amp; Kapan Pakainya
            </h2>
            <div className="grid sm:grid-cols-2 gap-3 text-xs sm:text-[13px]">
              {[
                {
                  title: "Gaya 1: Saling Mendekat (left=0, right=n-1)",
                  desc: "Palindrome, Reverse, list terurut cari pair (Two Sum II, Squares), Container With Most Water (selalu geser tiang terpendek).",
                },
                {
                  title: "Gaya 2: Searah In-Place (pos=0, i jalan lurus)",
                  desc: "Rapikan / hapus / partisi langsung di list asli tanpa list baru: Move Zeroes, Sort By Parity, Remove Element, Remove Dupes.",
                },
                {
                  title: "Gaya 3: Sliding Window (jendela k / dinamis)",
                  desc: "Subarray atau substring berurutan (TIDAK boleh di-sort!): Max Sum Size K (`+= nums[i] - nums[i - k]`), Rate Limiter.",
                },
                {
                  title: "Gaya 4: 2 List Berbeda (i di A, j di B)",
                  desc: "Menggabungkan atau membandingkan dua list/string terpisah: Merge Two Sorted Arrays, Is Subsequence.",
                },
              ].map((g) => (
                <div
                  key={g.title}
                  className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-1"
                >
                  <p className="font-semibold text-[var(--ink)]">{g.title}</p>
                  <p className="text-[var(--ink-muted)] leading-relaxed">{g.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Jebakan Klasik Python */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>03 • Jebakan Klasik Python saat Live Coding</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-[var(--ink)]/90">
              <li>
                <strong>• `if x in list` diam-diam O(n):</strong> Di dalam loop, cek ke list membuat total jadi O(n²). Pakai `set()` untuk lookup O(1).
              </li>
              <li>
                <strong>• `return` di dalam loop:</strong> Menaruh `return True` atau `return -1` menjorok ke dalam `for` langsung menghentikan fungsi di iterasi pertama (seperti bug klasik di `isprime`). Selalu taruh sejajar di luar loop!
              </li>
              <li>
                <strong>• `count[ch] = count.get(ch, 0) + 1`:</strong> Bebas `KeyError` saat menghitung frekuensi karakter/kata.
              </li>
              <li>
                <strong>• `float(&quot;-inf&quot;)` &amp; `float(&quot;inf&quot;)`:</strong> Wajib dipakai saat mencari max/min pada list yang bisa mengandung angka negatif.
              </li>
              <li>
                <strong>• Sliding Window pakai `nums[i - k]`:</strong> Elemen kiri yang keluar jendela selalu indeks `i - k`, bukan `k - 1`.
              </li>
              <li>
                <strong>• `list.pop(0)` itu O(n), bukan O(1):</strong> Untuk Queue / BFS, wajib pakai `collections.deque` dan `.popleft()`.
              </li>
            </ul>
          </section>

          {/* 4. Deteksi Pola dari Constraints (n) */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
              04 • Rahasia Pro: Tebak Big-O dari Batas Input (n)
            </span>
            <h2 className="font-editorial text-xl text-[var(--ink)]">
              Constraints = Petunjuk Pola Optimal
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono text-xs">
              <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-3.5 space-y-1">
                <span className="text-[var(--accent)] font-bold">n ≤ 20</span>
                <p className="text-[var(--ink)]">O(2ⁿ) / O(n!)</p>
                <p className="text-[11px] font-sans text-[var(--ink-muted)]">
                  Backtracking, subset, permutasi, rekursi eksplorasi penuh.
                </p>
              </div>
              <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-3.5 space-y-1">
                <span className="text-[var(--accent)] font-bold">n ≤ 1.000</span>
                <p className="text-[var(--ink)]">O(n²)</p>
                <p className="text-[11px] font-sans text-[var(--ink-muted)]">
                  Nested loop, 2D DP, 3Sum, atau Grid R × C.
                </p>
              </div>
              <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-3.5 space-y-1">
                <span className="text-[var(--accent)] font-bold">n ≤ 10⁵</span>
                <p className="text-[var(--ink)]">O(n) / O(n log n)</p>
                <p className="text-[11px] font-sans text-[var(--ink-muted)]">
                  Hash Map, Two Pointers, Sliding Window, Sort + Merge, Heap.
                </p>
              </div>
              <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-3.5 space-y-1">
                <span className="text-[var(--accent)] font-bold">n ≥ 10⁷</span>
                <p className="text-[var(--ink)]">O(log n) / O(1)</p>
                <p className="text-[11px] font-sans text-[var(--ink-muted)]">
                  Binary Search, formula matematika, atau bit manipulation.
                </p>
              </div>
            </div>
          </section>

          {/* 5. Built-in Python Superpowers */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
              05 • Senjata Built-in Python (Hemat 15 Baris Boilerplate)
            </span>
            <h2 className="font-editorial text-xl text-[var(--ink)]">
              Standard Library Wajib Hafal di Live Coding
            </h2>
            <div className="rounded-xl bg-[#161614] text-[#f2f0eb] p-4 overflow-x-auto border border-[#2b2926]">
              <pre className="text-xs sm:text-[13px] font-mono leading-relaxed">
                <code>{`from collections import Counter, defaultdict, deque
import heapq

Counter("anagram")                 # {'a': 3, 'n': 1, 'g': 1, 'r': 1, 'm': 1}
groups = defaultdict(list)         # langsung groups[key].append(val) tanpa if key not in!
q = deque([root]); q.popleft()     # Queue O(1) untuk BFS
heapq.nlargest(k, d, key=d.get)    # Top K tercepat tanpa sort penuh
intervals.sort(key=lambda x: x[0]) # Sort custom berdasarkan elemen pertama`}</code>
              </pre>
            </div>
          </section>

          {/* 6. Pacing 45 Menit & Edge Cases Checklist */}
          <section className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 space-y-3">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                06 • Pacing 45 Menit Live Coding
              </span>
              <ul className="space-y-2 text-xs sm:text-[13px] text-[var(--ink)]/90">
                <li><strong>00–05m Clarify:</strong> Ulangi soal, tanya input kosong, angka negatif, duplikat, batas `n`.</li>
                <li><strong>05–10m Brute Force:</strong> Sebutkan pendekatan paling simpel + Big-O-nya dulu, lalu tawarkan optimasi.</li>
                <li><strong>10–30m Code Optimal:</strong> Tulis kode bersih sambil menjelaskan invariant tiap pointer/dict.</li>
                <li><strong>30–40m Dry-Run:</strong> Trace manual baris per baris memakai 1 contoh kecil + 1 edge case!</li>
                <li><strong>40–45m Complexity:</strong> Sebutkan Time &amp; Space Big-O akhir dengan percaya diri.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 space-y-3">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                07 • Checklist Edge Cases Sebelum Bilang &ldquo;Done&rdquo;
              </span>
              <ul className="space-y-2 text-xs sm:text-[13px] text-[var(--ink)]/90">
                <li>• Input kosong (`[]`, `&quot;&quot;`, `None`) atau hanya 1 elemen (`[42]`)?</li>
                <li>• Semua elemen kembar (`[5, 5, 5]`) atau mengandung angka negatif / nol?</li>
                <li>• `k == 0` atau `k &gt; len(nums)`?</li>
                <li>• Batas loop: apakah `range(n)` aman dari `IndexError` di `i + 1`?</li>
                <li>• Apakah mengubah input in-place diizinkan, atau harus return copy baru?</li>
              </ul>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default function DsaDojoPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          Memuat DSA Dojo...
        </div>
      }
    >
      <DsaDojoContent />
    </Suspense>
  );
}
