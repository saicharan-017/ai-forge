"use client";

import Dexie, { type Table } from "dexie";
import type {
  ActivityEvent,
  AchievementUnlock,
  AssessmentAttempt,
  AssessmentDraft,
  Bookmark,
  CodeSubmission,
  FlashcardState,
  Highlight,
  LessonProgress,
  MilestoneProgress,
  PracticeAttempt,
  Profile,
  ScheduleOverride,
  StudySession,
  UserNote,
  UserSettings,
  XPLedgerEntry,
} from "./types";

export const SCHEMA_VERSION = 1;

export class ForgeDatabase extends Dexie {
  profile!: Table<Profile, string>;
  settings!: Table<UserSettings, string>;
  progress!: Table<LessonProgress, number>;
  sessions!: Table<StudySession, string>;
  attempts!: Table<AssessmentAttempt, string>;
  submissions!: Table<CodeSubmission, string>;
  notes!: Table<UserNote, string>;
  bookmarks!: Table<Bookmark, string>;
  flashcards!: Table<FlashcardState, string>;
  milestones!: Table<MilestoneProgress, string>;
  xp!: Table<XPLedgerEntry, string>;
  achievements!: Table<AchievementUnlock, string>;
  overrides!: Table<ScheduleOverride, number>;
  highlights!: Table<Highlight, string>;
  activity!: Table<ActivityEvent, string>;
  drafts!: Table<AssessmentDraft, string>;
  practice!: Table<PracticeAttempt, string>;

  constructor() {
    super("ai-forge");
    this.version(SCHEMA_VERSION).stores({
      profile: "id",
      settings: "id",
      progress: "day, updatedAt",
      sessions: "id, startedAt, dayId",
      attempts: "id, assessmentId, submittedAt, kind, day, week",
      submissions: "id, exerciseId, createdAt, passed",
      notes: "id, dayId, updatedAt",
      bookmarks: "id, refId, kind",
      flashcards: "id, dueDate, dayId, lastReviewedAt",
      milestones: "id, projectId, done",
      xp: "id, kind, createdAt",
      achievements: "id",
      overrides: "day",
      highlights: "id, dayId",
      activity: "id, createdAt",
      drafts: "id",
      practice: "id, questionId, answeredAt, correct",
    });
  }
}

let dbInstance: ForgeDatabase | null = null;

export function getDB(): ForgeDatabase {
  if (typeof window === "undefined") {
    throw new Error("The local database is only available in the browser.");
  }
  if (!dbInstance) dbInstance = new ForgeDatabase();
  return dbInstance;
}

export async function safeDBCall<T>(operation: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    console.error("[ai-forge] storage operation failed", error);
    return fallback;
  }
}

export const DEFAULT_SETTINGS: UserSettings = {
  id: "me",
  theme: "dark",
  soundEnabled: true,
  volume: 0.6,
  animations: "full",
  reducedMotion: false,
  reducedTransparency: false,
  textScale: 1,
  explanationLanguage: "english",
  editorFontSize: 14,
  editorTheme: "forge",
  aiFeedbackEnabled: false,
  schemaVersion: SCHEMA_VERSION,
};

export function guessDefaultStartDate(): string {
  const now = new Date();
  const day = now.getDay();
  const date = new Date(now);
  if (day === 6) date.setDate(date.getDate() + 2);
  else if (day === 0) date.setDate(date.getDate() + 1);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function exportAllData(): Promise<Record<string, unknown>> {
  const db = getDB();
  const [
    profile,
    settings,
    progress,
    sessions,
    attempts,
    submissions,
    notes,
    bookmarks,
    flashcards,
    milestones,
    xp,
    achievements,
    overrides,
    highlights,
    activity,
    practice,
  ] = await Promise.all([
    db.profile.toArray(),
    db.settings.toArray(),
    db.progress.toArray(),
    db.sessions.toArray(),
    db.attempts.toArray(),
    db.submissions.toArray(),
    db.notes.toArray(),
    db.bookmarks.toArray(),
    db.flashcards.toArray(),
    db.milestones.toArray(),
    db.xp.toArray(),
    db.achievements.toArray(),
    db.overrides.toArray(),
    db.highlights.toArray(),
    db.activity.toArray(),
    db.practice.toArray(),
  ]);
  return {
    app: "AI FORGE",
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      profile,
      settings,
      progress,
      sessions,
      attempts,
      submissions,
      notes,
      bookmarks,
      flashcards,
      milestones,
      xp,
      achievements,
      overrides,
      highlights,
      activity,
      practice,
    },
  };
}

