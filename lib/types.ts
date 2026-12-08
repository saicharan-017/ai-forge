// Core domain types for AI FORGE.
// Curriculum content is authored separately from learner progress.

export type RunLanguage = "python" | "javascript" | "typescript" | "html" | "css" | "sql" | "bash" | "json" | "text";
export type SkillDomain = "programming" | "frontend" | "backend" | "ai" | "rag" | "agents" | "product";
export type ExplanationLanguage = "english" | "telugu";

export interface Profile {
  id: "me";
  name: string;
  experience: "none" | "some" | "comfortable";
  careerGoal: string;
  startDate: string; // YYYY-MM-DD
  studyWeekdays: number[]; // 1 = Monday ... 7 = Sunday
  dailyMinutes: number;
  preferredTime: "morning" | "afternoon" | "evening";
  explanationLanguage: ExplanationLanguage;
  soundEnabled: boolean;
  createdAt: string;
}

export interface UserSettings {
  id: "me";
  theme: "dark" | "light";
  soundEnabled: boolean;
  volume: number;
  animations: "full" | "reduced";
  reducedMotion: boolean;
  reducedTransparency: boolean;
  textScale: number;
  explanationLanguage: ExplanationLanguage;
  editorFontSize: number;
  editorTheme: "forge" | "midnight";
  aiFeedbackEnabled: boolean;
  schemaVersion: number;
}

// ---------- Curriculum ----------

export type DiagramId =
  | "python-execution"
  | "variables-memory"
  | "loops"
  | "functions"
  | "client-server"
  | "http-flow"
  | "react-tree"
  | "database"
  | "ai-model"
  | "embeddings"
  | "rag-pipeline"
  | "agent-loop"
  | "product-lifecycle";

export type QuestionType = "mcq" | "multi" | "truefalse" | "fill" | "predict" | "order" | "open";

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  code?: string;
  language?: RunLanguage;
  options?: string[];
  /** Index, indices, boolean, accepted strings, or ordered strings depending on type. */
  correct?: number | number[] | boolean | string | string[];
  explanation: string;
  topic: string;
  domain: SkillDomain;
  difficulty: 1 | 2 | 3;
  modelAnswer?: string;
  rubric?: string[];
}

export interface TestCase {
  id: string;
  name: string;
  mode: "stdout" | "function";
  stdin?: string;
  args?: unknown[];
  expected: string;
  hidden?: boolean;
}

export interface CodingExercise {
  id: string;
  kind: "code" | "worksheet";
  title: string;
  language: RunLanguage;
  brief: string;
  requirements: string[];
  starter: string;
  solution: string;
  tests: TestCase[];
  hints: string[];
  checklist?: string[];
  difficulty: 1 | 2 | 3;
  edgeCases: string[];
}

export type Block =
  | { type: "text"; content: string }
  | { type: "heading"; content: string }
  | { type: "callout"; tone: "info" | "tip" | "warning" | "success"; title?: string; content: string }
  | { type: "code"; language: RunLanguage; code: string; title?: string; output?: string; explanation?: string }
  | { type: "diagram"; id: DiagramId; caption?: string }
  | { type: "check"; question: QuizQuestion }
  | { type: "steps"; items: string[] }
  | { type: "compare"; leftTitle: string; left: string[]; rightTitle: string; right: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "simpler"; content: string }
  | { type: "realWorld"; content: string }
  | { type: "mistake"; mistake: string; why: string; fix: string }
  | { type: "reveal"; label: string; content: string };

export interface LessonSection {
  id: string;
  title: string;
  minutes: number;
  optional?: boolean;
  blocks: Block[];
}

export interface Lesson {
  day: number;
  week: number;
  title: string;
  subtitle: string;
  domains: SkillDomain[];
  minutes: number;
  objectives: string[];
  prerequisites: string[];
  why: string;
  analogy: string;
  simpler: string;
  telugu?: string;
  realProduct: string;
  sections: LessonSection[];
  workedExamples: { title: string; language: RunLanguage; code: string; output: string; walkthrough: string[] }[];
  mistakes: { mistake: string; why: string; fix: string }[];
  guidedPractice: { title: string; steps: string[] };
  exercise: CodingExercise;
  quiz: QuizQuestion[];
  summary: string[];
  cheatsheet: { term: string; def: string }[];
  glossary: { term: string; def: string }[];
  resources: { title: string; url: string; note: string }[];
  assessmentWeek?: number;
  weeklyProject?: { title: string; brief: string; checklist: string[] };
  optionalChallenge?: string;
}

export interface AssessmentContent {
  id: string;
  kind: "daily" | "weekly" | "final";
  title: string;
  description: string;
  day?: number;
  week?: number;
  minutes: number;
  questions: QuizQuestion[];
  codingTask?: CodingExercise;
  targetScore: number;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
  tasks: string[];
}

