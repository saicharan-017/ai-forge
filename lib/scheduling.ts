import { addDays, isWeekendKey, nextWeekday, todayKey, weekdayOf } from "./date";
import type { Profile, ScheduleOverride, StudyDay, Lesson } from "./types";

export const TOTAL_DAYS = 40;
export const TOTAL_WEEKS = 8;

export interface ScheduleEntry {
  day: number;
  date: string;
  week: number;
}

/** Generates exactly 40 weekday study dates from the start date. Weekends are skipped. */
export function generateSchedule(
  startDate: string,
  studyWeekdays: number[] = [1, 2, 3, 4, 5],
  days = TOTAL_DAYS,
): ScheduleEntry[] {
  const weekdays = studyWeekdays.length > 0 ? [...new Set(studyWeekdays)].sort() : [1, 2, 3, 4, 5];
  const entries: ScheduleEntry[] = [];
  let cursor = nextWeekday(startDate, weekdays);
  while (entries.length < days) {
    if (weekdays.includes(weekdayOf(cursor))) {
      const day = entries.length + 1;
      entries.push({ day, date: cursor, week: Math.ceil(day / 5) });
    }
    cursor = addDays(cursor, 1);
  }
  return entries;
}

export function applyOverrides(schedule: ScheduleEntry[], overrides: ScheduleOverride[]): ScheduleEntry[] {
  const map = new Map(overrides.map((o) => [o.day, o.date]));
  return schedule
    .map((entry) => ({ ...entry, date: map.get(entry.day) ?? entry.date }))
    .sort((a, b) => (a.date === b.date ? a.day - b.day : a.date < b.date ? -1 : 1));
}

export function effectiveSchedule(profile: Profile, overrides: ScheduleOverride[]): ScheduleEntry[] {
  return applyOverrides(generateSchedule(profile.startDate, profile.studyWeekdays), overrides);
}

export interface CalendarDay extends StudyDay {
  week: number;
  lessonTitle: string;
}

export function buildCalendar(
  profile: Profile,
  lessons: Lesson[],
  overrides: ScheduleOverride[],
  isComplete: (day: number) => boolean,
  today = todayKey(),
): CalendarDay[] {
  const schedule = effectiveSchedule(profile, overrides);
  const titleMap = new Map(lessons.map((l) => [l.day, l.title]));
  const nextPending = schedule.find((s) => !isComplete(s.day) && s.date >= today);
  return schedule.map((entry) => {
    const completed = isComplete(entry.day);
    const isToday = entry.date === today;
    const isPast = entry.date < today;
    let status: StudyDay["status"];
    if (completed) status = "completed";
    else if (isToday) status = "current";
    else if (isPast) status = "missed";
    else if (nextPending?.day === entry.day) status = "current";
    else status = "upcoming";
    return {
      ...entry,
      isToday,
      isPast,
      status,
      title: titleMap.get(entry.day) ?? `Day ${entry.day}`,
      lessonTitle: titleMap.get(entry.day) ?? `Day ${entry.day}`,
    };
  });
}

/** Finds the best learning day for "today": scheduled today, else the next pending, else the last incomplete. */
export function resolveTodayDay(
  calendar: CalendarDay[],
  isComplete: (day: number) => boolean,
  today = todayKey(),
): number {
  const exact = calendar.find((d) => d.date === today);
  if (exact) return exact.day;
  const next = calendar.find((d) => d.date > today && !isComplete(d.day));
  if (next) return next.day;
  const nextAny = calendar.find((d) => !isComplete(d.day));
  return nextAny?.day ?? TOTAL_DAYS;
}

export function validationForReschedule(
  day: number,
  newDate: string,
  profile: Profile,
  schedule: ScheduleEntry[],
): string | null {
  if (isWeekendKey(newDate) && !profile.studyWeekdays.includes(weekdayOf(newDate))) {
    return "Choose a study weekday. Weekend rest days are protected by default.";
  }
  if (!profile.studyWeekdays.includes(weekdayOf(newDate))) {
    return "That date is not one of your selected study weekdays.";
  }
  const clash = schedule.find((entry) => entry.day !== day && entry.date === newDate);
  if (clash) return `Day ${clash.day} is already scheduled on ${newDate}.`;
  return null;
}

export interface StreakResult {
  current: number;
  longest: number;
}

/**
 * Weekday streaks. Weekends are not part of the schedule, so they never break a streak.
 * An incomplete study day in the past resets the current streak; today's pending day does not.
 */
export function computeStreaks(
  schedule: ScheduleEntry[],
  isComplete: (day: number) => boolean,
  today = todayKey(),
): StreakResult {
  const sorted = [...schedule].sort((a, b) => (a.date < b.date ? -1 : 1));
  let longest = 0;
  let run = 0;
  let current = 0;
  for (const entry of sorted) {
    if (isComplete(entry.day)) {
      run += 1;
      longest = Math.max(longest, run);
    } else if (entry.date < today) {
      run = 0;
    }
  }
  current = run;
  // If today's (or a future) incomplete day follows a complete run, the run above is the current streak.
  const pastDays = sorted.filter((entry) => entry.date <= today);
  if (pastDays.length > 0) {
    let trailing = 0;
    for (let i = pastDays.length - 1; i >= 0; i -= 1) {
      const entry = pastDays[i];
      if (isComplete(entry.day)) trailing += 1;
      else if (entry.date === today) continue; // today still in progress
      else break;
    }
    current = trailing;
  }
  return { current, longest: Math.max(longest, current) };
}

export function weekOfDay(day: number): number {
  return Math.ceil(day / 5);
}

export function weekDays(week: number): number[] {
  const start = (week - 1) * 5 + 1;
  return [start, start + 1, start + 2, start + 3, start + 4];
}
