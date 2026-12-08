import { describe, expect, it } from "vitest";
import { evaluateQuestion, gradeAssessment, isAnswered, normalizeText, PASS_THRESHOLD } from "@/lib/grading";
import type { QuizQuestion } from "@/lib/types";

const base = {
  explanation: "Because.",
  topic: "Test",
  domain: "programming" as const,
  difficulty: 1 as const,
};

const mcq: QuizQuestion = { ...base, id: "q-mcq", type: "mcq", prompt: "Pick", options: ["a", "b"], correct: 1 };
const multi: QuizQuestion = { ...base, id: "q-multi", type: "multi", prompt: "Pick many", options: ["a", "b", "c"], correct: [0, 2] };
const tf: QuizQuestion = { ...base, id: "q-tf", type: "truefalse", prompt: "True?", correct: true };
const fill: QuizQuestion = { ...base, id: "q-fill", type: "fill", prompt: "Fill", correct: ["list", "array"] };
const order: QuizQuestion = { ...base, id: "q-order", type: "order", prompt: "Order", correct: ["a", "b", "c"] };
const open: QuizQuestion = { ...base, id: "q-open", type: "open", prompt: "Explain", modelAnswer: "A model answer", rubric: ["Mentions X"] };

describe("grading", () => {
  it("normalises whitespace, casing, quotes, and trailing punctuation", () => {
    expect(normalizeText("  Hello   World. ")).toBe("hello world");
    expect(normalizeText("“Quoted”")).toBe('"quoted"');
  });

  it("grades each objective question type", () => {
    expect(evaluateQuestion(mcq, 1).correct).toBe(true);
    expect(evaluateQuestion(mcq, 0).correct).toBe(false);
    expect(evaluateQuestion(multi, [2, 0]).correct).toBe(true);
    expect(evaluateQuestion(multi, [0]).correct).toBe(false);
    expect(evaluateQuestion(tf, true).correct).toBe(true);
    expect(evaluateQuestion(fill, "Array").correct).toBe(true);
    expect(evaluateQuestion(fill, "ARRAY.").correct).toBe(true);
    expect(evaluateQuestion(fill, "map").correct).toBe(false);
    expect(evaluateQuestion(order, ["a", "b", "c"]).correct).toBe(true);
    expect(evaluateQuestion(order, ["b", "a", "c"]).correct).toBe(false);
  });

  it("never invents marks for subjective answers", () => {
    const result = evaluateQuestion(open, "My attempt");
    expect(result.correct).toBeNull();
    expect(result.earned).toBe(0);
    expect(result.max).toBe(0);
  });

  it("treats blank answers correctly", () => {
    expect(isAnswered(fill, "  ")).toBe(false);
    expect(isAnswered(multi, [])).toBe(false);
    expect(isAnswered(mcq, 0)).toBe(true);
  });

  it("grades an assessment and excludes subjective questions from the max score", () => {
    const attempt = gradeAssessment([mcq, tf, open], { "q-mcq": 1, "q-tf": false }, {
      id: "attempt-1",
      assessmentId: "daily-1",
      kind: "daily",
      day: 1,
      startedAt: "2026-12-07T10:00:00.000Z",
      durationSeconds: 60,
    });
    expect(attempt.maxScore).toBe(2);
    expect(attempt.score).toBe(1);
    expect(attempt.percent).toBe(50);
    expect(attempt.passed).toBe(50 >= PASS_THRESHOLD);
    expect(attempt.answers.find((item) => item.questionId === "q-open")?.max).toBe(0);
  });

  it("marks a perfect attempt as passed", () => {
    const attempt = gradeAssessment([mcq, tf], { "q-mcq": 1, "q-tf": true }, {
      id: "attempt-2",
      assessmentId: "daily-1",
      kind: "daily",
      day: 1,
      startedAt: "2026-12-07T10:00:00.000Z",
      durationSeconds: 30,
    });
    expect(attempt.percent).toBe(100);
    expect(attempt.passed).toBe(true);
  });
});
