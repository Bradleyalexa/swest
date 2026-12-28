import rawData from "@/data/knowledge.json";
import { CATEGORIES, CATEGORY_MAP, CLUSTERS, CLUSTER_MAP } from "@/data/categories";
import {
  CardPriority,
  EngineerLevel,
  KnowledgeItem,
  LevelTier,
} from "@/data/types";

export const KNOWLEDGE_ITEMS: KnowledgeItem[] = rawData as KnowledgeItem[];
export const STANDARD_ITEMS: KnowledgeItem[] = KNOWLEDGE_ITEMS.filter(
  (item) => item.level !== "Advanced"
);
export const ADVANCED_ITEMS: KnowledgeItem[] = KNOWLEDGE_ITEMS.filter(
  (item) => item.level === "Advanced"
);

export const LEVEL_TIERS: {
  id: LevelTier;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: "junior",
    label: "Junior",
    shortLabel: "Junior",
    description: "Fundamental wajib & pengenalan konsep inti SWE.",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    shortLabel: "Intermediate",
    description: "Konsep Mid-level produksi, SQL, API, caching, dan reliability.",
  },
  {
    id: "advanced",
    label: "Advance / Senior",
    shortLabel: "Advance / Senior",
    description: "System design skala besar, distributed systems, dan deep internals.",
  },
];

export function getLevelTier(level: EngineerLevel): LevelTier {
  if (level === "Junior") return "junior";
  if (level === "Mid") return "intermediate";
  return "advanced";
}

export function getCardPriority(item: KnowledgeItem): CardPriority {
  if (item.priority === "must-know" || item.priority === "extended") {
    return item.priority;
  }
  return item.level === "Advanced" || item.level === "Staff"
    ? "extended"
    : "must-know";
}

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
  prompt: string;
  promptQuote?: string;
  quizFormat: "identify-term" | "compare-xy" | "match-scenario";
  options: { text: string; isCorrect: boolean; sourceId: number }[];
}

