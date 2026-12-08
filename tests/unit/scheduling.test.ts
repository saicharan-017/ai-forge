import { describe, expect, it } from "vitest";
import {
  applyOverrides,
  computeStreaks,
  generateSchedule,
  validationForReschedule,
  weekDays,
  weekOfDay,
  type ScheduleEntry,
} from "@/lib/scheduling";
import { weekdayOf } from "@/lib/date";
import type { Profile } from "@/lib/types";

const profile: Profile = {
  id: "me",
  name: "Test",
  experience: "none",
  careerGoal: "AI Product Engineer",
  startDate: "2026-12-07",
  studyWeekdays: [1, 2, 3, 4, 5],
  dailyMinutes: 120,
  preferredTime: "evening",
  explanationLanguage: "english",
  soundEnabled: false,
  createdAt: "2026-12-01T00:00:00.000Z",
};

describe("scheduling", () => {
  it("generates 40 weekday study dates and skips weekends", () => {
    const schedule = generateSchedule("2026-12-07", [1, 2, 3, 4, 5], 40);
    expect(schedule).toHaveLength(40);
    expect(schedule[0]).toEqual({ day: 1, date: "2026-12-07", week: 1 });
    expect(schedule[4]).toEqual({ day: 5, date: "2026-12-11", week: 1 });
    expect(schedule[5]).toEqual({ day: 6, date: "2026-12-14", week: 2 });
    for (const entry of schedule) {
      expect(weekdayOf(entry.date)).toBeLessThanOrEqual(5);
    }
  });

  it("starts on the next allowed study weekday when the start date is a weekend", () => {
    const schedule = generateSchedule("2026-12-12", [1, 2, 3, 4, 5], 3);
    expect(schedule[0].date).toBe("2026-12-14");
  });

  it("applies reschedule overrides and keeps the list sorted by date", () => {
    const schedule = generateSchedule("2026-12-07", [1, 2, 3, 4, 5], 3);
    const shifted = applyOverrides(schedule, [
      { day: 1, date: "2026-12-09", reason: "Moved", updatedAt: "2026-12-01T00:00:00.000Z" },
    ]);
    expect(shifted.map((item) => item.date)).toEqual(["2026-12-08", "2026-12-09", "2026-12-09"]);
    expect(shifted.map((item) => item.day)).toEqual([2, 1, 3]);
  });

  it("validates reschedule requests against weekends and clashes", () => {
    const schedule = generateSchedule("2026-12-07", [1, 2, 3, 4, 5], 3);
    expect(validationForReschedule(1, "2026-12-12", profile, schedule)).toMatch(/weekend/i);
    expect(validationForReschedule(1, "2026-12-08", profile, schedule)).toMatch(/Day 2/);
    expect(validationForReschedule(1, "2026-12-17", profile, schedule)).toBeNull();
  });

  it("counts weekday streaks without letting weekends break them", () => {
    const schedule: ScheduleEntry[] = [
      { day: 1, date: "2026-12-07", week: 1 },
      { day: 2, date: "2026-12-08", week: 1 },
      { day: 3, date: "2026-12-09", week: 1 },
      { day: 4, date: "2026-12-10", week: 1 },
      { day: 5, date: "2026-12-14", week: 1 },
    ];
    const complete = new Set([1, 2, 3]);
    const streak = computeStreaks(schedule, (day) => complete.has(day), "2026-12-10");
    // Days 1-3 are complete, day 4 is today and still pending, the weekend is not a study day.
    expect(streak.current).toBe(3);
    expect(streak.longest).toBe(3);
  });

  it("resets the current streak after a missed past study day", () => {
    const schedule: ScheduleEntry[] = [
      { day: 1, date: "2026-12-07", week: 1 },
      { day: 2, date: "2026-12-08", week: 1 },
      { day: 3, date: "2026-12-09", week: 1 },
    ];
    const complete = new Set([1, 3]);
    const streak = computeStreaks(schedule, (day) => complete.has(day), "2026-12-10");
    expect(streak.current).toBe(1);
    expect(streak.longest).toBe(1);
  });

  it("maps days to weeks", () => {
    expect(weekOfDay(1)).toBe(1);
    expect(weekOfDay(5)).toBe(1);
    expect(weekOfDay(6)).toBe(2);
    expect(weekOfDay(40)).toBe(8);
    expect(weekDays(1)).toEqual([1, 2, 3, 4, 5]);
    expect(weekDays(8)).toEqual([36, 37, 38, 39, 40]);
  });
});
