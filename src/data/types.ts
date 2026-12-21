export type EngineerLevel = "Junior" | "Mid" | "Senior" | "Staff" | "Advanced";

export interface CategoryMeta {
  id: string;
  part: number;
  title: string;
  shortTitle: string;
  description: string;
  color: string; // Tailwind color family key
  accentHex: string;
  iconName:
    | "Code2"
    | "Cpu"
    | "Globe"
    | "Server"
    | "Database"
    | "ShieldCheck"
    | "Layers"
    | "Workflow"
    | "Container"
    | "Activity"
    | "Compass"
    | "GitBranch";
}

export interface TriviaItem {
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface KnowledgeItem {
  id: number;
  part: number;
  categoryId: string;
  level: EngineerLevel;
  question: string;
  shortAnswer: string;
  answer: string;
  bulletPoints?: string[];
  codeSnippet?: string;
  codeLang?: string;
  analogy: string;
  keyTakeaway: string;
  tags: string[];
  source: "gpt-200" | "curated-bonus";
  trivia: TriviaItem;
}

export interface StudyProgress {
  seenIds: number[];
  bookmarkedIds: number[];
  xp: number;
  streak: number;
  bestTriviaScore: number;
  quizzesCompleted: number;
  totalCorrectAnswers: number;
  totalAnswered: number;
  lastStudiedDate: string | null;
}
