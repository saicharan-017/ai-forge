import { COMPLETE_DAYS, TOTAL_WEEKS } from "./curriculum/constants";
import { weekDays } from "./scheduling";
import type {
  AssessmentAttempt,
  CodeSubmission,
  FlashcardState,
  Lesson,
  LessonProgress,
  MilestoneProgress,
  Project,
  SkillDomain,
  UserNote,
  XPLedgerEntry,
} from "./types";
import { levelForXP } from "./xp";

export const ASSESSMENT_TARGET = 70;

export function assessmentIdForDay(lesson: Lesson): string | null {
  if (lesson.day === 40) return "final";
  if (lesson.assessmentWeek) return `week-${lesson.assessmentWeek}`;
  return `daily-${lesson.day}`;
}

export function hasRequiredAttempt(lesson: Lesson, attempts: AssessmentAttempt[]): boolean {
  if (lesson.day === 40) return attempts.some((a) => a.assessmentId === "final");
  if (lesson.assessmentWeek) return attempts.some((a) => a.assessmentId === `week-${lesson.assessmentWeek}`);
  return attempts.some((a) => a.assessmentId === `daily-${lesson.day}`);
}

export function isDayComplete(lesson: Lesson, progress: LessonProgress | undefined, attempts: AssessmentAttempt[]): boolean {
  if (!progress) return false;
  const requiredSections = lesson.sections.filter((s) => !s.optional).map((s) => s.id);
  const allSections = requiredSections.every((id) => progress.sections.includes(id));
  const practical = Boolean(progress.practicalDoneAt);
  const assessment = hasRequiredAttempt(lesson, attempts);
  return allSections && practical && assessment;
}

export function completionSummary(lesson: Lesson, progress: LessonProgress | undefined, attempts: AssessmentAttempt[]) {
  const requiredSections = lesson.sections.filter((s) => !s.optional);
  const doneSections = requiredSections.filter((s) => progress?.sections.includes(s.id));
  const practical = Boolean(progress?.practicalDoneAt);
  const assessment = hasRequiredAttempt(lesson, attempts);
  return {
    sections: { done: doneSections.length, total: requiredSections.length, ok: doneSections.length === requiredSections.length },
    practical: { done: practical, ok: practical },
    assessment: { done: assessment, ok: assessment },
    percent: Math.round(
      ((doneSections.length / Math.max(1, requiredSections.length)) * 0.55 + (practical ? 0.25 : 0) + (assessment ? 0.2 : 0)) * 100,
    ),
  };
}

export const DOMAIN_LABELS: Record<SkillDomain, string> = {
  programming: "Programming",
  frontend: "Frontend",
  backend: "Backend",
  ai: "AI & LLMs",
  rag: "RAG",
  agents: "Agents",
  product: "Product",
};

export interface SkillSignal {
  domain: SkillDomain;
  label: string;
  content: number;
  accuracy: number | null;
  readiness: number;
}

export interface WeakTopic {
  topic: string;
  domain: SkillDomain;
  accuracy: number;
  attempts: number;
  wrong: number;
}

export interface WeeklyPerformance {
  week: number;
  percent: number | null;
  attempts: number;
}

export interface ForgeStats {
  completedSet: Set<number>;
  completedDays: number;
  overallPercent: number;
  lessonsRead: number;
  minutesStudied: number;
  hoursStudied: number;
  totalXP: number;
  level: ReturnType<typeof levelForXP>;
  currentStreak: number;
  longestStreak: number;
  quizzesTaken: number;
  quizzesPassed: number;
  avgQuizPercent: number | null;
  codingPassed: number;
  codingAttempts: number;
  weeklyByWeek: WeeklyPerformance[];
  skills: SkillSignal[];
  weakTopics: WeakTopic[];
  recentAttempts: AssessmentAttempt[];
  milestonesDone: number;
  weeksComplete: number;
  cardsReviewed: number;
  averageScore: number | null;
  totalStudyDays: number;
  remainingDays: number;
  remainingHours: number;
  xpByKind: Record<string, number>;
}