function extractConceptTerm(question: string): string | null {
  const m = question.match(/^Apa itu\s+(.+?)\??$/i);
  if (!m) return null;
  let term = m[1].trim();
  // Strip trailing contextual phrases like "dalam Python", "pada database", "di Kafka"
  term = term
    .replace(/\s+(dalam|pada|di)\s+[A-Za-z0-9\s/().-]+$/i, "")
    .replace(/\s+dan\s+(mengapa|bagaimana|kapan|apa).+$/i, "")
    .trim();
  if (term.length < 2 || term.length > 55) return null;
  return term;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function maskTermInText(text: string, term: string): string {
  let masked = text;
  // Build variants: full term, part before parentheses, part inside parentheses
  const variants = new Set<string>([term]);
  const parenMatch = term.match(/^(.+?)\s*\((.+?)\)$/);
  if (parenMatch) {
    variants.add(parenMatch[1].trim());
    variants.add(parenMatch[2].trim());
  }
  // Sort longest first so partial replacements don't break longer phrases
  const sorted = Array.from(variants)
    .filter((v) => v.length >= 2)
    .sort((a, b) => b.length - a.length);

  for (const v of sorted) {
    const re = new RegExp(`\\b${escapeRegExp(v)}\\b`, "gi");
    masked = masked.replace(re, "[ ___ ]");
  }
  return masked;
}

function extractComparisonPair(question: string): [string, string] | null {
  const m = question.match(/^Apa perbedaan\s+(.+?)\s+dan\s+(.+?)\??$/i);
  if (!m) return null;
  const a = m[1].trim();
  const b = m[2]
    .replace(/\s+(dalam|pada|di)\s+[A-Za-z0-9\s/().-]+$/i, "")
    .trim();
  if (!a || !b || a.includes(",") || b.length > 40) return null;
  return [a, b];
}

function swapPairInText(text: string, a: string, b: string): string | null {
  const reA = new RegExp(`\\b${escapeRegExp(a)}\\b`, "gi");
  const reB = new RegExp(`\\b${escapeRegExp(b)}\\b`, "gi");
  if (!reA.test(text) || !reB.test(text)) return null;
  const placeholder = "__SWAP_TMP__";
  return text
    .replace(new RegExp(`\\b${escapeRegExp(a)}\\b`, "gi"), placeholder)
    .replace(new RegExp(`\\b${escapeRegExp(b)}\\b`, "gi"), a)
    .replaceAll(placeholder, b);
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

  // Pre-extract all concept terms in basePool for crisp term-identification distractors
  const termEntries = basePool
    .map((it) => ({ item: it, term: extractConceptTerm(it.question) }))
    .filter((e): e is { item: KnowledgeItem; term: string } => e.term !== null);

  return selected.map((item) => {
    const term = extractConceptTerm(item.question);
    const pair = extractComparisonPair(item.question);

    // FORMAT 1: "Apa itu X?" -> Masked Definition -> Pick the Concept Term (zero keyword leak!)
    if (term) {
      const itemCluster = CATEGORY_MAP[item.categoryId]?.clusterId;
      const sameCatTerms = termEntries.filter(
        (e) =>
          e.item.id !== item.id &&
          e.item.categoryId === item.categoryId &&
          e.term.toLowerCase() !== term.toLowerCase()
      );
      const sameClusterTerms = termEntries.filter(
        (e) =>
          e.item.id !== item.id &&
          e.item.categoryId !== item.categoryId &&
          CATEGORY_MAP[e.item.categoryId]?.clusterId === itemCluster &&
          e.term.toLowerCase() !== term.toLowerCase()
      );
      const otherTerms = termEntries.filter(
        (e) =>
          e.item.id !== item.id &&
          CATEGORY_MAP[e.item.categoryId]?.clusterId !== itemCluster &&
          e.term.toLowerCase() !== term.toLowerCase()
      );

      const pickedDistractors = [
        ...shuffleArray(sameCatTerms).slice(0, 3),
        ...shuffleArray(sameClusterTerms),
        ...shuffleArray(otherTerms),
      ].slice(0, 3);

      const maskedDef = maskTermInText(item.shortAnswer, term);
      const options = shuffleArray([
        { text: term, isCorrect: true, sourceId: item.id },
        ...pickedDistractors.map((d) => ({
          text: d.term,
          isCorrect: false,
          sourceId: d.item.id,
        })),
      ]);

      return {
        item,
        prompt: "Konsep atau mekanisme manakah yang sesuai dengan penjelasan berikut?",
        promptQuote: maskedDef,
        quizFormat: "identify-term",
        options,
      };
    }

    // FORMAT 2: "Apa perbedaan X dan Y?" -> All 4 options explicitly discuss X & Y!
    if (pair) {
      const [x, y] = pair;
      const distractorTexts: string[] = [];

      // Distractor 1: Use curated False trivia if available, otherwise swap X <-> Y!
      if (!item.trivia.isTrue) {
        distractorTexts.push(item.trivia.statement);
      } else {
        const swapped = swapPairInText(item.shortAnswer, x, y);
        if (swapped && swapped !== item.shortAnswer) {
          distractorTexts.push(swapped);
        }
      }

      // Additional plausible, subtle X/Y technical traps
      const pairTraps = shuffleArray([
        `${x} dan ${y} memiliki semantik yang identik; perbedaannya hanya pada cara penulisan di tiap bahasa atau framework.`,
        `${y} merupakan pengganti penuh dari ${x}, sehingga pada sistem produksi modern keduanya tidak pernah digunakan bersamaan.`,
        `${x} hanya relevan pada sisi client/frontend, sedangkan ${y} secara eksklusif hanya berlaku di layer database.`,
        `${x} selalu memberikan performa lebih rendah dibanding ${y} di seluruh skenario tanpa trade-off konsistensi atau memori.`,
      ]);

      for (const trap of pairTraps) {
        if (distractorTexts.length >= 3) break;
        if (!distractorTexts.includes(trap)) distractorTexts.push(trap);
      }

      const options = shuffleArray([
        { text: item.shortAnswer, isCorrect: true, sourceId: item.id },
        ...distractorTexts.slice(0, 3).map((txt, idx) => ({
          text: txt,
          isCorrect: false,
          sourceId: -(item.id * 10 + idx + 1),
        })),
      ]);

      return {
        item,
        prompt: item.question,
        quizFormat: "compare-xy",
        options,
      };
    }

    // FORMAT 3: Scenario / "Bagaimana / Kapan / Mengapa" -> Reverse Match (Show Solution -> Pick which Scenario/Problem it solves!)
    const itemCluster = CATEGORY_MAP[item.categoryId]?.clusterId;
    const toScenarioLabel = (q: string) =>
      q
        .replace(
          /^(Bagaimana cara |Bagaimana |Kapan sebaiknya memilih |Kapan menggunakan |Kapan memilih |Kapan |Mengapa |Apa yang perlu dicek ketika |Apa yang harus dipertimbangkan saat |Apa kekurangan |Apa penyebab |Apa bahaya |Apa jebakan |Apa kelemahan |Apa trade-off )/i,
          ""
        )
        .replace(/\?$/, "")
        .replace(/^./, (c) => c.toUpperCase())
        .trim();

    const correctLabel = toScenarioLabel(item.question);
    const samePoolScenarios = basePool.filter(
      (other) =>
        other.id !== item.id &&
        !/^Apa itu /i.test(other.question) &&
        !/^Apa perbedaan /i.test(other.question)
    );

    const sameCat = samePoolScenarios.filter(
      (o) => o.categoryId === item.categoryId
    );
    const sameCluster = samePoolScenarios.filter(
      (o) =>
        o.categoryId !== item.categoryId &&
        CATEGORY_MAP[o.categoryId]?.clusterId === itemCluster
    );
    const rest = samePoolScenarios.filter(
      (o) => CATEGORY_MAP[o.categoryId]?.clusterId !== itemCluster
    );

    const pickedScenarios = [
      ...shuffleArray(sameCat).slice(0, 3),
      ...shuffleArray(sameCluster),
      ...shuffleArray(rest),
    ]
      .filter((o) => toScenarioLabel(o.question) !== correctLabel)
      .slice(0, 3);

    const options = shuffleArray([
      { text: correctLabel, isCorrect: true, sourceId: item.id },
      ...pickedScenarios.map((d) => ({
        text: toScenarioLabel(d.question),
        isCorrect: false,
        sourceId: d.id,
      })),
    ]);

    return {
      item,
      prompt: "Pendekatan / jawaban di bawah ini paling tepat untuk skenario yang mana?",
      promptQuote: item.shortAnswer,
      quizFormat: "match-scenario",
      options,
    };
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
