export type AuthUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
};

export const flows = ["written", "mimic", "conversation"] as const;
export const errorCategories = [
  "adjective_agreement",
  "noun_agreement",
  "verb_tense",
  "verb_conjugation",
  "mood",
  "auxiliary",
  "preposition",
  "gender",
  "article",
  "pronoun",
  "negation",
  "vocabulary",
  "word_order",
  "spelling",
  "plural",
] as const;
export const reviewResults = ["correct", "incorrect"] as const;
export const turnRoles = ["user", "assistant"] as const;

export type Flow = (typeof flows)[number];
export type ErrorCategory = (typeof errorCategories)[number];
export type ReviewResult = (typeof reviewResults)[number];
export type TurnRole = (typeof turnRoles)[number];

export type MistakeItem = {
  phrase: string;
  original: string;
  corrected: string;
  explanation: string;
  category: ErrorCategory;
};

export type Exercise = {
  id: string;
  flow: Flow;
  prompt: string;
  response: string | null;
  reply: { corrections: MistakeItem[]; correctedText: string } | null;
  createdAt: string;
  updatedAt: string;
};

export type Streak = {
  date: string;
  streak: number;
  todayComplete: boolean;
  flows: Record<Flow, boolean>;
};

export type Note = {
  id: string;
  flow: Flow;
  category: ErrorCategory;
  phrase: string;
  original: string;
  corrected: string;
  explanation: string;
  sourceId: string;
  wordCount: number;
  dueOn: string;
  createdAt: string;
  repeats: number;
};

export type DueReview = {
  id: string;
  flow: Flow;
  category: ErrorCategory;
  phrase: string;
  original: string;
  dueOn: string;
};

export type ReviewAnswer = {
  id: string;
  result: ReviewResult;
  dueOn: string;
  corrected: string;
  explanation: string;
};

export type ProgressDay = {
  date: string;
  practiced: boolean;
  mistakeCount: number;
  wordCount: number;
  mistakesPer100Words: number | null;
  repeatShare: number | null;
  reviewed: number;
  learned: number;
};

export type Progress = {
  from: string;
  to: string;
  daysPracticed: number;
  mistakeCount: number;
  wordCount: number;
  mistakesPer100Words: number | null;
  repeatShare: number | null;
  reviewed: number;
  learned: number;
  days: ProgressDay[];
};

export type ConversationSession = {
  id: string;
  createdAt: string;
  clientSecret: string;
  expiresAt: number;
  model: string;
  voice: string | null;
  turnDetection: string | null;
};

export type ConversationTurn = {
  id: string;
  sessionId: string;
  role: TurnRole;
  content: string;
  createdAt: string;
};

export type Conversation = {
  id: string;
  createdAt: string;
  updatedAt: string;
  turns: ConversationTurn[];
};