export function computeStats(args: {
  lessons: Lesson[];
  progress: LessonProgress[];
  attempts: AssessmentAttempt[];
  sessions: { seconds: number }[];
  xp: XPLedgerEntry[];
  submissions: CodeSubmission[];
  milestones: MilestoneProgress[];
  cards: FlashcardState[];
  notes: UserNote[];
  projects: Project[];
  streak: { current: number; longest: number };
}): ForgeStats {
  const progressByDay = new Map(args.progress.map((p) => [p.day, p]));
  const completedSet = new Set<number>();
  for (const lesson of args.lessons) {
    if (isDayComplete(lesson, progressByDay.get(lesson.day), args.attempts)) completedSet.add(lesson.day);
  }
  const completedDays = completedSet.size;
  const overallPercent = Math.round((completedDays / COMPLETE_DAYS) * 100);
  const lessonsRead = args.progress.filter((p) => p.readAt).length;
  const minutesStudied = Math.round(args.sessions.reduce((sum, s) => sum + (s.seconds || 0), 0) / 60);
  const hoursStudied = Math.round((minutesStudied / 60) * 10) / 10;
  const totalXP = args.xp.reduce((sum, e) => sum + e.amount, 0);
  const level = levelForXP(totalXP);
  const xpByKind = args.xp.reduce<Record<string, number>>((acc, e) => {
    acc[e.kind] = (acc[e.kind] ?? 0) + e.amount;
    return acc;
  }, {});
  const dailyAndWeekly = args.attempts.filter((a) => a.kind !== "final" || a.maxScore > 0);
  const quizzesPassed = args.attempts.filter((a) => a.passed).length;
  const avgQuizPercent =
    args.attempts.length > 0
      ? Math.round(args.attempts.reduce((sum, a) => sum + a.percent, 0) / args.attempts.length)
      : null;
  const passedExercises = new Set(args.submissions.filter((s) => s.passed).map((s) => s.exerciseId));

  // Domain content coverage (lessons tagged with a domain) and assessment accuracy.
  const domains: SkillDomain[] = ["programming", "frontend", "backend", "ai", "rag", "agents", "product"];
  const domainContent = new Map<SkillDomain, { done: number; total: number }>();
  for (const domain of domains) domainContent.set(domain, { done: 0, total: 0 });
  for (const lesson of args.lessons) {
    for (const domain of lesson.domains) {
      const entry = domainContent.get(domain)!;
      entry.total += 1;
      if (completedSet.has(lesson.day)) entry.done += 1;
    }
  }
  const domainAccuracy = new Map<SkillDomain, { correct: number; total: number }>();
  for (const attempt of args.attempts) {
    for (const answer of attempt.answers) {
      if (answer.max === 0) continue;
      const entry = domainAccuracy.get(answer.domain) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (answer.correct) entry.correct += 1;
      domainAccuracy.set(answer.domain, entry);
    }
  }
  const skills: SkillSignal[] = domains.map((domain) => {
    const contentEntry = domainContent.get(domain)!;
    const content = contentEntry.total > 0 ? contentEntry.done / contentEntry.total : 0;
    const accEntry = domainAccuracy.get(domain);
    const accuracy = accEntry && accEntry.total > 0 ? accEntry.correct / accEntry.total : null;
    const readiness = Math.round((content * 0.35 + (accuracy ?? 0) * 0.65) * 100);
    return { domain, label: DOMAIN_LABELS[domain], content: Math.round(content * 100), accuracy, readiness };
  });

  const topicMap = new Map<string, { topic: string; domain: SkillDomain; correct: number; total: number }>();
  for (const attempt of args.attempts) {
    for (const answer of attempt.answers) {
      if (answer.max === 0) continue;
      const entry = topicMap.get(answer.topic) ?? { topic: answer.topic, domain: answer.domain, correct: 0, total: 0 };
      entry.total += 1;
      if (answer.correct) entry.correct += 1;
      topicMap.set(answer.topic, entry);
    }
  }
  const weakTopics: WeakTopic[] = [...topicMap.values()]
    .filter((entry) => entry.total >= 2 && entry.correct / entry.total < ASSESSMENT_TARGET / 100)
    .map((entry) => ({
      topic: entry.topic,
      domain: entry.domain,
      accuracy: Math.round((entry.correct / entry.total) * 100),
      attempts: entry.total,
      wrong: entry.total - entry.correct,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 6);

  const weeklyByWeek: WeeklyPerformance[] = Array.from({ length: TOTAL_WEEKS }, (_, i) => {
    const week = i + 1;
    const weekAttempts = args.attempts.filter((a) => a.kind === "weekly" && a.week === week);
    const latest = [...weekAttempts].sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1))[0];
    return { week, percent: latest?.percent ?? null, attempts: weekAttempts.length };
  });

  let weeksComplete = 0;
  for (let week = 1; week <= TOTAL_WEEKS; week += 1) {
    if (weekDays(week).every((day) => completedSet.has(day))) weeksComplete += 1;
  }

  const remainingDays = COMPLETE_DAYS - completedDays;
  return {
    completedSet,
    completedDays,
    overallPercent,
    lessonsRead,
    minutesStudied,
    hoursStudied,
    totalXP,
    level,
    currentStreak: args.streak.current,
    longestStreak: args.streak.longest,
    quizzesTaken: dailyAndWeekly.length,
    quizzesPassed,
    avgQuizPercent,
    codingPassed: passedExercises.size,
    codingAttempts: args.submissions.length,
    weeklyByWeek,
    skills,
    weakTopics,
    recentAttempts: [...args.attempts].sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1)).slice(0, 6),
    milestonesDone: new Set(args.milestones.filter((m) => m.done).map((m) => m.id)).size,
    weeksComplete,
    cardsReviewed: args.cards.filter((c) => c.lastReviewedAt).length,
    averageScore: avgQuizPercent,
    totalStudyDays: COMPLETE_DAYS,
    remainingDays,
    remainingHours: Math.round((remainingDays * 2) * 10) / 10,
    xpByKind,
  };
}

export function skillForDay(lesson: Lesson, stats: ForgeStats): SkillSignal[] {
  return stats.skills.filter((skill) => lesson.domains.includes(skill.domain));
}

export function nextMilestone(projects: Project[], milestones: MilestoneProgress[]) {
  const done = new Set(milestones.filter((m) => m.done).map((m) => m.id));
  for (const project of [...projects].sort((a, b) => a.order - b.order)) {
    for (const milestone of project.milestones) {
      if (!done.has(`${project.id}:${milestone.id}`)) {
        return { project, milestone };
      }
    }
  }
  return null;
}

export function achievementStats(stats: ForgeStats, notesCount: number): import("./types").AchievementStats {
  return {
    completedDays: stats.completedDays,
    lessonsRead: stats.lessonsRead,
    quizzesPassed: stats.quizzesPassed,
    codingPassed: stats.codingPassed,
    xp: stats.totalXP,
    streak: stats.currentStreak,
    longestStreak: stats.longestStreak,
    milestonesDone: stats.milestonesDone,
    weeksComplete: stats.weeksComplete,
    notes: notesCount,
    revisions: stats.cardsReviewed,
  };
}
