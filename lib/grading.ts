import type { AnswerRecord, AssessmentAttempt, QuizQuestion } from "./types";

export const PASS_THRESHOLD = 70;

export function normalizeText(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[.;]$/, "");
}

export interface QuestionResult {
  correct: boolean | null;
  earned: number;
  max: number;
}

export function evaluateQuestion(question: QuizQuestion, answer: unknown): QuestionResult {
  const a = answer;
  switch (question.type) {
    case "mcq": {
      const ok = typeof a === "number" && a === question.correct;
      return { correct: ok, earned: ok ? 1 : 0, max: 1 };
    }
    case "truefalse": {
      const ok = typeof a === "boolean" && a === question.correct;
      return { correct: ok, earned: ok ? 1 : 0, max: 1 };
    }
    case "multi": {
      const expected = Array.isArray(question.correct) ? (question.correct as number[]) : [];
      const given = Array.isArray(a) ? (a as number[]) : [];
      const ok =
        expected.length === given.length &&
        [...expected].sort((x, y) => x - y).every((v, i) => v === [...given].sort((x, y) => x - y)[i]);
      return { correct: ok, earned: ok ? 1 : 0, max: 1 };
    }
    case "fill":
    case "predict": {
      const accepted = Array.isArray(question.correct)
        ? (question.correct as (string | number)[]).map(String)
        : [String(question.correct ?? "")];
      const ok = accepted.some((item) => normalizeText(item) === normalizeText(a));
      return { correct: ok, earned: ok ? 1 : 0, max: 1 };
    }
    case "order": {
      const expected = Array.isArray(question.correct) ? (question.correct as string[]) : [];
      const given = Array.isArray(a) ? (a as string[]) : [];
      const ok = expected.length === given.length && expected.every((item, i) => item === given[i]);
      return { correct: ok, earned: ok ? 1 : 0, max: 1 };
    }
    case "open":
      // Subjective answers are self-assessed with a rubric. They never produce invented objective marks.
      return { correct: null, earned: 0, max: 0 };
    default:
      return { correct: false, earned: 0, max: 1 };
  }
}

export function gradeAssessment(
  questions: QuizQuestion[],
  answers: Record<string, unknown>,
  meta: { id: string; assessmentId: string; kind: AssessmentAttempt["kind"]; day?: number; week?: number; startedAt: string; durationSeconds: number },
): AssessmentAttempt {
  const records: AnswerRecord[] = questions.map((q) => {
    const result = evaluateQuestion(q, answers[q.id]);
    return {
      questionId: q.id,
      topic: q.topic,
      domain: q.domain,
      correct: result.correct,
      answer: answers[q.id] ?? null,
      earned: result.earned,
      max: result.max,
    };
  });
  const maxScore = records.reduce((sum, r) => sum + r.max, 0);
  const score = records.reduce((sum, r) => sum + r.earned, 0);
  const percent = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  return {
    ...meta,
    submittedAt: new Date().toISOString(),
    answers: records,
    score,
    maxScore,
    percent,
    passed: percent >= PASS_THRESHOLD,
  };
}

export function blankAnswer(question: QuizQuestion): unknown {
  if (question.type === "multi" || question.type === "order") return [];
  if (question.type === "truefalse") return undefined;
  if (question.type === "open" || question.type === "fill" || question.type === "predict") return "";
  return undefined;
}

export function isAnswered(question: QuizQuestion, answer: unknown): boolean {
  if (answer === undefined || answer === null) return false;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "string") return answer.trim().length > 0;
  return true;
}
