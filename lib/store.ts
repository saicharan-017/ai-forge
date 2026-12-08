"use client";

import { create } from "zustand";
import { ACHIEVEMENTS } from "./achievements";
import { LESSONS, PROJECTS } from "./curriculum";
import { DEFAULT_SETTINGS, exportAllData, getDB, importAllData, resetAllData, SCHEMA_VERSION } from "./db";
import { todayKey } from "./date";
import { isDayComplete } from "./stats";
import type { ForgeStats } from "./stats";
import { achievementStats, computeStats } from "./stats";
import { buildCalendar, computeStreaks, effectiveSchedule, resolveTodayDay, type CalendarDay } from "./scheduling";
import { nextReview } from "./srs";
import { sound } from "./sound";
import { XP_AMOUNTS, ledgerId } from "./xp";
import type {
  AchievementUnlock,
  ActivityEvent,
  AssessmentAttempt,
  Bookmark,
  CodeSubmission,
  FlashcardRating,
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
  XPKind,
} from "./types";

type ToastTone = "success" | "error" | "info" | "achievement";

export interface Toast {
  id: string;
  tone: ToastTone;
  title: string;
  message?: string;
}

export interface TimerState {
  active: boolean;
  seconds: number;
  dayId: number | null;
  sessionId: string | null;
  startedAt: string | null;
  lastTick: string | null;
}

interface OnboardingInput {
  name: string;
  experience: Profile["experience"];
  careerGoal: string;
  startDate: string;
  studyWeekdays: number[];
  dailyMinutes: number;
  preferredTime: Profile["preferredTime"];
  explanationLanguage: Profile["explanationLanguage"];
  soundEnabled: boolean;
}

export interface ForgeState {
  hydrated: boolean;
  storageError: string | null;
  profile: Profile | null;
  settings: UserSettings;
  progress: LessonProgress[];
  sessions: StudySession[];
  attempts: AssessmentAttempt[];
  submissions: CodeSubmission[];
  notes: UserNote[];
  bookmarks: Bookmark[];
  cards: FlashcardState[];
  milestones: MilestoneProgress[];
  xp: XPLedgerEntry[];
  achievements: AchievementUnlock[];
  overrides: ScheduleOverride[];
  highlights: Highlight[];
  activity: ActivityEvent[];
  practice: PracticeAttempt[];
  stats: ForgeStats;
  calendar: CalendarDay[];
  todayDay: number;
  timer: TimerState;
  toasts: Toast[];
  hydrate: () => Promise<void>;
  completeOnboarding: (input: OnboardingInput) => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  updateStartDate: (date: string) => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  rebuild: () => void;
  award: (kind: XPKind, refId: string, label: string, amount?: number) => Promise<number>;
  completeSection: (day: number, sectionId: string, completed: boolean) => Promise<void>;
  markPracticalDone: (day: number, checklist?: string[]) => Promise<void>;
  saveSubmission: (submission: CodeSubmission) => Promise<void>;
  saveAttempt: (attempt: AssessmentAttempt) => Promise<void>;
  recordPractice: (questionId: string, topic: string, domain: PracticeAttempt["domain"], correct: boolean) => Promise<void>;
  toggleBookmark: (kind: Bookmark["kind"], refId: string, label: string, href: string) => Promise<void>;
  addNote: (note: { dayId?: number; sectionId?: string; title: string; body: string }) => Promise<string>;
  updateNote: (id: string, patch: Partial<Pick<UserNote, "title" | "body">>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  ensureCardsForDay: (day: number) => Promise<number>;
  ensureCardsForCompleted: () => Promise<number>;
  reviewCard: (cardId: string, rating: FlashcardRating) => Promise<void>;
  toggleMilestone: (projectId: string, milestoneId: string) => Promise<void>;
  setOverride: (day: number, date: string, reason?: string) => Promise<void>;
  removeOverride: (day: number) => Promise<void>;
  addHighlight: (day: number, sectionId: string, text: string) => Promise<boolean>;
  removeHighlight: (id: string) => Promise<void>;
  startTimer: (dayId: number | null) => void;
  tickTimer: () => void;
  pauseTimer: () => Promise<void>;
  resetTimer: () => Promise<void>;
  saveDraft: (assessmentId: string, answers: Record<string, unknown>, flagged: string[], startedAt: string, currentIndex: number) => Promise<void>;
  loadDraft: (assessmentId: string) => Promise<{ answers: Record<string, unknown>; flagged: string[]; startedAt: string; currentIndex: number } | null>;
  clearDraft: (assessmentId: string) => Promise<void>;
  addToast: (toast: Omit<Toast, "id">) => string;
  removeToast: (id: string) => void;
  setStorageError: (message: string | null) => void;
  exportData: () => Promise<Record<string, unknown>>;
  importData: (payload: unknown) => Promise<{ ok: boolean; message: string }>;
  resetLearningProgress: () => Promise<void>;
  resetEverything: () => Promise<void>;
  checkAchievements: () => Promise<void>;
  syncDayCompletion: (day: number) => Promise<boolean>;
}

const EMPTY_TIMER: TimerState = {
  active: false,
  seconds: 0,
  dayId: null,
  sessionId: null,
  startedAt: null,
  lastTick: null,
};

const TIMER_KEY = "forge-timer";

export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function emptyStats(): ForgeStats {
  return computeStats({
    lessons: [],
    progress: [],
    attempts: [],
    sessions: [],
    xp: [],
    submissions: [],
    milestones: [],
    cards: [],
    notes: [],
    projects: [],
    streak: { current: 0, longest: 0 },
  });
}

function readLocalTimer(): TimerState {
  if (typeof window === "undefined") return EMPTY_TIMER;
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (!raw) return EMPTY_TIMER;
    const parsed = JSON.parse(raw) as TimerState;
    if (!parsed || typeof parsed.seconds !== "number") return EMPTY_TIMER;
    return { ...EMPTY_TIMER, ...parsed };
  } catch {
    return EMPTY_TIMER;
  }
}

