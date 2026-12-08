import { describe, expect, it } from "vitest";
import { assessmentIdForDay, completionSummary, isDayComplete } from "@/lib/stats";
import { LESSONS } from "@/lib/curriculum";
import type { AssessmentAttempt, Lesson, LessonProgress } from "@/lib/types";

function attemptFor(assessmentId: string): AssessmentAttempt {
  return {
    id: `attempt-${assessmentId}`,
    assessmentId,
    kind: "daily",
    startedAt: "2026-12-07T10:00:00.000Z",
    submittedAt: "2026-12-07T10:10:00.000Z",
    durationSeconds: 600,
    answers: [],
    score: 8,
    maxScore: 10,
    percent: 80,
    passed: true,
  };
}

function progressFor(lesson: Lesson, extra: Partial<LessonProgress> = {}): LessonProgress {
  return {
    day: lesson.day,
    sections: lesson.sections.filter((section) => !section.optional).map((section) => section.id),
    practicalDoneAt: "2026-12-07T10:00:00.000Z",
    updatedAt: "2026-12-07T10:00:00.000Z",
    ...extra,
  };
}

describe("completion rules", () => {
  const lesson = LESSONS[0];

  it("does not mark a day complete without a practical and an assessment attempt", () => {
    const progress = progressFor(lesson, { practicalDoneAt: undefined });
    expect(isDayComplete(lesson, progress, [])).toBe(false);
    expect(isDayComplete(lesson, progressFor(lesson), [])).toBe(false);
  });

  it("marks a day complete only when sections, practical, and the attempt exist", () => {
    const needed = assessmentIdForDay(lesson);
    expect(needed).toBe(`daily-${lesson.day}`);
    const progress = progressFor(lesson);
    expect(isDayComplete(lesson, progress, [])).toBe(false);
    expect(isDayComplete(lesson, progress, [attemptFor(needed as string)])).toBe(true);
  });

  it("uses the weekly and final assessment ids where required", () => {
    expect(assessmentIdForDay({ ...lesson, day: 40, assessmentWeek: undefined } as Lesson)).toBe("final");
    expect(assessmentIdForDay({ ...lesson, day: 5, assessmentWeek: 1 } as Lesson)).toBe("week-1");
  });

  it("reports a completion breakdown weighted by sections, practical, and assessment", () => {
    const summary = completionSummary(lesson, progressFor(lesson, { practicalDoneAt: undefined }), []);
    expect(summary.sections).toEqual({ done: summary.sections.total, total: summary.sections.total, ok: true });
    expect(summary.practical.done).toBe(false);
    expect(summary.assessment.done).toBe(false);
    expect(summary.percent).toBe(55);
  });

  it("reports 100% for a fully complete day", () => {
    const needed = assessmentIdForDay(lesson) as string;
    const summary = completionSummary(lesson, progressFor(lesson), [attemptFor(needed)]);
    expect(summary.percent).toBe(100);
  });
});