export interface ImportResult {
  ok: boolean;
  message: string;
  counts?: Record<string, number>;
}

export async function importAllData(payload: unknown): Promise<ImportResult> {
  if (!payload || typeof payload !== "object") {
    return { ok: false, message: "The file does not contain a valid AI FORGE backup." };
  }
  const root = payload as { app?: string; schemaVersion?: number; data?: Record<string, unknown> };
  if (root.app !== "AI FORGE" || !root.data) {
    return { ok: false, message: "This is not an AI FORGE export file." };
  }
  if (!Array.isArray(root.data.profile) || root.data.profile.length === 0) {
    return { ok: false, message: "The backup is missing a learner profile." };
  }
  const profile = root.data.profile[0] as Profile;
  if (!profile?.name || !profile?.startDate || !profile?.id) {
    return { ok: false, message: "The learner profile in this file is incomplete." };
  }
  const db = getDB();
  const tables: [keyof ForgeDatabase, string][] = [
    ["progress", "progress"],
    ["sessions", "sessions"],
    ["attempts", "attempts"],
    ["submissions", "submissions"],
    ["notes", "notes"],
    ["bookmarks", "bookmarks"],
    ["flashcards", "flashcards"],
    ["milestones", "milestones"],
    ["xp", "xp"],
    ["achievements", "achievements"],
    ["overrides", "overrides"],
    ["highlights", "highlights"],
    ["activity", "activity"],
    ["practice", "practice"],
  ];
  try {
    await db.transaction(
      "rw",
      [...tables.map(([name]) => db[name]), db.profile, db.settings] as never,
      async () => {
        await db.profile.clear();
        await db.profile.put(profile);
        if (Array.isArray(root.data!.settings) && root.data!.settings.length > 0) {
          await db.settings.clear();
          await db.settings.put({ ...DEFAULT_SETTINGS, ...(root.data!.settings[0] as UserSettings) });
        }
        for (const [name] of tables) {
          const table = db[name] as unknown as Table<unknown, string>;
          const rows = root.data![name as string];
          if (!Array.isArray(rows)) continue;
          await table.clear();
          if (rows.length > 0) await table.bulkPut(rows as never[]);
        }
      },
    );
    return {
      ok: true,
      message: "Backup imported. Reloading your forge...",
      counts: Object.fromEntries(tables.map(([name]) => [name, Array.isArray(root.data![name as string]) ? (root.data![name as string] as unknown[]).length : 0])),
    };
  } catch (error) {
    console.error("[ai-forge] import failed", error);
    return { ok: false, message: "Import failed. The backup may be corrupted or from an incompatible version." };
  }
}

export async function resetAllData(): Promise<void> {
  const db = getDB();
  await Promise.all([
    db.profile.clear(),
    db.settings.clear(),
    db.progress.clear(),
    db.sessions.clear(),
    db.attempts.clear(),
    db.submissions.clear(),
    db.notes.clear(),
    db.bookmarks.clear(),
    db.flashcards.clear(),
    db.milestones.clear(),
    db.xp.clear(),
    db.achievements.clear(),
    db.overrides.clear(),
    db.highlights.clear(),
    db.activity.clear(),
    db.drafts.clear(),
    db.practice.clear(),
  ]);
  try {
    localStorage.removeItem("forge-timer");
    localStorage.removeItem("forge-sidebar-collapsed");
  } catch {
    // Local storage may be unavailable in restricted browsing modes.
  }
}
