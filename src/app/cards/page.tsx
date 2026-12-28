"use client";

import { Suspense, useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  EyeOff,
  LayoutGrid,
  Layers,
  RotateCw,
  Search,
  Shuffle,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import {
  ADVANCED_ITEMS,
  CATEGORIES,
  CATEGORY_MAP,
  CLUSTERS,
  KNOWLEDGE_ITEMS,
  LEVEL_TIERS,
  STANDARD_ITEMS,
  getCardPriority,
  getLevelBadgeClasses,
  getLevelTier,
  shuffleArray,
} from "@/lib/knowledge";
import {
  CardPriority,
  EngineerLevel,
  KnowledgeItem,
  LevelTier,
} from "@/data/types";
import { LEVELS } from "@/data/categories";

type StatusFilter = "all" | "unseen" | "seen" | "bookmarked";
type ViewMode = "deck" | "grid";

function CardsContent() {
  const searchParams = useSearchParams();
  const initialCluster = searchParams.get("cluster") || "all";
  const initialCategory = searchParams.get("category") || "all";
  const initialCardIdParam = searchParams.get("card");
  const initialLevelParam = searchParams.get("level");
  const initialLevel: EngineerLevel | "All" =
    initialLevelParam &&
    (LEVELS as readonly string[]).includes(initialLevelParam)
      ? (initialLevelParam as EngineerLevel)
      : "All";

  const {
    progress,
    hydrated,
    isSeen,
    markSeen,
    toggleSeen,
    isBookmarked,
    toggleBookmark,
    clearSeen,
  } = useStudy();

  const [confirmClearSeen, setConfirmClearSeen] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>("deck");
  const [selectedCluster, setSelectedCluster] = useState<string>(initialCluster);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedLevel, setSelectedLevel] = useState<EngineerLevel | "All">(initialLevel);
  const [selectedTier, setSelectedTier] = useState<LevelTier | "all">("all");
  const [selectedPriority, setSelectedPriority] = useState<CardPriority | "all">("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [shuffledOrder, setShuffledOrder] = useState<number[] | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const [currentIndex, setCurrentIndex] = useState(() => {
    if (!initialCardIdParam) return 0;
    const targetId = parseInt(initialCardIdParam, 10);
    const pool = initialLevel === "Advanced" ? ADVANCED_ITEMS : STANDARD_ITEMS;
    const idx = pool.findIndex((i) => i.id === targetId);
    return idx >= 0 ? idx : 0;
  });
  const [isFlipped, setIsFlipped] = useState(false);

  // Sync deep-link ?card= or ?level= when navigating from Global Quick Search while already on /cards
  useEffect(() => {
    if (!initialCardIdParam) return;
    const targetId = parseInt(initialCardIdParam, 10);
    queueMicrotask(() => {
      const isAdv = ADVANCED_ITEMS.some((i) => i.id === targetId);
      const nextLevel: EngineerLevel | "All" = isAdv ? "Advanced" : "All";
      setSelectedLevel(nextLevel);
      setSelectedCluster("all");
      setSelectedCategory("all");
      setStatusFilter("all");
      setSearchQuery("");
      setShuffledOrder(null);
      const pool = isAdv ? ADVANCED_ITEMS : STANDARD_ITEMS;
      const idx = pool.findIndex((i) => i.id === targetId);
      if (idx >= 0) {
        setCurrentIndex(idx);
        setIsFlipped(false);
        setViewMode("deck");
      }
    });
  }, [initialCardIdParam]);

  // Touch swipe tracking for mobile deck
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const filteredItems = useMemo<KnowledgeItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    // Include all cards (including Advanced) when filtering by Advance/Senior tier, Extended section, or explicit Advanced level
    const includeAdvanced =
      selectedLevel === "Advanced" ||
      selectedTier === "advanced" ||
      selectedPriority === "extended" ||
      viewMode === "grid";
    const sourcePool =
      selectedLevel === "Advanced"
        ? ADVANCED_ITEMS
        : includeAdvanced
        ? KNOWLEDGE_ITEMS
        : STANDARD_ITEMS;

    const list = sourcePool.filter((item) => {
      if (
        selectedCluster !== "all" &&
        CATEGORY_MAP[item.categoryId]?.clusterId !== selectedCluster
      ) {
        return false;
      }
      if (selectedCategory !== "all" && item.categoryId !== selectedCategory) {
        return false;
      }
      if (
        selectedLevel !== "All" &&
        selectedLevel !== "Advanced" &&
        item.level !== selectedLevel
      ) {
        return false;
      }
      if (selectedTier !== "all" && getLevelTier(item.level) !== selectedTier) {
        return false;
      }
      if (
        selectedPriority !== "all" &&
        getCardPriority(item) !== selectedPriority
      ) {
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
        const tokens = q.split(/\s+/).filter(Boolean);
        const hay =
          `${item.question} ${item.answer} ${item.shortAnswer} ${item.analogy} ${item.codeSnippet ?? ""} ${item.tags.join(" ")}`.toLowerCase();
        if (!tokens.every((t) => hay.includes(t))) return false;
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
    selectedCluster,
    selectedCategory,
    selectedLevel,
    selectedTier,
    selectedPriority,
    viewMode,
    statusFilter,
    searchQuery,
    hydrated,
    progress.seenIds,
    progress.bookmarkedIds,
    shuffledOrder,
  ]);

  // Group filtered items by Level Tier (Junior -> Intermediate -> Advance/Senior),
  // and inside each tier into 2 clear sections: General / Must Know vs Extended / Good to Know
  const groupedByLevelAndSection = useMemo(() => {
    return LEVEL_TIERS.map((tier) => {
      const mustKnow: { item: KnowledgeItem; flatIndex: number }[] = [];
      const extended: { item: KnowledgeItem; flatIndex: number }[] = [];

      filteredItems.forEach((item, flatIndex) => {
        if (getLevelTier(item.level) !== tier.id) return;
        if (getCardPriority(item) === "must-know") {
          mustKnow.push({ item, flatIndex });
        } else {
          extended.push({ item, flatIndex });
        }
      });

      return {
        tier,
        total: mustKnow.length + extended.length,
        sections: [
          {
            key: `${tier.id}-must-know`,
            priority: "must-know" as CardPriority,
            title: "General / Must Know",
            subtitle: "Materi inti yang wajib dikuasai di level ini",
            entries: mustKnow,
          },
          {
            key: `${tier.id}-extended`,
            priority: "extended" as CardPriority,
            title: "Extended / Good to Know",
            subtitle: "Materi tambahan & pendalaman (opsional tapi nilai plus)",
            entries: extended,
          },
        ].filter((s) => s.entries.length > 0),
      };
    }).filter((g) => g.total > 0);
  }, [filteredItems]);

  const toggleGroupCollapse = (catId: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const safeIndex =
    filteredItems.length > 0
      ? Math.min(currentIndex, filteredItems.length - 1)
      : 0;
  const activeCard = filteredItems[safeIndex] ?? null;

  const activeFilterCount =
    (selectedCluster !== "all" ? 1 : 0) +
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedLevel !== "All" ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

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

  // Touch swipe handlers (deliberate horizontal swipe = next/prev; never hijack scrollable code blocks)
  const onTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-no-swipe="true"], pre, code')) {
      touchStartX.current = null;
      touchStartY.current = null;
      return;
    }
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 110 && Math.abs(dx) > Math.abs(dy) * 2.2) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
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
    <div className="space-y-4 sm:space-y-6">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl text-[var(--ink)]">
            Knowledge Cards
          </h1>
          <p className="hidden sm:block text-xs text-[var(--ink-muted)] mt-0.5">
            Klik kartu untuk membalik. Status Seen / Not Seen tercatat otomatis sebagai info belajar.
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className={`md:hidden inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              mobileFiltersOpen || activeFilterCount > 0
                ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)]"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="font-mono text-[10px] font-bold">
                ({activeFilterCount})
              </span>
            )}
          </button>

          {/* Deck / Grid Switcher */}
          <div className="inline-flex rounded-lg bg-[var(--surface-muted)] p-0.5 border border-[var(--hairline)]">
            <button
              onClick={() => setViewMode("deck")}
              aria-label="Mode Deck"
              className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "deck"
                  ? "bg-[var(--surface)] text-[var(--ink)] shadow-2xs"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Deck</span>
            </button>
            <button
              onClick={() => setViewMode("grid")}
              aria-label="Mode Daftar"
              className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[var(--surface)] text-[var(--ink)] shadow-2xs"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Index</span>
            </button>
          </div>

          <button
            onClick={handleShuffle}
            title="Acak urutan kartu"
            aria-label="Acak kartu"
            className="h-9 w-9 sm:w-auto sm:px-3 rounded-lg border border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--ink-muted)] text-xs font-medium text-[var(--ink)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Acak</span>
          </button>
        </div>
      </div>

      {/* Always-Visible Keyword Search Bar (Mobile & Desktop) */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentIndex(0);
            setIsFlipped(false);
          }}
          placeholder="Cari card by keyword (mis. deep copy, GIL, CSV, TCP, Kafka)..."
          className="w-full h-11 pl-10 pr-10 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink)]"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            aria-label="Hapus pencarian"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Cluster Pill Strip — 1-tap domain grouping */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          onClick={() => {
            setSelectedCluster("all");
            setSelectedCategory("all");
            setCurrentIndex(0);
            setIsFlipped(false);
          }}
          className={`h-8 px-3 rounded-lg font-mono text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${
            selectedCluster === "all" && selectedCategory === "all"
              ? "bg-[var(--surface-muted)] text-[var(--ink)] border-[var(--ink)]"
              : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
          }`}
        >
          Semua Cluster
        </button>
        {CLUSTERS.map((cluster) => {
          const active = selectedCluster === cluster.id;
          return (
            <button
              key={cluster.id}
              onClick={() => {
                setSelectedCluster(active ? "all" : cluster.id);
                setSelectedCategory("all");
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`h-8 px-3 rounded-lg font-mono text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${
                active
                  ? "bg-[var(--surface-muted)] text-[var(--ink)] border-[var(--ink)]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
              }`}
            >
              {String(cluster.order).padStart(2, "0")} {cluster.shortTitle}
            </button>
          );
        })}
      </div>

      {/* Level Tier (Junior / Intermediate / Advance) + Section (Must Know / Extended) Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl border border-[var(--hairline)] bg-[var(--surface)]">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] px-1 shrink-0">
            Level:
          </span>
          <button
            onClick={() => {
              setSelectedTier("all");
              setSelectedLevel("All");
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`h-7 px-2.5 rounded-md font-mono text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${
              selectedTier === "all" && selectedLevel === "All"
                ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                : "bg-[var(--paper)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
            }`}
          >
            Semua
          </button>
          {LEVEL_TIERS.map((tier) => {
            const active = selectedTier === tier.id;
            return (
              <button
                key={tier.id}
                onClick={() => {
                  setSelectedTier(active ? "all" : tier.id);
                  setSelectedLevel("All");
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`h-7 px-2.5 rounded-md font-mono text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${
                  active
                    ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                    : "bg-[var(--paper)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
                }`}
              >
                {tier.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1.5 sm:pt-0 border-t sm:border-t-0 border-[var(--hairline)]">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] px-1 shrink-0">
            Section:
          </span>
          {(
            [
              { id: "all", label: "Semua" },
              { id: "must-know", label: "General / Must Know" },
              { id: "extended", label: "Extended / Good to Know" },
            ] as const
          ).map((sec) => {
            const active = selectedPriority === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => {
                  setSelectedPriority(sec.id);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`h-7 px-2.5 rounded-md font-mono text-[10px] font-semibold border transition-colors cursor-pointer shrink-0 ${
                  active
                    ? sec.id === "must-know"
                      ? "bg-[#1f5e42] text-white border-[#1f5e42] dark:bg-[#2a7a56] dark:border-[#2a7a56]"
                      : sec.id === "extended"
                      ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                      : "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                    : "bg-[var(--paper)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick One-Thumb Status Pills + Explicit Advanced Opt-in Toggle */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto no-scrollbar pb-0.5">
        <div className="flex items-center gap-1.5 shrink-0">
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
              className={`h-8 px-3 rounded-full text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
                statusFilter === tab.id
                  ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}

          <span className="h-4 w-px bg-[var(--hairline)] mx-0.5 shrink-0" />

          <button
            onClick={() => {
              setSelectedLevel((prev) => (prev === "Advanced" ? "All" : "Advanced"));
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`h-8 px-3 rounded-full font-mono text-[11px] font-semibold border transition-colors cursor-pointer shrink-0 ${
              selectedLevel === "Advanced"
                ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                : "bg-[var(--surface)] text-[var(--accent)] border-[var(--accent)]/40 hover:border-[var(--accent)]"
            }`}
          >
            {selectedLevel === "Advanced"
              ? `Advanced: ON (${ADVANCED_ITEMS.length})`
              : `Advanced (${ADVANCED_ITEMS.length})`}
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] text-[var(--ink-muted)] shrink-0 tabular-nums">
          <span>{filteredItems.length} kartu</span>
          {hydrated && filteredItems.length > 0 && (
            <>
              <span className="text-[#1f6e4a] dark:text-[#34a874]">
                {seenInFilter} seen
              </span>
              <span>{filteredItems.length - seenInFilter} not seen</span>
            </>
          )}
          {hydrated && progress.seenIds.length > 0 && (
            confirmClearSeen ? (
              <span className="inline-flex items-center gap-1.5 pl-1 border-l border-[var(--hairline)]">
                <button
                  onClick={() => {
                    clearSeen();
                    setConfirmClearSeen(false);
                  }}
                  className="px-2 py-0.5 rounded bg-[#b91c1c] text-white font-semibold cursor-pointer"
                >
                  Clear Seen?
                </button>
                <button
                  onClick={() => setConfirmClearSeen(false)}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Batal
                </button>
              </span>
            ) : (
              <button
                onClick={() => setConfirmClearSeen(true)}
                className="pl-2 border-l border-[var(--hairline)] text-[var(--ink-muted)] hover:text-[#b91c1c] transition-colors cursor-pointer"
              >
                Clear Seen
              </button>
            )
          )}
        </div>
      </div>

      {/* Collapsible Filter Controls (always open on md+, collapsible on mobile) */}
      <div
        className={`${
          mobileFiltersOpen ? "block" : "hidden md:block"
        } rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-3.5 sm:p-4`}
      >
        <div className="grid sm:grid-cols-2 gap-2.5">
          <select
            value={selectedCategory}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedCategory(val);
              if (val !== "all") {
                const c = CATEGORY_MAP[val];
                if (c) setSelectedCluster(c.clusterId);
              }
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className="w-full h-10 px-3 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
          >
            <option value="all">Semua Topik ({CATEGORIES.length} Jalur)</option>
            {CLUSTERS.map((cluster) => {
              const cats = CATEGORIES.filter((c) => c.clusterId === cluster.id);
              return (
                <optgroup
                  key={cluster.id}
                  label={`Cluster ${cluster.order}: ${cluster.title}`}
                >
                  {cats.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {String(cat.part).padStart(2, "0")} — {cat.title}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>

          <select
            value={selectedLevel}
            onChange={(e) => {
              setSelectedLevel(e.target.value as EngineerLevel | "All");
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className="w-full h-10 px-3 rounded-lg border border-[var(--hairline)] bg-[var(--paper)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
          >
            <option value="All">Standard (Junior–Staff)</option>
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl === "Advanced"
                  ? `Advanced Deep-Dive (${ADVANCED_ITEMS.length})`
                  : `Level: ${lvl}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--hairline)] p-10 text-center space-y-3 bg-[var(--surface)]">
          <p className="text-sm font-medium text-[var(--ink)]">
            Tidak ada kartu yang cocok dengan filter ini.
          </p>
          <button
            onClick={() => {
              setSelectedCluster("all");
              setSelectedCategory("all");
              setSelectedLevel("All");
              setStatusFilter("all");
              setSearchQuery("");
            }}
            className="px-4 py-2 rounded-lg bg-[var(--ink)] text-[var(--paper)] text-xs font-mono uppercase tracking-wider font-semibold cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : viewMode === "deck" && activeCard ? (
        /* FOCUS DECK MODE */
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Minimal Progress Hairline */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)] shrink-0">
              {String(safeIndex + 1).padStart(3, "0")} /{" "}
              {String(filteredItems.length).padStart(3, "0")}
            </span>
            <div className="flex-1 h-[3px] rounded-full bg-[var(--surface-muted)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-300"
                style={{
                  width: `${((safeIndex + 1) / filteredItems.length) * 100}%`,
                }}
              />
            </div>
            <span className="sm:hidden font-mono text-[11px] tabular-nums text-[#1f6e4a] dark:text-[#34a874] shrink-0">
              {hydrated ? `${seenInFilter} seen` : ""}
            </span>
          </div>

          {/* Physical Index Card with Swipe */}
          <div
            onClick={handleFlip}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleFlip();
            }}
            className="card-stack rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] transition-all cursor-pointer overflow-hidden select-none"
          >
            {/* Card Header */}
            <div
              className="px-4 sm:px-6 py-3.5 border-b border-[var(--hairline)] flex flex-wrap items-center justify-between gap-2 bg-[var(--paper)]/60"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                  #{String(activeCard.id).padStart(3, "0")}
                </span>
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  {CATEGORY_MAP[activeCard.categoryId]?.shortTitle}
                </span>
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded border ${
                    getCardPriority(activeCard) === "must-know"
                      ? "bg-[#eef5f0] text-[#1f5e42] border-[#cde2d4] dark:bg-[#172820] dark:text-[#6cc49a] dark:border-[#244234]"
                      : "bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/30"
                  }`}
                >
                  {getCardPriority(activeCard) === "must-know"
                    ? "Must Know"
                    : "Extended"}
                </span>
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${getLevelBadgeClasses(
                    activeCard.level
                  )}`}
                >
                  {activeCard.level}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => toggleSeen(activeCard.id)}
                  title="Klik untuk ubah status Seen / Not Seen"
                  className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border font-mono text-[10px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                    hydrated && isSeen(activeCard.id)
                      ? "bg-[#eef5f0] text-[#1f5e42] border-[#cde2d4] dark:bg-[#172820] dark:text-[#6cc49a] dark:border-[#244234]"
                      : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
                  }`}
                >
                  {hydrated && isSeen(activeCard.id) ? (
                    <>
                      <Eye className="w-3 h-3" />
                      <span>Seen</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3 h-3" />
                      <span>Not Seen</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => toggleBookmark(activeCard.id)}
                  title="Simpan kartu ini"
                  aria-label="Simpan kartu"
                  className={`h-7 w-7 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                    hydrated && isBookmarked(activeCard.id)
                      ? "bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/30"
                      : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      hydrated && isBookmarked(activeCard.id) ? "fill-current" : ""
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Front / Back */}
            {!isFlipped ? (
              <div className="px-6 sm:px-10 py-12 sm:py-16 min-h-[290px] sm:min-h-[330px] flex flex-col items-center justify-center text-center space-y-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
                  Pertanyaan
                </span>
                <h2 className="font-editorial text-2xl sm:text-[32px] leading-[1.22] text-[var(--ink)] max-w-lg">
                  {activeCard.question}
                </h2>
                <p className="font-mono text-[11px] text-[var(--ink-muted)] pt-2">
                  Ketuk untuk membuka jawaban • Geser kiri/kanan untuk pindah
                </p>
              </div>
            ) : (
              <div className="p-5 sm:p-8 min-h-[290px] sm:min-h-[330px] space-y-5 select-text">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#1f6e4a] dark:text-[#34a874] font-semibold">
                    Pembahasan
                  </span>
                  <h3 className="font-editorial text-lg sm:text-xl text-[var(--ink)] mt-1 leading-snug">
                    {activeCard.question}
                  </h3>
                </div>

                {/* TL;DR */}
                <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-4">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] block mb-1">
                    Inti Singkat
                  </span>
                  <p className="text-sm sm:text-[15px] font-medium text-[var(--ink)] leading-relaxed">
                    {activeCard.shortAnswer}
                  </p>
                </div>

                {/* Detailed Answer */}
                {activeCard.answer && activeCard.answer !== activeCard.shortAnswer && (
                  <p className="text-sm sm:text-[15px] text-[var(--ink)]/90 leading-relaxed whitespace-pre-line">
                    {activeCard.answer}
                  </p>
                )}

                {/* Bullets */}
                {activeCard.bulletPoints && activeCard.bulletPoints.length > 0 && (
                  <ul className="space-y-1.5">
                    {activeCard.bulletPoints.map((bp, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-[var(--ink)]/90 leading-relaxed"
                      >
                        <span className="font-mono text-xs text-[var(--accent)] mt-0.5 shrink-0">
                          —
                        </span>
                        <span>{bp}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Code Snippet */}
                {activeCard.codeSnippet && (
                  <div
                    data-no-swipe="true"
                    className="rounded-xl bg-[#161614] text-[#f2f0eb] p-4 overflow-x-auto border border-[#2b2926]"
                    onClick={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#9a968c] mb-2 uppercase tracking-wider">
                      <Code2 className="w-3.5 h-3.5" />
                      <span>{activeCard.codeLang || "code"}</span>
                    </div>
                    <pre className="text-xs sm:text-[13px] font-mono leading-relaxed">
                      <code>{activeCard.codeSnippet}</code>
                    </pre>
                  </div>
                )}

                {/* Analogy */}
                <div className="rounded-lg bg-[var(--surface-muted)] border-l-2 border-[var(--accent)] px-4 py-3.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] block mb-1 font-semibold">
                    Analogi Simpel
                  </span>
                  <p className="text-sm text-[var(--ink)] leading-relaxed">
                    {activeCard.analogy}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Thumb-Friendly Controls (48px min height) */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <button
              onClick={handlePrev}
              className="min-h-[48px] rounded-xl border border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs sm:text-sm font-medium text-[var(--ink)] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>

            <button
              onClick={handleFlip}
              className="min-h-[48px] rounded-xl bg-[var(--ink)] text-[var(--paper)] hover:opacity-90 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
            >
              <RotateCw className="w-4 h-4" />
              <span>{isFlipped ? "Soal" : "Balik"}</span>
            </button>

            <button
              onClick={handleNext}
              className="min-h-[48px] rounded-xl border border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs sm:text-sm font-medium text-[var(--ink)] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <p className="hidden sm:block text-center font-mono text-[11px] text-[var(--ink-muted)]">
            Space balik • ←/→ pindah • S toggle seen • B simpan
          </p>
        </div>
      ) : (
        /* GROUPED INDEX EXPLORER MODE (2 Sections per Level: Must Know vs Extended) */
        <div className="space-y-6">
          {groupedByLevelAndSection.map(({ tier, total, sections }) => (
            <div key={tier.id} className="space-y-3">
              {/* Level Tier Heading */}
              <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[var(--hairline)]">
                <div>
                  <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)]">
                    Level {tier.label}
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {tier.description}
                  </p>
                </div>
                <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)] shrink-0">
                  {total} kartu
                </span>
              </div>

              {/* 2 Sections inside this Level: General / Must Know & Extended / Good to Know */}
              <div className="space-y-3.5">
                {sections.map((sec) => {
                  const isCollapsed = !!collapsedGroups[sec.key];
                  const secSeen = hydrated
                    ? sec.entries.filter((e) => isSeen(e.item.id)).length
                    : 0;
                  const isMustKnow = sec.priority === "must-know";

                  return (
                    <section
                      key={sec.key}
                      className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] overflow-hidden"
                    >
                      {/* Collapsible Section Header */}
                      <div className="px-4 sm:px-5 py-3 bg-[var(--paper)]/75 border-b border-[var(--hairline)] flex items-center justify-between gap-3">
                        <button
                          onClick={() => toggleGroupCollapse(sec.key)}
                          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer flex-1"
                        >
                          <ChevronDown
                            className={`w-4 h-4 text-[var(--ink-muted)] shrink-0 transition-transform ${
                              isCollapsed ? "-rotate-90" : ""
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`font-mono text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${
                                  isMustKnow
                                    ? "bg-[#eef5f0] text-[#1f5e42] border-[#cde2d4] dark:bg-[#172820] dark:text-[#6cc49a] dark:border-[#244234]"
                                    : "bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/30"
                                }`}
                              >
                                {sec.title}
                              </span>
                              <span className="text-xs text-[var(--ink-muted)] hidden sm:inline truncate">
                                {sec.subtitle}
                              </span>
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                            {hydrated
                              ? `${secSeen}/${sec.entries.length} seen`
                              : `${sec.entries.length}`}
                          </span>
                          <button
                            onClick={() => {
                              setSelectedTier(tier.id);
                              setSelectedPriority(sec.priority);
                              setSelectedLevel("All");
                              setCurrentIndex(0);
                              setIsFlipped(false);
                              setViewMode("deck");
                            }}
                            className="h-7 px-2.5 rounded-md border border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--ink)] font-mono text-[10px] uppercase tracking-wider font-semibold text-[var(--ink)] cursor-pointer"
                          >
                            Deck →
                          </button>
                        </div>
                      </div>

                      {/* Section Items */}
                      {!isCollapsed && (
                        <div className="divide-y divide-[var(--hairline)]">
                          {sec.entries.map(({ item, flatIndex }) => {
                            const seen = hydrated && isSeen(item.id);
                            const saved = hydrated && isBookmarked(item.id);

                            return (
                              <div
                                key={item.id}
                                onClick={() => openCardInDeck(flatIndex)}
                                className="group p-4 sm:px-5 hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer active:bg-[var(--surface-muted)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="space-y-1.5 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                                      #{String(item.id).padStart(3, "0")}
                                    </span>
                                    <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                                      {CATEGORY_MAP[item.categoryId]?.shortTitle}
                                    </span>
                                    <span
                                      className={`font-mono text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded border ${getLevelBadgeClasses(
                                        item.level
                                      )}`}
                                    >
                                      {item.level}
                                    </span>
                                    {saved && (
                                      <Bookmark className="w-3 h-3 text-[var(--accent)] fill-current" />
                                    )}
                                  </div>
                                  <h3 className="font-semibold text-sm sm:text-[15px] text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                                    {item.question}
                                  </h3>
                                  <p className="text-xs text-[var(--ink-muted)] line-clamp-1">
                                    {item.shortAnswer}
                                  </p>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleSeen(item.id);
                                    }}
                                    title="Toggle Seen / Not Seen"
                                    className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-md border font-mono text-[10px] uppercase tracking-wider font-semibold cursor-pointer ${
                                      seen
                                        ? "bg-[#eef5f0] text-[#1f5e42] border-[#cde2d4] dark:bg-[#172820] dark:text-[#6cc49a] dark:border-[#244234]"
                                        : "bg-[var(--paper)] text-[var(--ink-muted)] border-[var(--hairline)]"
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
                                  <ChevronRight className="w-4 h-4 text-[var(--ink-muted)] hidden sm:block" />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CardsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          Memuat deck...
        </div>
      }
    >
      <CardsContent />
    </Suspense>
  );
}
