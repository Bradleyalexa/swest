"use client";

import { Suspense, useEffect, useMemo, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  EyeOff,
  LayoutGrid,
  Layers,
  Lightbulb,
  RotateCw,
  Search,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import {
  CATEGORIES,
  CATEGORY_MAP,
  KNOWLEDGE_ITEMS,
  getLevelBadgeClasses,
  shuffleArray,
} from "@/lib/knowledge";
import { EngineerLevel, KnowledgeItem } from "@/data/types";
import { LEVELS } from "@/data/categories";

type StatusFilter = "all" | "unseen" | "seen" | "bookmarked";
type ViewMode = "deck" | "grid";

function CardsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";

  const {
    progress,
    hydrated,
    isSeen,
    markSeen,
    toggleSeen,
    isBookmarked,
    toggleBookmark,
  } = useStudy();

  const [viewMode, setViewMode] = useState<ViewMode>("deck");
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedLevel, setSelectedLevel] = useState<EngineerLevel | "All">("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [shuffledOrder, setShuffledOrder] = useState<number[] | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const filteredItems = useMemo<KnowledgeItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = KNOWLEDGE_ITEMS.filter((item) => {
      if (selectedCategory !== "all" && item.categoryId !== selectedCategory) {
        return false;
      }
      if (selectedLevel !== "All" && item.level !== selectedLevel) {
        return false;
      }
      if (hydrated) {
        if (statusFilter === "seen" && !progress.seenIds.includes(item.id)) {
          return false;
        }
        if (statusFilter === "unseen" && progress.seenIds.includes(item.id)) {
          return false;
        }
        if (
          statusFilter === "bookmarked" &&
          !progress.bookmarkedIds.includes(item.id)
        ) {
          return false;
        }
      }
      if (q) {
        const hay =
          `${item.question} ${item.answer} ${item.shortAnswer} ${item.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (shuffledOrder) {
      const orderMap = new Map(shuffledOrder.map((id, idx) => [id, idx]));
      return [...list].sort(
        (a, b) => (orderMap.get(a.id) ?? 9999) - (orderMap.get(b.id) ?? 9999)
      );
    }
    return list;
  }, [
    selectedCategory,
    selectedLevel,
    statusFilter,
    searchQuery,
    hydrated,
    progress.seenIds,
    progress.bookmarkedIds,
    shuffledOrder,
  ]);

  const safeIndex =
    filteredItems.length > 0
      ? Math.min(currentIndex, filteredItems.length - 1)
      : 0;
  const activeCard = filteredItems[safeIndex] ?? null;

  const handleFlip = useCallback(() => {
    if (!activeCard) return;
    setIsFlipped((prev) => {
      const next = !prev;
      if (next) {
        markSeen(activeCard.id);
      }
      return next;
    });
  }, [activeCard, markSeen]);

  const handleNext = useCallback(() => {
    if (filteredItems.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredItems.length);
  }, [filteredItems.length]);

  const handlePrev = useCallback(() => {
    if (filteredItems.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) =>
      prev - 1 < 0 ? filteredItems.length - 1 : prev - 1
    );
  }, [filteredItems.length]);

  const handleShuffle = () => {
    setIsFlipped(false);
    setCurrentIndex(0);
    setShuffledOrder(shuffleArray(KNOWLEDGE_ITEMS.map((i) => i.id)));
  };

  // Keyboard shortcuts in Deck Mode
  useEffect(() => {
    if (viewMode !== "deck") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        handleFlip();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key.toLowerCase() === "s" && activeCard) {
        e.preventDefault();
        toggleSeen(activeCard.id);
      } else if (e.key.toLowerCase() === "b" && activeCard) {
        e.preventDefault();
        toggleBookmark(activeCard.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, handleFlip, handleNext, handlePrev, activeCard, toggleSeen, toggleBookmark]);

  const seenInFilter = useMemo(() => {
    if (!hydrated) return 0;
    return filteredItems.filter((i) => progress.seenIds.includes(i.id)).length;
  }, [filteredItems, hydrated, progress.seenIds]);

  const openCardInDeck = (index: number) => {
    setCurrentIndex(index);
    setIsFlipped(false);
    setViewMode("deck");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Knowledge Cards
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Klik kartu untuk membalik dan melihat jawaban + analogi simpel. Status{" "}
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Seen
            </span>{" "}
            /{" "}
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              Not Seen
            </span>{" "}
            otomatis tercatat sebagai info belajarmu.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200/80 dark:border-slate-800">
            <button
              onClick={() => setViewMode("deck")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewMode === "deck"
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Focus Deck
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Semua Kartu
            </button>
          </div>

          <button
            onClick={handleShuffle}
            title="Acak urutan kartu"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Acak
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              placeholder="Cari konsep (mis. GIL, ACID, Kafka)..."
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            <option value="all">Semua Topik (11 Jalur)</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                Part {cat.part}: {cat.title}
              </option>
            ))}
          </select>

          {/* Level */}
          <select
            value={selectedLevel}
            onChange={(e) => {
              setSelectedLevel(e.target.value as EngineerLevel | "All");
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            <option value="All">Semua Level (Junior–Staff)</option>
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                Level: {lvl}
              </option>
            ))}
          </select>

          {/* Seen / Not Seen Status Filter */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "unseen", label: "Not Seen" },
                { id: "seen", label: "Seen" },
                { id: "bookmarked", label: "Saved" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setStatusFilter(tab.id);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`flex-1 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              Menampilkan{" "}
              <strong className="text-slate-800 dark:text-slate-200">
                {filteredItems.length}
              </strong>{" "}
              kartu
            </span>
            {hydrated && filteredItems.length > 0 && (
              <>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> {seenInFilter} Seen
                </span>
                <span className="text-slate-500 dark:text-slate-400 font-medium inline-flex items-center gap-1">
                  <EyeOff className="w-3.5 h-3.5" />{" "}
                  {filteredItems.length - seenInFilter} Not Seen
                </span>
              </>
            )}
          </div>
          {viewMode === "deck" && (
            <span className="hidden sm:inline text-[11px]">
              Shortcuts: <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Space</kbd> balik •{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">←/→</kbd> pindah •{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">S</kbd> toggle seen
            </span>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3 bg-white dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
            Tidak ada kartu yang cocok dengan filter ini.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("all");
              setSelectedLevel("All");
              setStatusFilter("all");
              setSearchQuery("");
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : viewMode === "deck" && activeCard ? (
        /* FOCUS DECK MODE */
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Progress Bar */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
              Kartu {safeIndex + 1} / {filteredItems.length}
            </span>
            <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{
                  width: `${((safeIndex + 1) / filteredItems.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Interactive Card */}
          <div
            onClick={handleFlip}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleFlip();
            }}
            className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden"
          >
            {/* Card Top Metadata Bar */}
            <div
              className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-950/40"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-400">
                  #{activeCard.id}
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60">
                  {CATEGORY_MAP[activeCard.categoryId]?.shortTitle}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getLevelBadgeClasses(
                    activeCard.level
                  )}`}
                >
                  {activeCard.level}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Seen / Not Seen Info Badge + Manual Toggle */}
                <button
                  onClick={() => toggleSeen(activeCard.id)}
                  title="Klik untuk ubah status Seen / Not Seen"
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                    hydrated && isSeen(activeCard.id)
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60"
                      : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
                  }`}
                >
                  {hydrated && isSeen(activeCard.id) ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Seen</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Not Seen</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => toggleBookmark(activeCard.id)}
                  title="Simpan kartu ini"
                  className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                    hydrated && isBookmarked(activeCard.id)
                      ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800/60"
                      : "bg-white dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-600"
                  }`}
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      hydrated && isBookmarked(activeCard.id) ? "fill-current" : ""
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Card Body: Front (Question) vs Back (Answer + Analogy) */}
            {!isFlipped ? (
              <div className="p-8 sm:p-12 min-h-[300px] flex flex-col items-center justify-center text-center space-y-6">
                <span className="text-[11px] uppercase tracking-widest font-bold text-indigo-500 dark:text-indigo-400">
                  Pertanyaan
                </span>
                <h2 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-snug max-w-xl">
                  {activeCard.question}
                </h2>
                <div className="pt-2 inline-flex items-center gap-2 text-xs font-medium text-slate-400 dark:text-slate-500">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Klik kartu atau tekan Spasi untuk melihat jawaban</span>
                </div>
              </div>
            ) : (
              <div className="p-6 sm:p-8 min-h-[300px] space-y-5 animate-in fade-in duration-200">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] uppercase tracking-widest font-bold text-emerald-600 dark:text-emerald-400">
                      Jawaban & Pembahasan
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                      {activeCard.question}
                    </h3>
                  </div>
                </div>

                {/* TL;DR Pill */}
                <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Inti Singkat (TL;DR)</span>
                  </div>
                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                    {activeCard.shortAnswer}
                  </p>
                </div>

                {/* Full Explanation */}
                {activeCard.answer && activeCard.answer !== activeCard.shortAnswer && (
                  <div className="space-y-2 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {activeCard.answer}
                  </div>
                )}

                {/* Bullet Points */}
                {activeCard.bulletPoints && activeCard.bulletPoints.length > 0 && (
                  <ul className="space-y-1.5 pl-1">
                    {activeCard.bulletPoints.map((bp, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
                        <span>{bp}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Code Snippet */}
                {activeCard.codeSnippet && (
                  <div
                    className="rounded-2xl bg-slate-900 text-slate-100 p-4 overflow-x-auto border border-slate-800"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 mb-2 uppercase">
                      <Code2 className="w-3.5 h-3.5" />
                      <span>{activeCard.codeLang || "code"}</span>
                    </div>
                    <pre className="text-xs sm:text-sm font-mono leading-relaxed">
                      <code>{activeCard.codeSnippet}</code>
                    </pre>
                  </div>
                )}

                {/* Easy Analogy */}
                <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>Cara Mudah Mengingat / Analogi</span>
                  </div>
                  <p className="text-sm text-amber-950 dark:text-amber-200 leading-relaxed">
                    {activeCard.analogy}
                  </p>
                </div>

                <p className="text-center text-xs text-slate-400 pt-1">
                  Klik kartu lagi untuk kembali ke pertanyaan
                </p>
              </div>
            )}
          </div>

          {/* Deck Navigation Controls */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              onClick={handlePrev}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelumnya
            </button>

            <button
              onClick={handleFlip}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              {isFlipped ? "Lihat Pertanyaan" : "Balik Kartu"}
            </button>

            <button
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              Berikutnya
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* GRID EXPLORER MODE */
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item, idx) => {
            const seen = hydrated && isSeen(item.id);
            const saved = hydrated && isBookmarked(item.id);
            const cat = CATEGORY_MAP[item.categoryId];

            return (
              <div
                key={item.id}
                onClick={() => openCardInDeck(idx)}
                className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono font-bold text-slate-400">
                        #{item.id}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getLevelBadgeClasses(
                          item.level
                        )}`}
                      >
                        {item.level}
                      </span>
                    </div>

                    {/* Seen / Not Seen pill */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSeen(item.id);
                      }}
                      title="Toggle status Seen / Not Seen"
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border transition-colors cursor-pointer ${
                        seen
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60"
                          : "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                      }`}
                    >
                      {seen ? (
                        <>
                          <Eye className="w-3 h-3" /> Seen
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" /> Not Seen
                        </>
                      )}
                    </button>
                  </div>

                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                    {item.question}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {item.shortAnswer}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px]">
                  <span className="font-medium text-slate-500 dark:text-slate-400 truncate">
                    {cat?.shortTitle}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {saved && (
                      <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    )}
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      Buka →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function CardsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-slate-500">
          Memuat Knowledge Cards...
        </div>
      }
    >
      <CardsContent />
    </Suspense>
  );
}
