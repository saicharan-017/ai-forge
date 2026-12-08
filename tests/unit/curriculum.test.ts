import { describe, expect, it } from "vitest";
import { LESSONS, PROJECTS, WEEKS } from "@/lib/curriculum";

describe("curriculum integrity", () => {
  it("ships exactly 40 consecutive study days", () => {
    expect(LESSONS).toHaveLength(40);
    expect(LESSONS.map((lesson) => lesson.day)).toEqual(Array.from({ length: 40 }, (_, index) => index + 1));
  });

  it("assigns every day to a valid week and a 120 minute budget", () => {
    for (const lesson of LESSONS) {
      expect(lesson.week).toBeGreaterThanOrEqual(1);
      expect(lesson.week).toBeLessThanOrEqual(8);
      expect(lesson.minutes).toBe(120);
      expect(lesson.title.length).toBeGreaterThan(3);
    }
    expect(WEEKS).toHaveLength(8);
  });

  it("gives every day a complete, unique section set with objectives and practice", () => {
    for (const lesson of LESSONS) {
      const ids = lesson.sections.map((section) => section.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(lesson.sections.length).toBeGreaterThanOrEqual(4);
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(3);
      expect(lesson.workedExamples.length).toBeGreaterThanOrEqual(2);
      expect(lesson.guidedPractice.steps.length).toBeGreaterThanOrEqual(4);
      expect(lesson.cheatsheet.length).toBeGreaterThanOrEqual(4);
      expect(lesson.glossary.length).toBeGreaterThanOrEqual(4);
      expect(lesson.resources.length).toBeGreaterThanOrEqual(2);
      expect(lesson.exercise.id.length).toBeGreaterThan(0);
    }
  });

  it("gives every day at least eight assessment questions with explanations", () => {
    for (const lesson of LESSONS) {
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(8);
      for (const question of lesson.quiz) {
        expect(question.id.length).toBeGreaterThan(0);
        expect(question.prompt.length).toBeGreaterThan(0);
        expect(question.explanation.length).toBeGreaterThan(0);
      }
    }
  });

  it("marks the assessment days and gives them a weekly project", () => {
    const assessmentDays = [5, 10, 15, 20, 25, 30, 35, 40];
    for (const day of assessmentDays) {
      const lesson = LESSONS.find((item) => item.day === day);
      expect(lesson).toBeDefined();
      expect(lesson?.assessmentWeek).toBe(Math.ceil(day / 5));
      expect(lesson?.weeklyProject?.checklist.length).toBeGreaterThanOrEqual(4);
    }
    for (const lesson of LESSONS.filter((item) => !assessmentDays.includes(item.day))) {
      expect(lesson.assessmentWeek).toBeUndefined();
    }
  });

  it("ships seven projects with milestones and requirements", () => {
    expect(PROJECTS).toHaveLength(7);
    for (const project of PROJECTS) {
      expect(project.milestones.length).toBeGreaterThanOrEqual(3);
      expect(project.features.length).toBeGreaterThanOrEqual(3);
      expect(project.acceptanceCriteria.length).toBeGreaterThanOrEqual(3);
      expect(project.testingChecklist.length).toBeGreaterThanOrEqual(3);
    }
    expect(PROJECTS.filter((project) => project.isCapstone)).toHaveLength(1);
  });
});