export interface Project {
  id: string;
  order: number;
  title: string;
  tagline: string;
  week: number;
  difficulty: "Starter" | "Foundation" | "Intermediate";
  problem: string;
  objectives: string[];
  features: string[];
  userJourney: string[];
  architecture: string[];
  folderStructure: string;
  setup: string[];
  milestones: ProjectMilestone[];
  starterCode: { label: string; language: RunLanguage; code: string }[];
  debuggingGuide: string[];
  testingChecklist: string[];
  acceptanceCriteria: string[];
  deployment: string[];
  reflection: string[];
  portfolioNotes: string[];
  isCapstone?: boolean;
}

// ---------- Learner data ----------

export interface LessonProgress {
  day: number;
  sections: string[];
  readAt?: string;
  practicalDoneAt?: string;
  practicalChecklist?: string[];
  dailyAttemptId?: string;
  weeklyAttemptId?: string;
  completedAt?: string;
  bookmarked?: boolean;
  updatedAt: string;
}

export interface StudySession {
  id: string;
  dayId: number | null;
  startedAt: string;
  endedAt?: string;
  seconds: number;
}

export interface AnswerRecord {
  questionId: string;
  topic: string;
  domain: SkillDomain;
  correct: boolean | null; // null = subjective, self assessed
  answer: unknown;
  earned: number;
  max: number;
}

export interface AssessmentAttempt {
  id: string;
  assessmentId: string;
  kind: "daily" | "weekly" | "final";
  day?: number;
  week?: number;
  startedAt: string;
  submittedAt: string;
  durationSeconds: number;
  answers: AnswerRecord[];
  score: number;
  maxScore: number;
  percent: number;
  passed: boolean;
  subjectiveNotes?: string;
}

export interface AssessmentDraft {
  id: string; // assessmentId
  answers: Record<string, unknown>;
  flagged: string[];
  startedAt: string;
  currentIndex: number;
}

export interface CodeSubmission {
  id: string;
  exerciseId: string;
  language: RunLanguage;
  code: string;
  passed: boolean;
  testsPassed: number;
  testsTotal: number;
  createdAt: string;
  day?: number;
}

export interface PracticeAttempt {
  id: string;
  questionId: string;
  topic: string;
  domain: SkillDomain;
  correct: boolean;
  answeredAt: string;
}

export interface UserNote {
  id: string;
  dayId?: number;
  sectionId?: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface Bookmark {
  id: string;
  kind: "lesson" | "section" | "question" | "resource";
  refId: string;
  label: string;
  href: string;
  createdAt: string;
}

export interface Highlight {
  id: string;
  dayId: number;
  sectionId: string;
  text: string;
  createdAt: string;
}

export type FlashcardRating = "again" | "hard" | "good" | "easy";

export interface FlashcardState {
  id: string; // card id
  dayId: number;
  term: string;
  definition: string;
  dueDate: string;
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
  lastReviewedAt?: string;
  createdAt: string;
}

export interface MilestoneProgress {
  id: string; // projectId:milestoneId
  projectId: string;
  milestoneId: string;
  done: boolean;
  doneAt?: string;
  notes?: string;
}

export type XPKind =
  | "lesson"
  | "practice"
  | "coding"
  | "daily-quiz"
  | "weekly-assessment"
  | "project"
  | "achievement";

export interface XPLedgerEntry {
  id: string; // kind:refId — unique to prevent duplicates
  kind: XPKind;
  refId: string;
  amount: number;
  label: string;
  createdAt: string;
}

export interface AchievementUnlock {
  id: string;
  unlockedAt: string;
}

export interface ScheduleOverride {
  day: number;
  date: string; // YYYY-MM-DD
  reason?: string;
  updatedAt: string;
}

export interface ActivityEvent {
  id: string;
  kind: "lesson" | "quiz" | "coding" | "project" | "revision" | "note" | "milestone";
  label: string;
  detail?: string;
  href?: string;
  createdAt: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  check: (s: AchievementStats) => boolean;
  progress: (s: AchievementStats) => { current: number; target: number };
}

export interface AchievementStats {
  completedDays: number;
  lessonsRead: number;
  quizzesPassed: number;
  codingPassed: number;
  xp: number;
  streak: number;
  longestStreak: number;
  milestonesDone: number;
  weeksComplete: number;
  notes: number;
  revisions: number;
}

export interface StudyDay {
  day: number;
  date: string; // YYYY-MM-DD
  week: number;
  title: string;
  isToday: boolean;
  isPast: boolean;
  status: "completed" | "current" | "upcoming" | "missed" | "rest";
}
