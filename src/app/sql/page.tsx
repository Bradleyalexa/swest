"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Copy,
  Database,
  FileCode2,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Table2,
  XCircle,
} from "lucide-react";
import {
  SQL_PROBLEMS,
  SqlDifficulty,
  SqlProblem,
  SqlSection,
} from "@/data/sqlProblems";
import {
  SqlCell,
  SqlEvaluationSummary,
  SqlTableResult,
  evaluateSqlProblem,
} from "@/lib/sqlRunner";
import {
  CLOUD_PULLED_EVENT,
  notifyLocalProgressChanged,
} from "@/lib/cloudProfile";

const SQL_SOLVED_STORAGE_KEY = "swest_sql_solved_v1";

function getDifficultyClasses(diff: SqlDifficulty) {
  if (diff === "Easy") {
    return "bg-[#eef5f0] text-[#1f5e42] dark:bg-[#172820] dark:text-[#6cc49a]";
  }
  if (diff === "Medium") {
    return "bg-[#fef3c7] text-[#92400e] dark:bg-[#33270d] dark:text-[#fbbf24]";
  }
  return "bg-[#fde8e8] text-[#9b1c1c] dark:bg-[#331414] dark:text-[#f87171]";
}

function ResultTable({
  table,
  emptyLabel,
}: {
  table: SqlTableResult | null;
  emptyLabel: string;
}) {
  if (!table || table.columns.length === 0) {
    return (
      <div className="rounded-lg border border-[var(--hairline)] bg-[var(--paper)] px-3 py-4 text-center font-mono text-[11px] text-[var(--ink-muted)]">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--hairline)] bg-[var(--paper)]">
      <table className="w-full text-left border-collapse font-mono text-[11px]">
        <thead>
          <tr className="border-b border-[var(--hairline)] bg-[var(--surface-muted)]/70">
            {table.columns.map((col, idx) => (
              <th
                key={`${col}-${idx}`}
                className="px-2.5 py-1.5 font-semibold text-[var(--ink)] whitespace-nowrap"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--hairline)]">
          {table.rows.length === 0 ? (
            <tr>
              <td
                colSpan={table.columns.length}
                className="px-2.5 py-3 text-center text-[var(--ink-muted)] italic"
              >
                (0 baris)
              </td>
            </tr>
          ) : (
            table.rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-[var(--surface-muted)]/40">
                {row.map((cell: SqlCell, cIdx: number) => (
                  <td
                    key={cIdx}
                    className="px-2.5 py-1.5 text-[var(--ink)] whitespace-nowrap"
                  >
                    {cell === null || cell === undefined ? (
                      <span className="px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--ink-muted)] italic text-[10px]">
                        NULL
                      </span>
                    ) : (
                      String(cell)
                    )}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function SqlDojoPage() {
  const [section, setSection] = useState<SqlSection>("general");
  const [selectedId, setSelectedId] = useState<number>(SQL_PROBLEMS[0].id);
  const [solvedIds, setSolvedIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [codeByProblem, setCodeByProblem] = useState<Record<number, string>>({});
  const [running, setRunning] = useState(false);
  const [evaluation, setEvaluation] = useState<SqlEvaluationSummary | null>(null);
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);

  const [showProblemList, setShowProblemList] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [showEdgeCases, setShowEdgeCases] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [copiedSolutionIdx, setCopiedSolutionIdx] = useState<number | null>(null);

  useEffect(() => {
    const readLocal = () => {
      try {
        const raw = localStorage.getItem(SQL_SOLVED_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setSolvedIds(parsed.filter((n) => typeof n === "number"));
          }
        }
      } catch {
        // ignore
      }
      setHydrated(true);
    };
    readLocal();
    window.addEventListener(CLOUD_PULLED_EVENT, readLocal);
    return () => window.removeEventListener(CLOUD_PULLED_EVENT, readLocal);
  }, []);

  const markSolved = useCallback((id: number) => {
    setSolvedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(SQL_SOLVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      notifyLocalProgressChanged();
      return next;
    });
  }, []);

  const sectionProblems = useMemo(
    () => SQL_PROBLEMS.filter((p) => p.section === section),
    [section]
  );

  const activeProblem: SqlProblem =
    sectionProblems.find((p) => p.id === selectedId) ?? sectionProblems[0];

  const currentSql = codeByProblem[activeProblem.id] ?? "";

  const selectProblem = (prob: SqlProblem) => {
    setSection(prob.section);
    setSelectedId(prob.id);
    setEvaluation(null);
    setActiveCaseIdx(0);
    setShowHints(false);
    setShowEdgeCases(false);
    setShowSolution(false);
    setShowProblemList(false);
  };

  const handleSwitchSection = (nextSection: SqlSection) => {
    setSection(nextSection);
    const first = SQL_PROBLEMS.find((p) => p.section === nextSection);
    if (first) {
      setSelectedId(first.id);
      setEvaluation(null);
      setActiveCaseIdx(0);
      setShowHints(false);
      setShowEdgeCases(false);
      setShowSolution(false);
    }
  };

  const handleRunAndCheck = useCallback(async () => {
    setRunning(true);
    try {
      const summary = await evaluateSqlProblem(activeProblem, currentSql);
      setEvaluation(summary);
      // Automatically focus the first failing test case (great for edge-case debugging!)
      const firstFailIdx = summary.results.findIndex((r) => !r.passed);
      setActiveCaseIdx(firstFailIdx >= 0 ? firstFailIdx : 0);
      if (summary.allPassed) {
        markSolved(activeProblem.id);
      }
    } finally {
      setRunning(false);
    }
  }, [activeProblem, currentSql, markSolved]);

  const handleGoRelative = (delta: number) => {
    const idx = sectionProblems.findIndex((p) => p.id === activeProblem.id);
    const nextIdx =
      (idx + delta + sectionProblems.length) % sectionProblems.length;
    selectProblem(sectionProblems[nextIdx]);
  };

  const generalCount = SQL_PROBLEMS.filter((p) => p.section === "general").length;
  const advancedCount = SQL_PROBLEMS.filter((p) => p.section === "advanced").length;
  const totalSolved = hydrated ? solvedIds.length : 0;

  const activeCaseEval = evaluation?.results[activeCaseIdx] ?? null;

  return (
    <div className="space-y-5">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[var(--hairline)]">
        <div className="space-y-1.5 max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
            Interactive SQL Dojo • Live SQLite WASM Checker • Edge Cases
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--ink)]">
            SQL Query Practice
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
            Tulis query SQL langsung di browser dan uji otomatis terhadap dataset utama + jebakan edge cases (duplikat puncak, <code className="font-mono">NULL</code>, tabel kosong, ties, dan window functions).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--hairline)] bg-[var(--surface)] font-mono text-xs tabular-nums text-[var(--ink)]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#1f6e4a] dark:text-[#34a874]" />
            <span>
              {totalSolved}/{SQL_PROBLEMS.length} selesai
            </span>
          </div>
          <button
            onClick={() => setShowProblemList((v) => !v)}
            className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              showProblemList
                ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                : "bg-[var(--surface)] text-[var(--ink)] border-[var(--hairline)] hover:border-[var(--ink-muted)]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Daftar Soal</span>
            {showProblemList ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* 2 Section Tabs: General vs Advanced */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] max-w-lg">
        <button
          onClick={() => handleSwitchSection("general")}
          className={`min-h-[42px] px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            section === "general"
              ? "bg-[var(--ink)] text-[var(--paper)]"
              : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>SQL Umum &amp; General ({generalCount})</span>
        </button>
        <button
          onClick={() => handleSwitchSection("advanced")}
          className={`min-h-[42px] px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            section === "advanced"
              ? "bg-[var(--ink)] text-[var(--paper)]"
              : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>SQL Advanced &amp; Edge Cases ({advancedCount})</span>
        </button>
      </div>

      {/* Collapsible Problem Picker */}
      {showProblemList && (
        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] divide-y divide-[var(--hairline)] overflow-hidden">
          {sectionProblems.map((prob) => {
            const solved = hydrated && solvedIds.includes(prob.id);
            const active = prob.id === activeProblem.id;
            return (
              <button
                key={prob.id}
                onClick={() => selectProblem(prob)}
                className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer ${
                  active ? "bg-[var(--surface-muted)]/70" : ""
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {solved ? (
                    <CheckCircle2 className="w-4 h-4 text-[#1f6e4a] dark:text-[#34a874] shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--ink)] truncate">
                      #{String(prob.id).padStart(2, "0")} {prob.title}
                    </p>
                    <p className="font-mono text-[10px] text-[var(--ink-muted)] truncate">
                      {prob.topics.join(" • ")} • {prob.testCases.length} test case
                    </p>
                  </div>
                </div>
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded shrink-0 ${getDifficultyClasses(
                    prob.difficulty
                  )}`}
                >
                  {prob.difficulty}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Quick Horizontal Problem Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4 sm:mx-0 sm:px-0">
        {sectionProblems.map((prob) => {
          const solved = hydrated && solvedIds.includes(prob.id);
          const active = prob.id === activeProblem.id;
          return (
            <button
              key={prob.id}
              onClick={() => selectProblem(prob)}
              className={`h-8 px-2.5 rounded-lg border font-mono text-[11px] inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                active
                  ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                  : solved
                  ? "border-[#1f6e4a]/40 bg-[#eef5f0]/70 text-[#1f5e42] dark:bg-[#172820] dark:text-[#6cc49a]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
              }`}
            >
              {solved && <Check className="w-3 h-3" />}
              <span>#{String(prob.id).padStart(2, "0")}</span>
              <span className="max-w-[140px] truncate hidden sm:inline">
                {prob.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Problem Description, Schema, Hints & Edge Cases */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono text-xs font-semibold text-[var(--ink-muted)]">
                  #{String(activeProblem.id).padStart(2, "0")}
                </span>
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded font-semibold ${getDifficultyClasses(
                    activeProblem.difficulty
                  )}`}
                >
                  {activeProblem.difficulty}
                </span>
                {hydrated && solvedIds.includes(activeProblem.id) && (
                  <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#eef5f0] text-[#1f5e42] dark:bg-[#172820] dark:text-[#6cc49a] font-semibold">
                    Solved
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleGoRelative(-1)}
                  aria-label="Soal sebelumnya"
                  className="w-7 h-7 rounded-md border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleGoRelative(1)}
                  aria-label="Soal berikutnya"
                  className="w-7 h-7 rounded-md border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] leading-snug">
                {activeProblem.title}
              </h2>
              <div className="flex flex-wrap gap-1">
                {activeProblem.topics.map((t) => (
                  <span
                    key={t}
                    className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--ink-muted)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed pt-1">
                {activeProblem.prompt}
              </p>
            </div>

            {/* Expected Columns */}
            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--paper)] p-3 space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Kolom Output yang Diharapkan
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeProblem.expectedColumns.map((col) => (
                  <code
                    key={col}
                    className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--hairline)] text-[var(--accent)] font-semibold"
                  >
                    {col}
                  </code>
                ))}
              </div>
            </div>

            {/* Schema Viewer */}
            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold inline-flex items-center gap-1.5">
                <Table2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Schema Tabel</span>
              </p>
              <div className="space-y-2">
                {activeProblem.schemaPreview.map((tbl) => (
                  <div
                    key={tbl.tableName}
                    className="rounded-xl border border-[var(--hairline)] bg-[var(--paper)] p-3 space-y-1.5"
                  >
                    <p className="font-mono text-xs font-bold text-[var(--ink)]">
                      {tbl.tableName}
                    </p>
                    <div className="space-y-1">
                      {tbl.columns.map((c) => (
                        <div
                          key={c.name}
                          className="flex items-center justify-between gap-2 font-mono text-[11px]"
                        >
                          <span className="text-[var(--ink)]">{c.name}</span>
                          <span className="text-[var(--ink-muted)] text-right">
                            {c.type}
                            {c.note ? ` · ${c.note}` : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hints / Edge Cases / Solutions Toggles */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={() => setShowHints((v) => !v)}
                className={`h-8 px-2.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  showHints
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                    : "border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Hint ({activeProblem.hints.length})</span>
              </button>

              <button
                onClick={() => setShowEdgeCases((v) => !v)}
                className={`h-8 px-2.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  showEdgeCases
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                    : "border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Edge Cases ({activeProblem.edgeCases.length})</span>
              </button>

              <button
                onClick={() => setShowSolution((v) => !v)}
                className={`h-8 px-2.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  showSolution
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                    : "border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Solusi ({activeProblem.approaches.length})</span>
              </button>
            </div>

            {showHints && (
              <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface-muted)]/60 p-3.5 space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                  Petunjuk
                </p>
                <ul className="space-y-1.5">
                  {activeProblem.hints.map((h, i) => (
                    <li
                      key={i}
                      className="text-xs text-[var(--ink)] leading-relaxed flex items-start gap-2"
                    >
                      <span className="font-mono text-[10px] text-[var(--accent)] font-bold mt-0.5">
                        0{i + 1}
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {showEdgeCases && (
              <div className="rounded-xl border border-[#c84b28]/30 bg-[#c84b28]/6 dark:bg-[#e06543]/10 p-3.5 space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                  Edge Cases yang Sering Menjebak
                </p>
                <ul className="space-y-1.5">
                  {activeProblem.edgeCases.map((ec, i) => (
                    <li
                      key={i}
                      className="text-xs text-[var(--ink)] leading-relaxed flex items-start gap-2"
                    >
                      <span className="text-[var(--accent)] font-bold">•</span>
                      <span>{ec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {showSolution && (
              <div className="space-y-3">
                {activeProblem.approaches.map((app, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--hairline)] bg-[var(--paper)] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-xs font-semibold text-[var(--ink)]">
                        {app.title}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setCodeByProblem((prev) => ({
                              ...prev,
                              [activeProblem.id]: app.sql,
                            }));
                          }}
                          className="px-2 py-1 rounded border border-[var(--accent)]/40 text-[10px] font-mono text-[var(--accent)] hover:bg-[var(--accent)]/10 cursor-pointer"
                        >
                          Coba di Editor
                        </button>
                        <button
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(app.sql);
                              setCopiedSolutionIdx(idx);
                              setTimeout(() => setCopiedSolutionIdx(null), 1500);
                            } catch {
                              // ignore
                            }
                          }}
                          className="px-2 py-1 rounded border border-[var(--hairline)] text-[10px] font-mono text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedSolutionIdx === idx ? (
                            <>
                              <Check className="w-3 h-3 text-[#1f6e4a]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    <pre className="p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--hairline)] font-mono text-[11px] text-[var(--ink)] overflow-x-auto leading-relaxed">
                      {app.sql}
                    </pre>
                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                      {app.explanation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Live SQL Editor + Automated Test Suite Results */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] overflow-hidden">
            {/* Editor Toolbar */}
            <div className="px-4 py-3 border-b border-[var(--hairline)] flex items-center justify-between gap-2 flex-wrap bg-[var(--surface-muted)]/40">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink)]">
                  SQL Editor (SQLite 3)
                </span>
                <span className="hidden sm:inline font-mono text-[10px] text-[var(--ink-muted)]">
                  Ctrl+Enter untuk Run &amp; Check
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={() => {
                    setCodeByProblem((prev) => ({
                      ...prev,
                      [activeProblem.id]: activeProblem.starterSql,
                    }));
                  }}
                  title="Isi editor dengan kerangka template SQL (opsional)"
                  className="h-8 px-2.5 rounded-lg border border-[var(--hairline)] bg-[var(--surface)] text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Template</span>
                </button>

                <button
                  onClick={() => {
                    setCodeByProblem((prev) => ({
                      ...prev,
                      [activeProblem.id]: "",
                    }));
                    setEvaluation(null);
                  }}
                  title="Kosongkan editor"
                  className="h-8 px-2.5 rounded-lg border border-[var(--hairline)] bg-[var(--surface)] text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>

                <button
                  onClick={handleRunAndCheck}
                  disabled={running}
                  className="h-8 px-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-colors"
                >
                  {running ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Menjalankan...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>
                        Run &amp; Check ({activeProblem.testCases.length} Test)
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Textarea */}
            <textarea
              value={currentSql}
              onChange={(e) =>
                setCodeByProblem((prev) => ({
                  ...prev,
                  [activeProblem.id]: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  void handleRunAndCheck();
                }
              }}
              spellCheck={false}
              rows={11}
              placeholder="-- Tulis query SQL dari nol di sini (atau klik tombol 'Template' di atas jika butuh kerangka)..."
              className="w-full p-4 bg-[var(--paper)] font-mono text-xs sm:text-[13px] leading-relaxed text-[var(--ink)] focus:outline-none resize-y"
            />
          </div>

          {/* Evaluation Output Panel */}
          {evaluation ? (
            <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
              {/* Overall Status Banner */}
              <div
                className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 ${
                  evaluation.allPassed
                    ? "border-[#1f6e4a]/40 bg-[#eef5f0] text-[#1f5e42] dark:bg-[#172820] dark:text-[#6cc49a]"
                    : "border-[#c84b28]/40 bg-[#c84b28]/10 text-[var(--accent)]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {evaluation.allPassed ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0" />
                  )}
                  <div>
                    <p className="text-xs sm:text-sm font-semibold">
                      {evaluation.allPassed
                        ? `Accepted! Semua ${evaluation.totalCount} test case (termasuk edge cases) lulus.`
                        : `${evaluation.passedCount}/${evaluation.totalCount} test case lulus — periksa kasus yang gagal di bawah.`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Per Test Case Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {evaluation.results.map((res, idx) => (
                  <button
                    key={res.testCase.id}
                    onClick={() => setActiveCaseIdx(idx)}
                    className={`h-8 px-2.5 rounded-lg border font-mono text-[11px] inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                      activeCaseIdx === idx
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                        : "border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)]"
                    }`}
                  >
                    {res.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1f6e4a] dark:text-[#34a874]" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-[var(--accent)]" />
                    )}
                    <span>{res.testCase.name}</span>
                  </button>
                ))}
              </div>

              {/* Selected Test Case Diff */}
              {activeCaseEval && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-xs text-[var(--ink-muted)]">
                      {activeCaseEval.testCase.isEdgeCase && (
                        <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--accent)]/12 text-[var(--accent)] font-semibold mr-2">
                          Edge Case
                        </span>
                      )}
                      {activeCaseEval.testCase.description}
                    </p>
                  </div>

                  {activeCaseEval.error && (
                    <div className="rounded-xl border border-[#c84b28]/40 bg-[#c84b28]/10 p-3 font-mono text-xs text-[var(--accent)]">
                      SQL Error: {activeCaseEval.error}
                    </div>
                  )}

                  {activeCaseEval.failureReason && !activeCaseEval.error && (
                    <div className="rounded-xl border border-[#c84b28]/35 bg-[#c84b28]/8 p-3 text-xs text-[var(--ink)]">
                      <strong className="text-[var(--accent)]">Alasan Gagal:</strong>{" "}
                      {activeCaseEval.failureReason}
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                        Output Query-mu
                      </p>
                      <ResultTable
                        table={activeCaseEval.actual}
                        emptyLabel="(0 baris / tidak ada output)"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#1f6e4a] dark:text-[#34a874] font-semibold">
                        Expected Output
                      </p>
                      <ResultTable
                        table={activeCaseEval.expected}
                        emptyLabel="(0 baris)"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--hairline)] bg-[var(--surface)]/60 p-6 text-center space-y-1.5">
              <p className="text-xs sm:text-sm font-medium text-[var(--ink)]">
                Siap diuji terhadap {activeProblem.testCases.length} test case otomatis
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                Klik <strong>Run &amp; Check</strong> atau tekan{" "}
                <kbd className="font-mono px-1.5 py-0.5 rounded border border-[var(--hairline)] bg-[var(--paper)]">
                  Ctrl+Enter
                </kbd>{" "}
                untuk menjalankan query SQL-mu di SQLite WASM.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
