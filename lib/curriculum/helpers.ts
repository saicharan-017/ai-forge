import type {
  CodingExercise,
  QuizQuestion,
  RunLanguage,
  SkillDomain,
  TestCase,
} from "../types";

export function mcq(
  id: string,
  topic: string,
  domain: SkillDomain,
  prompt: string,
  options: string[],
  correct: number,
  explanation: string,
  difficulty: 1 | 2 | 3 = 1,
): QuizQuestion {
  return { id, type: "mcq", topic, domain, prompt, options, correct, explanation, difficulty };
}

export function multi(
  id: string,
  topic: string,
  domain: SkillDomain,
  prompt: string,
  options: string[],
  correct: number[],
  explanation: string,
  difficulty: 1 | 2 | 3 = 2,
): QuizQuestion {
  return { id, type: "multi", topic, domain, prompt, options, correct, explanation, difficulty };
}

export function tf(
  id: string,
  topic: string,
  domain: SkillDomain,
  prompt: string,
  correct: boolean,
  explanation: string,
  difficulty: 1 | 2 | 3 = 1,
): QuizQuestion {
  return { id, type: "truefalse", topic, domain, prompt, correct, explanation, difficulty };
}

export function fillq(
  id: string,
  topic: string,
  domain: SkillDomain,
  prompt: string,
  accepted: string | string[],
  explanation: string,
  difficulty: 1 | 2 | 3 = 1,
): QuizQuestion {
  return { id, type: "fill", topic, domain, prompt, correct: accepted, explanation, difficulty };
}

export function predictq(
  id: string,
  topic: string,
  domain: SkillDomain,
  prompt: string,
  code: string,
  language: RunLanguage,
  accepted: string | string[],
  explanation: string,
  difficulty: 1 | 2 | 3 = 2,
): QuizQuestion {
  return { id, type: "predict", topic, domain, prompt, code, language, correct: accepted, explanation, difficulty };
}

export function orderq(
  id: string,
  topic: string,
  domain: SkillDomain,
  prompt: string,
  ordered: string[],
  explanation: string,
  difficulty: 1 | 2 | 3 = 2,
): QuizQuestion {
  return { id, type: "order", topic, domain, prompt, options: ordered, correct: ordered, explanation, difficulty };
}

export function openq(
  id: string,
  topic: string,
  domain: SkillDomain,
  prompt: string,
  modelAnswer: string,
  rubric: string[],
): QuizQuestion {
  return {
    id,
    type: "open",
    topic,
    domain,
    prompt,
    correct: undefined,
    explanation: "This is a self-assessed question. Compare your answer with the model answer and the rubric.",
    difficulty: 3,
    modelAnswer,
    rubric,
  };
}

export function stdoutTest(name: string, expected: string, stdin?: string, hidden = false): TestCase {
  return {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
    mode: "stdout",
    expected: expected.trim(),
    stdin,
    hidden,
  };
}

export function functionTest(name: string, args: unknown[], expected: unknown, hidden = false): TestCase {
  return {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
    mode: "function",
    args,
    expected: JSON.stringify(expected),
    hidden,
  };
}

export function exercise(input: CodingExercise): CodingExercise {
  return input;
}

export function sectionText(paragraphs: string[]): { type: "text"; content: string }[] {
  return paragraphs.map((content) => ({ type: "text" as const, content }));
}
