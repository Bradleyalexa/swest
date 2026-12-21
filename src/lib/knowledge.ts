import rawData from "@/data/knowledge.json";
import { CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import { EngineerLevel, KnowledgeItem } from "@/data/types";

export const KNOWLEDGE_ITEMS: KnowledgeItem[] = rawData as KnowledgeItem[];

export { CATEGORIES, CATEGORY_MAP };

export interface RankInfo {
  title: string;
  minXp: number;
  nextXp: number | null;
  badgeColor: string;
}

export const RANKS: RankInfo[] = [
  { title: "Intern Engineer", minXp: 0, nextXp: 150, badgeColor: "slate" },
  { title: "Junior SWE", minXp: 150, nextXp: 450, badgeColor: "sky" },
  { title: "Mid-Level SWE", minXp: 450, nextXp: 1000, badgeColor: "indigo" },
  { title: "Senior SWE", minXp: 1000, nextXp: 2000, badgeColor: "violet" },
  { title: "Staff Engineer", minXp: 2000, nextXp: 3500, badgeColor: "amber" },
  { title: "Principal Architect", minXp: 3500, nextXp: null, badgeColor: "emerald" },
];

export function getRankForXp(xp: number): RankInfo {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXp) current = r;
  }
  return current;
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface QuizQuestion {
  item: KnowledgeItem;
  options: { text: string; isCorrect: boolean; sourceId: number }[];
}

export function generateQuizSession(params: {
  categoryId: string;
  level: EngineerLevel | "All";
  count: number;
  prioritizeUnseen: boolean;
  seenIds: number[];
}): QuizQuestion[] {
  const seenSet = new Set(params.seenIds);

  let pool = KNOWLEDGE_ITEMS.filter((item) => {
    if (params.categoryId !== "all" && item.categoryId !== params.categoryId) {
      return false;
    }
    if (params.level !== "All" && item.level !== params.level) {
      return false;
    }
    return true;
  });

  if (pool.length === 0) pool = [...KNOWLEDGE_ITEMS];

  let ordered: KnowledgeItem[];
  if (params.prioritizeUnseen) {
    const unseen = shuffleArray(pool.filter((i) => !seenSet.has(i.id)));
    const seen = shuffleArray(pool.filter((i) => seenSet.has(i.id)));
    ordered = [...unseen, ...seen];
  } else {
    ordered = shuffleArray(pool);
  }

  const selected = ordered.slice(0, Math.min(params.count, ordered.length));

  return selected.map((item) => {
    // Prefer distractors from the same category first so options are realistic and challenging
    const sameCat = KNOWLEDGE_ITEMS.filter(
      (other) =>
        other.id !== item.id &&
        other.categoryId === item.categoryId &&
        other.shortAnswer !== item.shortAnswer
    );
    const otherCat = KNOWLEDGE_ITEMS.filter(
      (other) =>
        other.id !== item.id &&
        other.categoryId !== item.categoryId &&
        other.shortAnswer !== item.shortAnswer
    );

    const distractors = [
      ...shuffleArray(sameCat).slice(0, 3),
      ...shuffleArray(otherCat),
    ].slice(0, 3);

    const options = shuffleArray([
      { text: item.shortAnswer, isCorrect: true, sourceId: item.id },
      ...distractors.map((d) => ({
        text: d.shortAnswer,
        isCorrect: false,
        sourceId: d.id,
      })),
    ]);

    return { item, options };
  });
}

export function generateBalancedTriviaDeck(params: {
  categoryId: string;
  level: EngineerLevel | "All";
}): KnowledgeItem[] {
  let pool = KNOWLEDGE_ITEMS.filter((item) => {
    if (params.categoryId !== "all" && item.categoryId !== params.categoryId) {
      return false;
    }
    if (params.level !== "All" && item.level !== params.level) {
      return false;
    }
    return true;
  });

  if (pool.length < 6) pool = [...KNOWLEDGE_ITEMS];

  const trueItems = shuffleArray(pool.filter((i) => i.trivia.isTrue));
  const falseItems = shuffleArray(pool.filter((i) => !i.trivia.isTrue));

  // Interleave ~50/50 True and False for engaging gameplay
  const deck: KnowledgeItem[] = [];
  const maxPairs = Math.max(trueItems.length, falseItems.length);
  for (let i = 0; i < maxPairs; i++) {
    if (i < falseItems.length) deck.push(falseItems[i]);
    if (i < trueItems.length) deck.push(trueItems[i]);
  }
  return shuffleArray(deck.slice(0, Math.min(deck.length, 60)));
}

export function getLevelBadgeClasses(level: EngineerLevel): string {
  switch (level) {
    case "Junior":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60";
    case "Mid":
      return "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60";
    case "Senior":
      return "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/60";
    case "Staff":
      return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60";
  }
}
