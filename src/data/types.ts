export type EngineerLevel = "Junior" | "Mid" | "Senior" | "Staff" | "Advanced";

export type LevelTier = "junior" | "intermediate" | "advanced";

export type CardPriority = "must-know" | "extended";

export type ClusterId =
  | "language-cs-web"
  | "backend-api-security"
  | "data-storage-pipelines"
  | "architecture-distributed"
  | "deployment-monitoring"
  | "fde-sdlc"
  | "ai-llm";

export interface ClusterMeta {
  id: ClusterId;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
}

export interface CategoryMeta {
  id: string;
  clusterId: ClusterId;
  part: number;
  title: string;
  shortTitle: string;
  description: string;
  color: string;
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
    | "GitBranch"
    | "Layout"
    | "Sparkles"
    | "Rocket"
    | "Users";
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
  source: string;
  priority?: CardPriority;
  trivia: TriviaItem;
}

export interface StudyProgress {
  seenIds: number[];
  bookmarkedIds: number[];
  solvedCaseIds?: number[];
  xp: number;
  streak: number;
  bestTriviaScore: number;
  quizzesCompleted: number;
  totalCorrectAnswers: number;
  totalAnswered: number;
  lastStudiedDate: string | null;
}