function writeLocalTimer(timer: TimerState) {
  if (typeof window === "undefined") return;
  try {
    if (timer.active || timer.seconds > 0) localStorage.setItem(TIMER_KEY, JSON.stringify(timer));
    else localStorage.removeItem(TIMER_KEY);
  } catch {
    // Preferences can fail in restricted contexts; the app remains usable.
  }
}

async function persist<T>(work: () => Promise<T>, setError: (message: string) => void): Promise<T | undefined> {
  try {
    return await work();
  } catch (error) {
    console.error("[ai-forge] persistence error", error);
    setError("Could not save to local storage. Check available browser storage and try again.");
    return undefined;
  }
}

export const useForge = create<ForgeState>((set, get) => ({
  hydrated: false,
  storageError: null,
  profile: null,
  settings: DEFAULT_SETTINGS,
  progress: [],
  sessions: [],
  attempts: [],
  submissions: [],
  notes: [],
  bookmarks: [],
  cards: [],
  milestones: [],
  xp: [],
  achievements: [],
  overrides: [],
  highlights: [],
  activity: [],
  practice: [],
  stats: emptyStats(),
  calendar: [],
  todayDay: 1,
  timer: EMPTY_TIMER,
  toasts: [],

  hydrate: async () => {
    try {
      const db = getDB();
      const [profileRows, settingsRows, progress, sessions, attempts, submissions, notes, bookmarks, cards, milestones, xp, achievements, overrides, highlights, activity, practice] =
        await Promise.all([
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
      const profile = profileRows[0] ?? null;
      const settings = settingsRows[0] ? { ...DEFAULT_SETTINGS, ...settingsRows[0] } : DEFAULT_SETTINGS;
      let timer = readLocalTimer();
      if (timer.active) {
        const stale = !timer.lastTick || Date.now() - new Date(timer.lastTick).getTime() > 30_000;
        if (stale && timer.sessionId) {
          const session = sessions.find((s) => s.id === timer.sessionId);
          if (session) {
            await db.sessions.put({ ...session, endedAt: new Date().toISOString(), seconds: timer.seconds });
          }
          timer = EMPTY_TIMER;
          writeLocalTimer(timer);
        }
      }
      set({
        profile,
        settings,
        progress,
        sessions,
        attempts,
        submissions,
        notes,
        bookmarks,
        cards,
        milestones,
        xp,
        achievements,
        overrides,
        highlights,
        activity,
        practice,
        timer,
        hydrated: true,
      });
      get().rebuild();
      await get().checkAchievements();
    } catch (error) {
      console.error("[ai-forge] hydrate failed", error);
      set({ hydrated: true, storageError: "Local storage could not be opened. Progress may not be saved." });
    }
  },

  completeOnboarding: async (input) => {
    const now = new Date().toISOString();
    const profile: Profile = {
      id: "me",
      name: input.name.trim(),
      experience: input.experience,
      careerGoal: input.careerGoal.trim() || "AI Product Engineer",
      startDate: input.startDate,
      studyWeekdays: input.studyWeekdays.length ? input.studyWeekdays : [1, 2, 3, 4, 5],
      dailyMinutes: input.dailyMinutes,
      preferredTime: input.preferredTime,
      explanationLanguage: input.explanationLanguage,
      soundEnabled: input.soundEnabled,
      createdAt: now,
    };
    const settings: UserSettings = {
      ...DEFAULT_SETTINGS,
      schemaVersion: SCHEMA_VERSION,
      soundEnabled: input.soundEnabled,
      explanationLanguage: input.explanationLanguage,
    };
    const db = getDB();
    await db.profile.put(profile);
    await db.settings.put(settings);
    const event: ActivityEvent = {
      id: makeId(),
      kind: "note",
      label: "Started the AI FORGE foundation roadmap",
      detail: `${profile.name} · ${profile.dailyMinutes} minutes per study day`,
      createdAt: now,
    };
    await db.activity.put(event);
    set({ profile, settings, activity: [event, ...get().activity] });
    get().rebuild();
    sound.configure({ enabled: settings.soundEnabled, volume: settings.volume });
    get().addToast({ tone: "success", title: "Your forge is ready", message: "Your 40-day study calendar has been generated." });
  },

  updateProfile: async (patch) => {
    const current = get().profile;
    if (!current) return;
    const profile = { ...current, ...patch };
    await persist(() => getDB().profile.put(profile), get().setStorageError);
    set({ profile });
    get().rebuild();
    await get().checkAchievements();
  },

  updateStartDate: async (date) => {
    const current = get().profile;
    if (!current) return;
    const profile = { ...current, startDate: date };
    await persist(async () => {
      const db = getDB();
      await db.profile.put(profile);
      await db.overrides.clear();
    }, get().setStorageError);
    set({ profile, overrides: [] });
    get().rebuild();
    get().addToast({ tone: "info", title: "Start date updated", message: "Your calendar was regenerated and custom reschedules were cleared." });
  },

  updateSettings: async (patch) => {
    const settings = { ...get().settings, ...patch, schemaVersion: SCHEMA_VERSION };
    await persist(() => getDB().settings.put(settings), get().setStorageError);
    set({ settings });
    sound.configure({ enabled: settings.soundEnabled, volume: settings.volume });
  },

  rebuild: () => {
    const state = get();
    const profile = state.profile;
    if (!profile) {
      set({ stats: emptyStats(), calendar: [], todayDay: 1 });
      return;
    }
    const progressMap = new Map(state.progress.map((p) => [p.day, p]));
    const completion = new Set<number>();
    for (const lesson of LESSONS) {
      if (isDayComplete(lesson, progressMap.get(lesson.day), state.attempts)) completion.add(lesson.day);
    }
    const schedule = effectiveSchedule(profile, state.overrides);
    const streak = computeStreaks(schedule, (day) => completion.has(day));
    const stats = computeStats({
      lessons: LESSONS,
      progress: state.progress,
      attempts: state.attempts,
      sessions: state.sessions,
      xp: state.xp,
      submissions: state.submissions,
      milestones: state.milestones,
      cards: state.cards,
      notes: state.notes,
      projects: PROJECTS,
      streak,
    });
    const calendar = buildCalendar(profile, LESSONS, state.overrides, (day) => completion.has(day));
    const todayDay = resolveTodayDay(calendar, (day) => completion.has(day));
    set({ stats, calendar, todayDay });
  },

  award: async (kind, refId, label, amount) => {
    const id = ledgerId(kind, refId);
    if (get().xp.some((entry) => entry.id === id)) return 0;
    const value = amount ?? (kind === "achievement" ? 0 : XP_AMOUNTS[kind as Exclude<XPKind, "achievement">]);
    if (!value) return 0;
    const entry: XPLedgerEntry = {
      id,
      kind,
      refId,
      amount: value,
      label,
      createdAt: new Date().toISOString(),
    };
    const saved = await persist(() => getDB().xp.put(entry), get().setStorageError);
    if (saved === undefined) return 0;
    set({ xp: [...get().xp, entry] });
    return value;
  },

  completeSection: async (day, sectionId, completed) => {
    const lesson = LESSONS.find((item) => item.day === day);
    if (!lesson) return;
    const existing = get().progress.find((item) => item.day === day);
    const current = existing ?? { day, sections: [], updatedAt: new Date().toISOString() };
    const sections = completed
      ? [...new Set([...current.sections, sectionId])]
      : current.sections.filter((id) => id !== sectionId);
    const required = lesson.sections.filter((s) => !s.optional).map((s) => s.id);
    const allRead = required.every((id) => sections.includes(id));
    const updated: LessonProgress = {
      ...current,
      sections,
      readAt: allRead ? current.readAt ?? new Date().toISOString() : current.readAt,
      updatedAt: new Date().toISOString(),
    };
    const saved = await persist(() => getDB().progress.put(updated), get().setStorageError);
    if (saved === undefined) return;
    set({
      progress: existing ? get().progress.map((item) => (item.day === day ? updated : item)) : [...get().progress, updated],
    });
    if (allRead && !current.readAt) {
      const event: ActivityEvent = {
        id: makeId(),
        kind: "lesson",
        label: `Read Day ${day}: ${lesson.title}`,
        detail: lesson.subtitle,
        href: `/lessons/${day}`,
        createdAt: new Date().toISOString(),
      };
      await persist(() => getDB().activity.put(event), get().setStorageError);
      set({ activity: [event, ...get().activity] });
    }
    get().rebuild();
    await get().syncDayCompletion(day);
  },

  markPracticalDone: async (day, checklist) => {
    const lesson = LESSONS.find((item) => item.day === day);
    if (!lesson) return;
    const existing = get().progress.find((item) => item.day === day);
    const current = existing ?? { day, sections: [], updatedAt: new Date().toISOString() };
    const updated: LessonProgress = {
      ...current,
      practicalDoneAt: new Date().toISOString(),
      practicalChecklist: checklist ?? current.practicalChecklist ?? [],
      updatedAt: new Date().toISOString(),
    };
    const saved = await persist(() => getDB().progress.put(updated), get().setStorageError);
    if (saved === undefined) return;
    set({
      progress: existing ? get().progress.map((item) => (item.day === day ? updated : item)) : [...get().progress, updated],
    });
    const xp = await get().award("practice", String(day), `Practical complete: Day ${day}`);
    const event: ActivityEvent = {
      id: makeId(),
      kind: "milestone",
      label: `Practical complete: ${lesson.exercise.title}`,
      detail: `Day ${day}`,
      href: `/lessons/${day}`,
      createdAt: new Date().toISOString(),
    };
    await persist(() => getDB().activity.put(event), get().setStorageError);
    set({ activity: [event, ...get().activity] });
    get().rebuild();
    get().addToast({ tone: "success", title: "Practical complete", message: xp ? `+${xp} XP` : "Progress saved." });
    await get().syncDayCompletion(day);
    await get().checkAchievements();
  },

  saveSubmission: async (submission) => {
    const saved = await persist(() => getDB().submissions.put(submission), get().setStorageError);
    if (saved === undefined) return;
    set({ submissions: [submission, ...get().submissions] });
    if (!submission.passed) return;
    const xp = await get().award("coding", submission.exerciseId, "Coding challenge passed");
    const lesson = LESSONS.find((item) => item.exercise.id === submission.exerciseId);
    if (lesson) {
      const existing = get().progress.find((item) => item.day === lesson.day);
      const current = existing ?? { day: lesson.day, sections: [], updatedAt: new Date().toISOString() };
      if (!current.practicalDoneAt) {
        const updated: LessonProgress = { ...current, practicalDoneAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        await persist(() => getDB().progress.put(updated), get().setStorageError);
        set({
          progress: existing
            ? get().progress.map((item) => (item.day === lesson.day ? updated : item))
            : [...get().progress, updated],
        });
      }
      get().rebuild();
      await get().syncDayCompletion(lesson.day);
    }
    if (xp) {
      get().addToast({ tone: "success", title: "Challenge passed", message: `+${xp} XP · Tests passed` });
    }
    await get().checkAchievements();
  },

  saveAttempt: async (attempt) => {
    const saved = await persist(() => getDB().attempts.put(attempt), get().setStorageError);
    if (saved === undefined) return;
    set({ attempts: [...get().attempts, attempt] });
    const day = attempt.kind === "daily" ? attempt.day : attempt.kind === "weekly" ? LESSONS.find((l) => l.assessmentWeek === attempt.week)?.day : 40;
    if (day) {
      const existing = get().progress.find((item) => item.day === day);
      const current = existing ?? { day, sections: [], updatedAt: new Date().toISOString() };
      const updated: LessonProgress = {
        ...current,
        dailyAttemptId: attempt.kind === "daily" ? attempt.id : current.dailyAttemptId,
        weeklyAttemptId: attempt.kind === "weekly" ? attempt.id : current.weeklyAttemptId,
        updatedAt: new Date().toISOString(),
      };
      await persist(() => getDB().progress.put(updated), get().setStorageError);
      set({
        progress: existing ? get().progress.map((item) => (item.day === day ? updated : item)) : [...get().progress, updated],
      });
    }
    let xp = 0;
    if (attempt.passed) {
      if (attempt.kind === "daily") {
        xp = await get().award("daily-quiz", String(attempt.day), `Daily quiz passed: Day ${attempt.day}`);
      } else if (attempt.kind === "weekly") {
        xp = await get().award("weekly-assessment", String(attempt.week), `Week ${attempt.week} assessment passed`);
      } else {
        xp = await get().award("weekly-assessment", "final", "Final assessment passed");
      }
    }
    const event: ActivityEvent = {
      id: makeId(),
      kind: "quiz",
      label: `${attempt.kind === "final" ? "Final assessment" : attempt.kind === "weekly" ? `Week ${attempt.week} assessment` : `Day ${attempt.day} quiz`} submitted`,
      detail: `${attempt.percent}% · ${attempt.passed ? "Passed" : "Retry recommended"}`,
      href: attempt.kind === "daily" ? `/tests/daily-${attempt.day}` : attempt.kind === "weekly" ? `/tests/week-${attempt.week}` : "/tests/final",
      createdAt: attempt.submittedAt,
    };
    await persist(() => getDB().activity.put(event), get().setStorageError);
    set({ activity: [event, ...get().activity] });
    get().rebuild();
    get().addToast({
      tone: attempt.passed ? "success" : "info",
      title: attempt.passed ? "Assessment passed" : "Assessment saved",
      message: `${attempt.percent}%${xp ? ` · +${xp} XP` : ""}${attempt.passed ? "" : " · Review the explanations and retry when ready."}`,
    });
    if (day) await get().syncDayCompletion(day);
    await get().checkAchievements();
    sound.play(attempt.passed ? "success" : "error");
  },

  recordPractice: async (questionId, topic, domain, correct) => {
    const attempt: PracticeAttempt = {
      id: makeId(),
      questionId,
      topic,
      domain,
      correct,
      answeredAt: new Date().toISOString(),
    };
    const saved = await persist(() => getDB().practice.put(attempt), get().setStorageError);
    if (saved === undefined) return;
    set({ practice: [attempt, ...get().practice] });
    if (correct) {
      const xp = await get().award("practice", `practice-${questionId}`, "Practice question answered correctly");
      if (xp) get().addToast({ tone: "success", title: "Correct", message: `+${xp} XP · Explanation available below.` });
    }
    get().rebuild();
    await get().checkAchievements();
  },

  toggleBookmark: async (kind, refId, label, href) => {
    const id = `${kind}:${refId}`;
    const existing = get().bookmarks.find((item) => item.id === id);
    if (existing) {
      await persist(() => getDB().bookmarks.delete(id), get().setStorageError);
      set({ bookmarks: get().bookmarks.filter((item) => item.id !== id) });
    } else {
      const bookmark: Bookmark = { id, kind, refId, label, href, createdAt: new Date().toISOString() };
      await persist(() => getDB().bookmarks.put(bookmark), get().setStorageError);
      set({ bookmarks: [bookmark, ...get().bookmarks] });
      get().addToast({ tone: "info", title: "Bookmarked", message: label });
    }
  },

  addNote: async (note) => {
    const now = new Date().toISOString();
    const full: UserNote = {
      id: makeId(),
      dayId: note.dayId,
      sectionId: note.sectionId,
      title: note.title.trim() || "Untitled note",
      body: note.body,
      createdAt: now,
      updatedAt: now,
    };
    const saved = await persist(() => getDB().notes.put(full), get().setStorageError);
    if (saved === undefined) return "";
    set({ notes: [full, ...get().notes] });
    const event: ActivityEvent = {
      id: makeId(),
      kind: "note",
      label: `Note saved: ${full.title}`,
      detail: full.dayId ? `Day ${full.dayId}` : "Notebook",
      href: "/notes",
      createdAt: now,
    };
    await persist(() => getDB().activity.put(event), get().setStorageError);
    set({ activity: [event, ...get().activity] });
    get().rebuild();
    await get().checkAchievements();
    return full.id;
  },

  updateNote: async (id, patch) => {
    const current = get().notes.find((note) => note.id === id);
    if (!current) return;
    const updated = { ...current, ...patch, updatedAt: new Date().toISOString() };
    await persist(() => getDB().notes.put(updated), get().setStorageError);
    set({ notes: get().notes.map((note) => (note.id === id ? updated : note)) });
  },

  deleteNote: async (id) => {
    await persist(() => getDB().notes.delete(id), get().setStorageError);
    set({ notes: get().notes.filter((note) => note.id !== id) });
    get().addToast({ tone: "info", title: "Note deleted" });
  },

  ensureCardsForDay: async (day) => {
    const lesson = LESSONS.find((item) => item.day === day);
    if (!lesson) return 0;
    const existing = new Set(get().cards.map((card) => card.id));
    const now = new Date().toISOString();
    const newCards: FlashcardState[] = [];
    lesson.glossary.forEach((item, index) => {
      const id = `${day}-g${index}`;
      if (existing.has(id)) return;
      newCards.push({
        id,
        dayId: day,
        term: item.term,
        definition: item.def,
        dueDate: todayKey(),
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        lapses: 0,
        createdAt: now,
      });
    });
    if (newCards.length) {
      await persist(() => getDB().flashcards.bulkPut(newCards), get().setStorageError);
      set({ cards: [...get().cards, ...newCards] });
    }
    return newCards.length;
  },

  ensureCardsForCompleted: async () => {
    let total = 0;
    const completed = new Set(get().stats.completedSet);
    for (const day of completed) total += await get().ensureCardsForDay(day);
    return total;
  },

  reviewCard: async (cardId, rating) => {
    const card = get().cards.find((item) => item.id === cardId);
    if (!card) return;
    const next = nextReview(card, rating);
    const updated: FlashcardState = {
      ...card,
      intervalDays: next.intervalDays,
      ease: next.ease,
      dueDate: next.dueDate,
      reps: card.reps + 1,
      lapses: card.lapses + (rating === "again" ? 1 : 0),
      lastReviewedAt: new Date().toISOString(),
    };
    await persist(() => getDB().flashcards.put(updated), get().setStorageError);
    set({ cards: get().cards.map((item) => (item.id === cardId ? updated : item)) });
    get().rebuild();
    await get().checkAchievements();
  },

  toggleMilestone: async (projectId, milestoneId) => {
    const id = `${projectId}:${milestoneId}`;
    const existing = get().milestones.find((item) => item.id === id);
    const done = !existing?.done;
    const updated: MilestoneProgress = {
      id,
      projectId,
      milestoneId,
      done,
      doneAt: done ? new Date().toISOString() : undefined,
      notes: existing?.notes,
    };
    await persist(() => getDB().milestones.put(updated), get().setStorageError);
    set({ milestones: existing ? get().milestones.map((item) => (item.id === id ? updated : item)) : [...get().milestones, updated] });
    if (done) {
      const project = PROJECTS.find((item) => item.id === projectId);
      const milestone = project?.milestones.find((item) => item.id === milestoneId);
      const xp = await get().award("project", id, `Project milestone: ${milestone?.title ?? id}`);
      const event: ActivityEvent = {
        id: makeId(),
        kind: "project",
        label: `Milestone complete: ${milestone?.title ?? id}`,
        detail: project?.title,
        href: `/projects/${projectId}`,
        createdAt: new Date().toISOString(),
      };
      await persist(() => getDB().activity.put(event), get().setStorageError);
      set({ activity: [event, ...get().activity] });
      get().addToast({ tone: "achievement", title: "Milestone complete", message: xp ? `+${xp} XP · ${milestone?.title ?? ""}` : milestone?.title });
      sound.play("milestone");
    }
    get().rebuild();
    await get().checkAchievements();
  },

  setOverride: async (day, date, reason) => {
    const override: ScheduleOverride = { day, date, reason, updatedAt: new Date().toISOString() };
    await persist(() => getDB().overrides.put(override), get().setStorageError);
    set({ overrides: [...get().overrides.filter((item) => item.day !== day), override] });
    get().rebuild();
    get().addToast({ tone: "success", title: `Day ${day} rescheduled`, message: `New study date: ${date}` });
  },

  removeOverride: async (day) => {
    await persist(() => getDB().overrides.delete(day), get().setStorageError);
    set({ overrides: get().overrides.filter((item) => item.day !== day) });
    get().rebuild();
  },

  addHighlight: async (day, sectionId, text) => {
    const clean = text.trim().replace(/\s+/g, " ").slice(0, 250);
    if (clean.length < 3) return false;
    const duplicate = get().highlights.some((item) => item.dayId === day && item.sectionId === sectionId && item.text === clean);
    if (duplicate) return false;
    const highlight: Highlight = { id: makeId(), dayId: day, sectionId, text: clean, createdAt: new Date().toISOString() };
    await persist(() => getDB().highlights.put(highlight), get().setStorageError);
    set({ highlights: [highlight, ...get().highlights] });
    get().addToast({ tone: "info", title: "Highlight saved" });
    return true;
  },

  removeHighlight: async (id) => {
    await persist(() => getDB().highlights.delete(id), get().setStorageError);
    set({ highlights: get().highlights.filter((item) => item.id !== id) });
  },

  startTimer: (dayId) => {
    const state = get();
    if (state.timer.active) return;
    const now = new Date().toISOString();
    const paused = state.timer;
    // Resume the paused session for this day instead of starting over.
    if (paused.sessionId && paused.startedAt && paused.seconds > 0 && paused.dayId === dayId) {
      const timer: TimerState = { ...paused, active: true, lastTick: now };
      set({ timer });
      writeLocalTimer(timer);
      const session: StudySession = {
        id: paused.sessionId,
        dayId,
        startedAt: paused.startedAt,
        seconds: paused.seconds,
      };
      void persist(() => getDB().sessions.put(session), get().setStorageError);
      return;
    }
    const timer: TimerState = {
      active: true,
      seconds: 0,
      dayId,
      sessionId: makeId(),
      startedAt: now,
      lastTick: now,
    };
    const session: StudySession = {
      id: timer.sessionId!,
      dayId,
      startedAt: timer.startedAt!,
      seconds: 0,
    };
    set({ timer });
    writeLocalTimer(timer);
    void persist(() => getDB().sessions.put(session), get().setStorageError);
  },

  tickTimer: () => {
    const timer = get().timer;
    if (!timer.active) return;
    const next = { ...timer, seconds: timer.seconds + 1, lastTick: new Date().toISOString() };
    set({ timer: next });
    if (next.seconds % 5 === 0) {
      writeLocalTimer(next);
      const session: StudySession = {
        id: next.sessionId!,
        dayId: next.dayId,
        startedAt: next.startedAt!,
        seconds: next.seconds,
      };
      void persist(() => getDB().sessions.put(session), get().setStorageError);
    }
  },

  pauseTimer: async () => {
    const timer = get().timer;
    if (!timer.active) return;
    const next = { ...timer, active: false, lastTick: new Date().toISOString() };
    const session: StudySession = {
      id: timer.sessionId!,
      dayId: timer.dayId,
      startedAt: timer.startedAt!,
      endedAt: new Date().toISOString(),
      seconds: timer.seconds,
    };
    await persist(() => getDB().sessions.put(session), get().setStorageError);
    set({
      timer: next,
      sessions: [...get().sessions.filter((item) => item.id !== session.id), session],
    });
    writeLocalTimer(next);
    get().rebuild();
  },

  resetTimer: async () => {
    const timer = get().timer;
    if (timer.sessionId) {
      await persist(() => getDB().sessions.delete(timer.sessionId!), get().setStorageError);
    }
    const empty: TimerState = { ...EMPTY_TIMER };
    set({
      timer: empty,
      sessions: timer.sessionId ? get().sessions.filter((item) => item.id !== timer.sessionId) : get().sessions,
    });
    writeLocalTimer(empty);
    get().rebuild();
  },

  saveDraft: async (assessmentId, answers, flagged, startedAt, currentIndex) => {
    await persist(
      () => getDB().drafts.put({ id: assessmentId, answers, flagged, startedAt, currentIndex }),
      get().setStorageError,
    );
  },

  loadDraft: async (assessmentId) => {
    try {
      const draft = await getDB().drafts.get(assessmentId);
      if (!draft) return null;
      return { answers: draft.answers, flagged: draft.flagged, startedAt: draft.startedAt, currentIndex: draft.currentIndex };
    } catch {
      return null;
    }
  },

  clearDraft: async (assessmentId) => {
    await persist(() => getDB().drafts.delete(assessmentId), get().setStorageError);
  },

  addToast: (toast) => {
    const id = makeId();
    set({ toasts: [...get().toasts.slice(-3), { ...toast, id }] });
    return id;
  },

  removeToast: (id) => set({ toasts: get().toasts.filter((toast) => toast.id !== id) }),

  setStorageError: (message) => set({ storageError: message }),

  exportData: async () => exportAllData(),

  importData: async (payload) => {
    const result = await importAllData(payload);
    if (result.ok) {
      get().addToast({ tone: "success", title: "Backup imported", message: "Reload to load the imported forge." });
      setTimeout(() => window.location.reload(), 800);
    } else {
      get().addToast({ tone: "error", title: "Import failed", message: result.message });
    }
    return { ok: result.ok, message: result.message };
  },

  resetLearningProgress: async () => {
    const db = getDB();
    await Promise.all([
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
    set({
      progress: [],
      sessions: [],
      attempts: [],
      submissions: [],
      notes: [],
      bookmarks: [],
      cards: [],
      milestones: [],
      xp: [],
      achievements: [],
      overrides: [],
      highlights: [],
      activity: [],
      practice: [],
      timer: EMPTY_TIMER,
      toasts: [],
    });
    try {
      localStorage.removeItem(TIMER_KEY);
    } catch {
      // ignore
    }
    get().rebuild();
    get().addToast({ tone: "info", title: "Learning progress reset", message: "Your profile and settings were kept." });
  },

  resetEverything: async () => {
    await resetAllData();
    set({
      profile: null,
      settings: DEFAULT_SETTINGS,
      progress: [],
      sessions: [],
      attempts: [],
      submissions: [],
      notes: [],
      bookmarks: [],
      cards: [],
      milestones: [],
      xp: [],
      achievements: [],
      overrides: [],
      highlights: [],
      activity: [],
      practice: [],
      timer: EMPTY_TIMER,
      stats: emptyStats(),
      calendar: [],
      todayDay: 1,
      toasts: [],
    });
    get().addToast({ tone: "info", title: "All data removed", message: "You can start onboarding again." });
  },

  checkAchievements: async () => {
    const state = get();
    if (!state.profile) return;
    const summary = achievementStats(state.stats, state.notes.length);
    const unlocked = new Set(state.achievements.map((item) => item.id));
    const newly: AchievementUnlock[] = [];
    const defs = [];
    for (const def of ACHIEVEMENTS) {
      if (!unlocked.has(def.id) && def.check(summary)) {
        newly.push({ id: def.id, unlockedAt: new Date().toISOString() });
        defs.push(def);
      }
    }
    if (newly.length === 0) return;
    const saved = await persist(() => getDB().achievements.bulkPut(newly), state.setStorageError);
    if (saved === undefined) return;
    set({ achievements: [...get().achievements, ...newly] });
    for (const def of defs) {
      get().addToast({
        tone: "achievement",
        title: `Achievement unlocked: ${def.title}`,
        message: def.description,
      });
    }
    sound.play("unlock");
  },

  syncDayCompletion: async (day) => {
    const state = get();
    const lesson = LESSONS.find((item) => item.day === day);
    if (!lesson) return false;
    const progress = state.progress.find((item) => item.day === day);
    if (!progress || !isDayComplete(lesson, progress, state.attempts)) return false;
    if (progress.completedAt) return false;
    const updated: LessonProgress = {
      ...progress,
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const saved = await persist(() => getDB().progress.put(updated), state.setStorageError);
    if (saved === undefined) return false;
    set({
      progress: get().progress.map((item) => (item.day === day ? updated : item)),
    });
    const xp = await get().award("lesson", String(day), `Study day complete: ${lesson.title}`);
    await get().ensureCardsForDay(day);
    const event: ActivityEvent = {
      id: makeId(),
      kind: "lesson",
      label: `Day ${day} complete: ${lesson.title}`,
      detail: "Lesson, practical, and assessment requirements met",
      href: `/lessons/${day}`,
      createdAt: new Date().toISOString(),
    };
    await persist(() => getDB().activity.put(event), state.setStorageError);
    set({ activity: [event, ...get().activity] });
    get().rebuild();
    get().addToast({
      tone: "success",
      title: `Day ${day} complete`,
      message: xp ? `+${xp} XP · Requirements verified` : "Requirements verified.",
    });
    sound.play("complete");
    await get().checkAchievements();
    return true;
  },
}));
