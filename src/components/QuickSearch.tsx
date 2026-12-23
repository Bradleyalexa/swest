"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Code2,
  Eye,
  EyeOff,
  Scale,
  Search,
  X,
} from "lucide-react";
import {
  CATEGORY_MAP,
  KNOWLEDGE_ITEMS,
  getLevelBadgeClasses,
} from "@/lib/knowledge";
import { STUDY_CASES } from "@/data/cases";
import { DSA_PROBLEMS } from "@/data/dsa";
import { useStudy } from "./StudyContext";

interface SearchHit {
  kind: "card" | "case" | "dsa";
  id: number;
  title: string;
  subtitle: string;
  meta: string;
  href: string;
  level?: string;
  seen?: boolean;
}

export function QuickSearch() {
  const router = useRouter();
  const { hydrated, isSeen } = useStudy();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Cmd+K / Ctrl+K global shortcut + Escape to close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      queueMicrotask(() => setQuery(""));
    }
  }, [open]);

  const results = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const tokens = q.split(/\s+/).filter(Boolean);
    const matchesAll = (hay: string) => tokens.every((t) => hay.includes(t));

    const hits: SearchHit[] = [];

    // 1. SWE Knowledge Cards (all 341 including Advanced)
    for (const item of KNOWLEDGE_ITEMS) {
      const titleLower = item.question.toLowerCase();
      const hay = `${titleLower} ${item.shortAnswer.toLowerCase()} ${item.answer.toLowerCase()} ${item.analogy.toLowerCase()} ${(item.codeSnippet ?? "").toLowerCase()} ${item.tags.join(" ").toLowerCase()}`;
      if (matchesAll(hay)) {
        const cat = CATEGORY_MAP[item.categoryId];
        hits.push({
          kind: "card",
          id: item.id,
          title: item.question,
          subtitle: item.shortAnswer,
          meta: `#${String(item.id).padStart(3, "0")} • ${cat?.shortTitle ?? ""}`,
          href:
            item.level === "Advanced"
              ? `/cards?level=Advanced&card=${item.id}`
              : `/cards?card=${item.id}`,
          level: item.level,
          seen: hydrated ? isSeen(item.id) : undefined,
        });
      }
    }

    // Prioritize title matches over body-only matches
    hits.sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(q) ? 0 : 1;
      const bTitle = b.title.toLowerCase().includes(q) ? 0 : 1;
      return aTitle - bTitle;
    });

    const cardHits = hits.slice(0, 12);

    // 2. Study Cases
    const caseHits: SearchHit[] = [];
    for (const c of STUDY_CASES) {
      const hay =
        `${c.title} ${c.scenario} ${c.bestPractice} ${c.proTip} ${c.domain}`.toLowerCase();
      if (matchesAll(hay)) {
        caseHits.push({
          kind: "case",
          id: c.id,
          title: c.title,
          subtitle: c.scenario,
          meta: `CASE #${String(c.id).padStart(2, "0")} • ${c.domain}`,
          href: `/cases?case=${c.id}`,
          level: c.level,
        });
      }
    }

    // 3. DSA Problems
    const dsaHits: SearchHit[] = [];
    for (const p of DSA_PROBLEMS) {
      const hay =
        `${p.title} ${p.pattern} ${p.prompt} ${p.hint} ${p.interviewerPitch}`.toLowerCase();
      if (matchesAll(hay)) {
        dsaHits.push({
          kind: "dsa",
          id: p.id,
          title: p.title,
          subtitle: p.prompt,
          meta: `DSA #${String(p.id).padStart(2, "0")} • ${p.pattern}`,
          href: `/dsa?problem=${p.id}`,
          level: p.difficulty,
        });
      }
    }

    return [...cardHits, ...caseHits.slice(0, 4), ...dsaHits.slice(0, 4)];
  }, [query, hydrated, isSeen]);

  const handleSelect = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Cari kartu atau materi"
        title="Cari kartu (Ctrl+K / Cmd+K)"
        className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-md border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink-muted)] inline-flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="hidden lg:inline font-mono text-[11px]">Cari</span>
        <kbd className="hidden lg:inline font-mono text-[10px] px-1 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--ink-muted)]">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] bg-black/45 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 pt-12 sm:pt-20"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] shadow-2xl overflow-hidden"
          >
            {/* Search Input */}
            <div className="flex items-center gap-2.5 px-4 h-13 border-b border-[var(--hairline)]">
              <Search className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari keyword (mis. deep copy, GIL, CSV, TCP, two sum)..."
                className="flex-1 bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian"
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-[var(--hairline)] text-[var(--ink-muted)] cursor-pointer"
              >
                ESC
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[65vh] overflow-y-auto divide-y divide-[var(--hairline)]">
              {!query.trim() ? (
                <div className="p-5 space-y-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                    Coba cari cepat
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "deep copy",
                      "GIL",
                      "CSV",
                      "TCP",
                      "JWT",
                      "MVCC",
                      "Kafka",
                      "Two Sum",
                    ].map((kw) => (
                      <button
                        key={kw}
                        onClick={() => setQuery(kw)}
                        className="px-2.5 py-1 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--ink)] font-mono text-xs text-[var(--ink)] cursor-pointer"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                </div>
              ) : results.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                  Tidak ditemukan kartu untuk{" "}
                  <strong className="text-[var(--ink)]">&ldquo;{query}&rdquo;</strong>.
                </div>
              ) : (
                results.map((hit) => (
                  <button
                    key={`${hit.kind}-${hit.id}`}
                    onClick={() => handleSelect(hit.href)}
                    className="w-full text-left px-4 py-3.5 hover:bg-[var(--surface-muted)]/70 transition-colors cursor-pointer flex items-start gap-3"
                  >
                    <div className="pt-0.5 text-[var(--accent)] shrink-0">
                      {hit.kind === "card" ? (
                        <BookOpen className="w-4 h-4" />
                      ) : hit.kind === "case" ? (
                        <Scale className="w-4 h-4" />
                      ) : (
                        <Code2 className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                          {hit.meta}
                        </span>
                        {hit.kind === "card" &&
                          hit.level &&
                          ["Junior", "Mid", "Senior", "Staff", "Advanced"].includes(
                            hit.level
                          ) && (
                            <span
                              className={`font-mono text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.2 rounded border ${getLevelBadgeClasses(
                                hit.level as
                                  | "Junior"
                                  | "Mid"
                                  | "Senior"
                                  | "Staff"
                                  | "Advanced"
                              )}`}
                            >
                              {hit.level}
                            </span>
                          )}
                        {hit.kind === "card" && hit.seen !== undefined && (
                          <span
                            className={`inline-flex items-center gap-0.5 font-mono text-[9px] uppercase ${
                              hit.seen
                                ? "text-[#1f6e4a] dark:text-[#6cc49a]"
                                : "text-[var(--ink-muted)]"
                            }`}
                          >
                            {hit.seen ? (
                              <>
                                <Eye className="w-2.5 h-2.5" /> Seen
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-2.5 h-2.5" /> Not Seen
                              </>
                            )}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-[var(--ink)] leading-snug">
                        {hit.title}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] line-clamp-1">
                        {hit.subtitle}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
