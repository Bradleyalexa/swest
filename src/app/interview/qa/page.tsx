"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookMarked,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
  MessageSquareQuote,
  Mic,
  Search,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  DELIVERY_RULES,
  INTERVIEW_QA_ITEMS,
  InterviewQaItem,
  QA_CATEGORIES,
  QaCategoryId,
  STORY_ANCHORS,
  StoryTag,
} from "@/data/interviewQa";
import {
  CLOUD_PULLED_EVENT,
  notifyLocalProgressChanged,
} from "@/lib/cloudProfile";

const STORAGE_KEY = "swest_interview_qa_practiced_v1";

type ViewMode = "questions" | "stories";
type SourceFilter = "all" | "original" | "enriched";

export default function InterviewQaPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("questions");
  const [selectedCategory, setSelectedCategory] = useState<QaCategoryId | "all">("all");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [storyFilter, setStoryFilter] = useState<StoryTag | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [practiceMode, setPracticeMode] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({ 1: true });
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [practicedIds, setPracticedIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [speakingId, setSpeakingId] = useState<number | null>(null);

  useEffect(() => {
    const readLocal = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setPracticedIds(parsed.filter((n) => typeof n === "number"));
          }
        }
      } catch {
        // Ignore storage read errors
      }
      setHydrated(true);
    };
    readLocal();
    window.addEventListener(CLOUD_PULLED_EVENT, readLocal);

    return () => {
      window.removeEventListener(CLOUD_PULLED_EVENT, readLocal);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const togglePracticed = (id: number) => {
    setPracticedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      notifyLocalProgressChanged();
      return next;
    });
  };

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleRevealAnswer = (id: number) => {
    setRevealedAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async (item: InterviewQaItem) => {
    try {
      await navigator.clipboard.writeText(item.sampleAnswerEn);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleSpeak = (item: InterviewQaItem) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (speakingId === item.id) {
      synth.cancel();
      setSpeakingId(null);
      return;
    }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(item.sampleAnswerEn);
    utterance.lang = "en-US";
    utterance.rate = 0.96;
    utterance.onend = () => setSpeakingId((curr) => (curr === item.id ? null : curr));
    utterance.onerror = () => setSpeakingId((curr) => (curr === item.id ? null : curr));
    setSpeakingId(item.id);
    synth.speak(utterance);
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INTERVIEW_QA_ITEMS.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) return false;
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (storyFilter !== "all" && !item.storyTags.includes(storyFilter)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.questionEn.toLowerCase().includes(q) ||
        item.intentId.toLowerCase().includes(q) ||
        item.sampleAnswerEn.toLowerCase().includes(q) ||
        item.storyTags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, sourceFilter, storyFilter, searchQuery]);

  const practicedCount = hydrated ? practicedIds.length : 0;
  const totalCount = INTERVIEW_QA_ITEMS.length;
  const progressPct = Math.round((practicedCount / totalCount) * 100);

  const expandAllVisible = () => {
    const next: Record<number, boolean> = { ...expandedIds };
    for (const item of filteredItems) next[item.id] = true;
    setExpandedIds(next);
  };

  const collapseAllVisible = () => {
    const next: Record<number, boolean> = { ...expandedIds };
    for (const item of filteredItems) next[item.id] = false;
    setExpandedIds(next);
  };

  const resetFilters = () => {
    setSelectedCategory("all");
    setSourceFilter("all");
    setStoryFilter("all");
    setSearchQuery("");
  };

  const hasActiveFilters =
    selectedCategory !== "all" ||
    sourceFilter !== "all" ||
    storyFilter !== "all" ||
    searchQuery.trim() !== "";

  const advancedFilterCount =
    (sourceFilter !== "all" ? 1 : 0) + (storyFilter !== "all" ? 1 : 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Unified Interview Section Switcher (Playbook <-> Q&A) */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] w-full sm:w-auto sm:min-w-[300px]">
          <Link
            href="/interview"
            className="min-h-[40px] px-3 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Playbook &amp; Tips</span>
          </Link>
          <Link
            href="/interview/qa"
            className="min-h-[40px] px-3 rounded-lg bg-[var(--ink)] text-[var(--paper)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <MessageSquareQuote className="w-3.5 h-3.5" />
            <span>Bank Q&amp;A ({totalCount})</span>
          </Link>
        </div>

        <div className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--hairline)] bg-[var(--surface)] font-mono text-[11px] tabular-nums text-[var(--ink)]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#1f6e4a] dark:text-[#34a874]" />
          <span>
            {hydrated ? `${practicedCount}/${totalCount} siap (${progressPct}%)` : `0/${totalCount} siap`}
          </span>
        </div>
      </div>

      {/* Editorial Header */}
      <div className="space-y-3.5 pb-4 sm:pb-5 border-b border-[var(--hairline)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
                Interview Q&amp;A • AI-Powered Solutions &amp; SWE
              </p>
              <span className="sm:hidden font-mono text-[11px] tabular-nums text-[#1f6e4a] dark:text-[#34a874] font-semibold">
                {hydrated ? `${practicedCount}/${totalCount} siap` : `0/${totalCount}`}
              </span>
            </div>
            <h1 className="font-editorial text-2xl sm:text-4xl text-[var(--ink)]">
              Pertanyaan Umum Interview
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
              {totalCount} pertanyaan paling sering muncul (10 dari catatanmu + 10 lanjutan), lengkap dengan maksud interviewer, alur poin, contoh spoken English, audio TTS, dan follow-up.
            </p>
          </div>

          {/* Primary View Switcher */}
          <div className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] shrink-0">
            <button
              onClick={() => setViewMode("questions")}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                viewMode === "questions"
                  ? "bg-[var(--ink)] text-[var(--paper)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              <MessageSquareQuote className="w-3.5 h-3.5" />
              <span>Pertanyaan ({totalCount})</span>
            </button>
            <button
              onClick={() => setViewMode("stories")}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                viewMode === "stories"
                  ? "bg-[var(--ink)] text-[var(--paper)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>Story Bank</span>
            </button>
          </div>
        </div>

        {/* Thin Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-[var(--surface-muted)] overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-500"
            style={{ width: `${hydrated ? progressPct : 0}%` }}
          />
        </div>
      </div>

      {/* ================================================================= */}
      {/* VIEW 1: BANK PERTANYAAN                                           */}
      {/* ================================================================= */}
      {viewMode === "questions" && (
        <div className="space-y-4">
          {/* Controls: Search + Practice Mode + Mobile Filter Toggle */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari topik (RabbitMQ, PEP, trade-off, slop)..."
                className="w-full h-11 sm:h-10 pl-10 pr-9 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setPracticeMode((prev) => {
                    const next = !prev;
                    if (next) setRevealedAnswers({});
                    return next;
                  });
                }}
                className={`flex-1 sm:flex-none h-11 sm:h-10 px-3.5 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.98] ${
                  practiceMode
                    ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink-muted)]"
                }`}
              >
                {practiceMode ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Latihan: ON</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Mode Latihan</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setShowAdvancedFilters((v) => !v)}
                className={`sm:hidden h-11 px-3.5 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                  showAdvancedFilters || advancedFilterCount > 0
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                    : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)]"
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter</span>
                {advancedFilterCount > 0 && (
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--accent)] text-white">
                    {advancedFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Category Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4 sm:mx-0 sm:px-0">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[36px] sm:min-h-[32px] px-3 rounded-lg font-mono text-[11px] font-medium border transition-colors cursor-pointer shrink-0 active:scale-[0.98] ${
                selectedCategory === "all"
                  ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
              }`}
            >
              Semua ({totalCount})
            </button>
            {QA_CATEGORIES.map((cat) => {
              const count = INTERVIEW_QA_ITEMS.filter((i) => i.category === cat.id).length;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(active ? "all" : cat.id)}
                  className={`min-h-[36px] sm:min-h-[32px] px-3 rounded-lg font-mono text-[11px] font-medium border transition-colors cursor-pointer shrink-0 active:scale-[0.98] ${
                    active
                      ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                      : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
                  }`}
                >
                  {cat.shortLabel} ({count})
                </button>
              );
            })}
          </div>

          {/* Secondary Filters: Collapsible on Mobile, Always Inline on Desktop */}
          <div
            className={`${
              showAdvancedFilters ? "flex" : "hidden sm:flex"
            } flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 p-3 sm:p-0 rounded-xl sm:rounded-none border sm:border-0 border-[var(--hairline)] bg-[var(--surface)] sm:bg-transparent`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: "Semua Sumber" },
                  { id: "original", label: "Notes Asli (10)" },
                  { id: "enriched", label: "Enriched (10)" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setSourceFilter(opt.id)}
                  className={`min-h-[32px] sm:min-h-[28px] px-2.5 rounded-md font-mono text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                    sourceFilter === opt.id
                      ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)] font-semibold"
                      : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}

              <span className="text-[var(--hairline)] mx-0.5 hidden sm:inline">|</span>

              {(["Veriflo", "RIS", "DearNote", "Freelance"] as StoryTag[]).map((story) => {
                const active = storyFilter === story;
                return (
                  <button
                    key={story}
                    onClick={() => setStoryFilter(active ? "all" : story)}
                    className={`min-h-[32px] sm:min-h-[28px] px-2.5 rounded-md font-mono text-[10px] border transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                        : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    #{story}
                  </button>
                );
              })}

              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="min-h-[32px] sm:min-h-[28px] px-2 rounded-md font-mono text-[10px] text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2 font-mono text-[11px] text-[var(--ink-muted)] pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--hairline)]">
              <span>{filteredItems.length} pertanyaan</span>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline">•</span>
                <button
                  onClick={expandAllVisible}
                  className="hover:text-[var(--ink)] cursor-pointer py-1"
                >
                  Buka semua
                </button>
                <span>/</span>
                <button
                  onClick={collapseAllVisible}
                  className="hover:text-[var(--ink)] cursor-pointer py-1"
                >
                  Tutup semua
                </button>
              </div>
            </div>
          </div>

          {/* Question Cards List */}
          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-10 text-center space-y-2">
              <p className="font-editorial text-lg text-[var(--ink)]">
                Tidak ada pertanyaan yang cocok
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                Coba ubah kata kunci atau reset filter kategori/story di atas.
              </p>
              <button
                onClick={resetFilters}
                className="mt-2 px-3.5 py-2 rounded-lg bg-[var(--ink)] text-[var(--paper)] text-xs font-medium cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredItems.map((item) => {
                const isExpanded = !!expandedIds[item.id];
                const isPracticed = hydrated && practicedIds.includes(item.id);
                const answerVisible = !practiceMode || !!revealedAnswers[item.id];
                const catObj = QA_CATEGORIES.find((c) => c.id === item.category);

                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl border bg-[var(--surface)] transition-colors overflow-hidden ${
                      isPracticed
                        ? "border-[#1f6e4a]/40 dark:border-[#34a874]/35"
                        : "border-[var(--hairline)]"
                    }`}
                  >
                    {/* Card Header (Always Visible) */}
                    <div className="p-4 sm:p-5 flex items-start gap-3">
                      <button
                        onClick={() => togglePracticed(item.id)}
                        title={isPracticed ? "Tandai belum siap" : "Tandai sudah latihan / siap"}
                        className="mt-0.5 shrink-0 text-[var(--ink-muted)] hover:text-[#1f6e4a] dark:hover:text-[#34a874] transition-colors cursor-pointer"
                      >
                        {isPracticed ? (
                          <CheckCircle2 className="w-5 h-5 text-[#1f6e4a] dark:text-[#34a874]" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>

                      <button
                        onClick={() => toggleExpand(item.id)}
                        className="flex-1 text-left space-y-2 cursor-pointer min-w-0"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] font-semibold text-[var(--ink-muted)] tabular-nums">
                            #{String(item.id).padStart(2, "0")}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--ink-muted)]">
                            {catObj?.shortLabel}
                          </span>
                          {item.source === "enriched" ? (
                            <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent)]/12 text-[var(--accent)] inline-flex items-center gap-1">
                              <Sparkles className="w-2.5 h-2.5" />
                              Enriched
                            </span>
                          ) : (
                            <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#eef5f0] text-[#1f5e42] dark:bg-[#172820] dark:text-[#6cc49a]">
                              Notes Asli
                            </span>
                          )}
                          {item.storyTags.map((tag) => (
                            <span
                              key={tag}
                              className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-[var(--hairline)] text-[var(--ink-muted)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <h2 className="font-editorial text-lg sm:text-xl text-[var(--ink)] leading-snug">
                          {item.title}
                        </h2>

                        <p className="text-xs sm:text-sm italic text-[var(--ink-muted)] leading-relaxed">
                          &ldquo;{item.questionEn}&rdquo;
                        </p>
                      </button>

                      <button
                        onClick={() => toggleExpand(item.id)}
                        aria-label={isExpanded ? "Tutup detail" : "Buka detail"}
                        className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer shrink-0"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {/* Expanded Content */}
                    {isExpanded && (
                      <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-[var(--hairline)] space-y-4">
                        {/* 1. What Interviewer Looks For + Outline */}
                        <div className="grid md:grid-cols-2 gap-3.5 pt-3">
                          <div className="rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--hairline)] p-3.5 space-y-2">
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                              Apa yang Dinilai Interviewer
                            </p>
                            <p className="text-xs text-[var(--ink)] leading-relaxed">
                              {item.intentId}
                            </p>
                            <ul className="space-y-1.5 pt-1">
                              {item.signals.map((sig, i) => (
                                <li
                                  key={i}
                                  className="text-xs text-[var(--ink-muted)] flex items-start gap-2"
                                >
                                  <span className="text-[var(--accent)] font-bold mt-0.5">•</span>
                                  <span>{sig}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--hairline)] p-3.5 space-y-2">
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                              Alur Poin Jawaban (Jangan Hafal Script!)
                            </p>
                            <ol className="space-y-1.5">
                              {item.outline.map((step, i) => (
                                <li
                                  key={i}
                                  className="text-xs text-[var(--ink)] flex items-start gap-2 leading-relaxed"
                                >
                                  <span className="font-mono text-[10px] font-semibold text-[var(--accent)] mt-0.5 shrink-0">
                                    0{i + 1}
                                  </span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </div>

                        {/* 2. Sample Spoken English Answer */}
                        <div className="rounded-xl border border-[var(--hairline)] bg-[var(--paper)]/70 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink)] font-semibold">
                              Contoh Jawaban Natural (Spoken English)
                            </p>

                            <div className="flex items-center gap-1.5">
                              {practiceMode && (
                                <button
                                  onClick={() => toggleRevealAnswer(item.id)}
                                  className="h-7 px-2.5 rounded-md border border-[var(--accent)]/40 bg-[var(--surface)] text-[11px] font-medium text-[var(--accent)] inline-flex items-center gap-1 cursor-pointer hover:bg-[var(--accent)]/10 transition-colors"
                                >
                                  {answerVisible ? (
                                    <>
                                      <EyeOff className="w-3 h-3" />
                                      <span>Sembunyikan</span>
                                    </>
                                  ) : (
                                    <>
                                      <Eye className="w-3 h-3" />
                                      <span>Lihat Contoh Jawaban</span>
                                    </>
                                  )}
                                </button>
                              )}

                              {answerVisible && (
                                <>
                                  <button
                                    onClick={() => handleSpeak(item)}
                                    className={`h-7 px-2.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                      speakingId === item.id
                                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                                        : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                                    }`}
                                    title="Dengarkan pengucapan bahasa Inggris"
                                  >
                                    {speakingId === item.id ? (
                                      <>
                                        <VolumeX className="w-3 h-3" />
                                        <span>Stop</span>
                                      </>
                                    ) : (
                                      <>
                                        <Volume2 className="w-3 h-3" />
                                        <span>Dengarkan</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    onClick={() => handleCopy(item)}
                                    className="h-7 px-2.5 rounded-md border border-[var(--hairline)] bg-[var(--surface)] text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 transition-colors cursor-pointer"
                                  >
                                    {copiedId === item.id ? (
                                      <>
                                        <Check className="w-3 h-3 text-[#1f6e4a] dark:text-[#34a874]" />
                                        <span>Tersalin</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3" />
                                        <span>Salin</span>
                                      </>
                                    )}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {answerVisible ? (
                            <div className="space-y-3 text-sm text-[var(--ink)] leading-relaxed whitespace-pre-line">
                              {item.sampleAnswerEn}
                            </div>
                          ) : (
                            <div className="py-5 text-center space-y-2">
                              <p className="text-xs text-[var(--ink-muted)]">
                                Coba jawab dulu dengan suaramu sendiri memakai <strong>Alur Poin Jawaban</strong> di atas, lalu buka contoh jawabannya untuk membandingkan.
                              </p>
                              <button
                                onClick={() => toggleRevealAnswer(item.id)}
                                className="px-3.5 py-1.5 rounded-lg bg-[var(--ink)] text-[var(--paper)] text-xs font-medium cursor-pointer"
                              >
                                Buka Contoh Jawaban
                              </button>
                            </div>
                          )}

                          {/* Key Takeaway */}
                          <div className="pt-2 border-t border-[var(--hairline)] flex items-start gap-2 text-xs text-[var(--ink-muted)]">
                            <Lightbulb className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-[var(--ink)]">Inti:</strong> {item.keyTakeaway}
                            </span>
                          </div>
                        </div>

                        {/* 3. Follow-ups */}
                        {item.followUps.length > 0 && (
                          <div className="space-y-2">
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                              Kemungkinan Follow-up Interviewer
                            </p>
                            <div className="grid sm:grid-cols-2 gap-2.5">
                              {item.followUps.map((fu, i) => (
                                <div
                                  key={i}
                                  className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-3 space-y-1"
                                >
                                  <p className="text-xs font-medium italic text-[var(--ink)]">
                                    &ldquo;{fu.question}&rdquo;
                                  </p>
                                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                                    → {fu.tip}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 4. Honesty / Red Flag Guardrail */}
                        <div className="rounded-xl border border-[#c84b28]/25 bg-[#c84b28]/6 dark:bg-[#e06543]/10 p-3 flex items-start gap-2.5">
                          <AlertTriangle className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                          <p className="text-xs text-[var(--ink)] leading-relaxed">
                            <strong className="font-semibold">Hindari / Catatan Kejujuran:</strong>{" "}
                            {item.watchOut}
                          </p>
                        </div>

                        {/* 5. Mobile-Friendly Bottom Card Action Row */}
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--hairline)]">
                          <button
                            onClick={() => togglePracticed(item.id)}
                            className={`min-h-[38px] px-3.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                              isPracticed
                                ? "border-[#1f6e4a]/40 bg-[#eef5f0] text-[#1f5e42] dark:bg-[#172820] dark:text-[#6cc49a]"
                                : "border-[var(--hairline)] bg-[var(--surface-muted)]/60 text-[var(--ink)] hover:border-[var(--ink-muted)]"
                            }`}
                          >
                            {isPracticed ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Sudah Siap</span>
                              </>
                            ) : (
                              <>
                                <Circle className="w-3.5 h-3.5" />
                                <span>Tandai Sudah Siap</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => toggleExpand(item.id)}
                            className="min-h-[38px] px-3 rounded-lg text-xs font-mono text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>Tutup</span>
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 2: STORY BANK & PANDUAN GAYA MENJAWAB                        */}
      {/* ================================================================= */}
      {viewMode === "stories" && (
        <div className="space-y-6">
          {/* 4 Anchor Stories */}
          <section className="space-y-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                4 Cerita Jangkar (Reusable Stories)
              </p>
              <h2 className="font-editorial text-2xl text-[var(--ink)] mt-0.5">
                Story Bank Pengalaman Nyata
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
                Satu cerita nyata bisa dipakai ulang untuk beberapa pertanyaan berbeda—cukup ubah sudut fokusnya sesuai yang ditanyakan interviewer.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {STORY_ANCHORS.map((story) => (
                <div
                  key={story.id}
                  className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent)]/12 text-[var(--accent)] font-semibold">
                          #{story.id}
                        </span>
                        <h3 className="font-editorial text-xl text-[var(--ink)] mt-1.5">
                          {story.name}
                        </h3>
                        <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                          {story.role}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setStoryFilter(story.id);
                          setSelectedCategory("all");
                          setSourceFilter("all");
                          setViewMode("questions");
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-[var(--hairline)] text-[11px] font-mono text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0"
                      >
                        Lihat Q&amp;A →
                      </button>
                    </div>

                    <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                      {story.summary}
                    </p>

                    <div className="space-y-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                        Poin Kuat
                      </p>
                      <ul className="space-y-1">
                        {story.highlights.map((h, i) => (
                          <li
                            key={i}
                            className="text-xs text-[var(--ink)] flex items-start gap-2 leading-relaxed"
                          >
                            <span className="text-[var(--accent)] font-bold">•</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                        Paling Cocok Untuk
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {story.bestFor.map((b, i) => (
                          <span
                            key={i}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-[var(--surface-muted)] text-[var(--ink)]"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#c84b28]/25 bg-[#c84b28]/6 dark:bg-[#e06543]/10 p-3 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
                    <p className="text-[11px] text-[var(--ink)] leading-relaxed">
                      {story.caution}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4-Step Delivery Structure */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                Struktur Cepat Saat Ditanya Pengalaman
              </p>
              <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] mt-0.5">
                Pola 4 Langkah (Context → Role → Action → Learning)
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {DELIVERY_RULES.structure.map((s) => (
                <div
                  key={s.step}
                  className="rounded-xl border border-[var(--hairline)] bg-[var(--paper)]/70 p-3.5 space-y-1.5"
                >
                  <p className="font-mono text-xs font-semibold text-[var(--accent)]">
                    {s.step}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Do's and Don'ts */}
          <section className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#1f6e4a]/30 bg-[var(--surface)] p-5 space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#1f6e4a] dark:text-[#34a874] font-semibold">
                Gaya Menjawab yang Baik (Do)
              </p>
              <ul className="space-y-2">
                {DELIVERY_RULES.dos.map((d, i) => (
                  <li key={i} className="text-xs sm:text-sm text-[var(--ink)] flex items-start gap-2 leading-relaxed">
                    <Check className="w-4 h-4 text-[#1f6e4a] dark:text-[#34a874] shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#c84b28]/30 bg-[var(--surface)] p-5 space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                Hal yang Harus Dihindari (Don&apos;t)
              </p>
              <ul className="space-y-2">
                {DELIVERY_RULES.donts.map((d, i) => (
                  <li key={i} className="text-xs sm:text-sm text-[var(--ink)] flex items-start gap-2 leading-relaxed">
                    <X className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
