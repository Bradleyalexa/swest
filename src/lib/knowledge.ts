import rawData from "@/data/knowledge.json";
import { CATEGORIES, CATEGORY_MAP, CLUSTERS, CLUSTER_MAP } from "@/data/categories";
import { EngineerLevel, KnowledgeItem } from "@/data/types";

export const KNOWLEDGE_ITEMS: KnowledgeItem[] = rawData as KnowledgeItem[];
export const STANDARD_ITEMS: KnowledgeItem[] = KNOWLEDGE_ITEMS.filter(
  (item) => item.level !== "Advanced"
);
export const ADVANCED_ITEMS: KnowledgeItem[] = KNOWLEDGE_ITEMS.filter(
  (item) => item.level === "Advanced"
);

export { CATEGORIES, CATEGORY_MAP, CLUSTERS, CLUSTER_MAP };

export function matchesScope(item: KnowledgeItem, scope: string): boolean {
  if (scope === "all") return true;
  if (scope.startsWith("cluster:")) {
    const clusterId = scope.slice("cluster:".length);
    return CATEGORY_MAP[item.categoryId]?.clusterId === clusterId;
  }
  return item.categoryId === scope;
}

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
  const isAdvanced = params.level === "Advanced";
  const basePool = isAdvanced ? ADVANCED_ITEMS : STANDARD_ITEMS;

  let pool = basePool.filter((item) => {
    if (!matchesScope(item, params.categoryId)) {
      return false;
    }
    if (!isAdvanced && params.level !== "All" && item.level !== params.level) {
      return false;
    }
    return true;
  });

  if (pool.length === 0) pool = [...basePool];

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
    // Keep distractors in the same tier (Advanced vs Standard) so options match depth
    const sameCat = basePool.filter(
      (other) =>
        other.id !== item.id &&
        other.categoryId === item.categoryId &&
        other.shortAnswer !== item.shortAnswer
    );
    const otherCat = basePool.filter(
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
  const isAdvanced = params.level === "Advanced";
  const basePool = isAdvanced ? ADVANCED_ITEMS : STANDARD_ITEMS;

  let pool = basePool.filter((item) => {
    if (!matchesScope(item, params.categoryId)) {
      return false;
    }
    if (!isAdvanced && params.level !== "All" && item.level !== params.level) {
      return false;
    }
    return true;
  });

  if (pool.length < 4) pool = [...basePool];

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
      return "bg-[#eef5f0] text-[#1f5e42] border-[#cde2d4] dark:bg-[#172820] dark:text-[#6cc49a] dark:border-[#244234]";
    case "Mid":
      return "bg-[#f1f0ec] text-[#3f3d38] border-[#dcd9d0] dark:bg-[#232220] dark:text-[#cfccc4] dark:border-[#363430]";
    case "Senior":
      return "bg-[#fdf2ec] text-[#9e391b] border-[#f4d2c3] dark:bg-[#2d1c16] dark:text-[#ee896a] dark:border-[#4a2b20]";
    case "Staff":
      return "bg-[#161614] text-[#f8f7f4] border-[#161614] dark:bg-[#f2f0eb] dark:text-[#111110] dark:border-[#f2f0eb]";
    case "Advanced":
      return "bg-[#c84b28] text-white border-[#c84b28] dark:bg-[#e06543] dark:text-[#111110] dark:border-[#e06543]";
  }
}
