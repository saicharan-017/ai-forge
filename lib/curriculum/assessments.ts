import type { AssessmentContent, Lesson, QuizQuestion } from "../types";
import { mcq, openq, orderq, fillq, predictq } from "./helpers";
import { LATER_WEEKLY_EXTRAS } from "./weekly-extras";

/**
 * Scenario questions that are unique to weekly assessments.
 * Daily quizzes live with their lessons; weekly assessments combine both.
 */
export const WEEKLY_EXTRAS: Record<number, QuizQuestion[]> = {
  1: [
    mcq(
      "w1-x1",
      "Debugging",
      "programming",
      "A learner writes age = input('Age: ') and then age + 5. Which diagnosis is correct?",
      [
        "SyntaxError: input is misspelled",
        "TypeError: input returns text, not a number",
        "The program works because Python converts automatically",
        "IndexError: the age is outside the list",
      ],
      1,
      "input() returns a string. Convert with int() or float() before arithmetic.",
      2,
    ),
    predictq(
      "w1-x2",
      "Loops",
      "programming",
      "What is the final value of total?",
      "total = 0\nfor n in range(1, 5):\n    total += n\nprint(total)",
      "python",
      ["10"],
      "1 + 2 + 3 + 4 = 10. The stop value 5 is excluded.",
      2,
    ),
    mcq(
      "w1-x3",
      "Functions",
      "programming",
      "Which change makes this function reusable for any list?\n\ndef average(marks):\n    return sum(marks) / len(marks)",
      [
        "Hard-code five marks",
        "Guard against an empty list before dividing",
        "Print instead of return",
        "Move it into a while loop",
      ],
      1,
      "An empty list has length 0, so the division would fail. A guard makes the function robust.",
      2,
    ),
    orderq(
      "w1-x4",
      "Git workflow",
      "programming",
      "Put the basic Git workflow in order.",
      ["git status", "git add .", 'git commit -m "Add exercise"', "git push"],
      "You inspect changes, stage them, commit a snapshot, then push to the remote.",
      2,
    ),
    openq(
      "w1-x5",
      "Debugging reasoning",
      "programming",
      "A classmate says: 'My program runs, but the average is always wrong.' Describe the first three debugging steps you would take, and explain why logic errors cannot be caught by the Python interpreter.",
      "First, reproduce the issue with a small known input such as [10, 20, 30] where the expected average is 20. Second, print intermediate values (total, count, result) to locate the incorrect calculation. Third, compare the formula with the intended math and test boundary cases such as an empty list. Python can only validate syntax and runtime operations; it does not know the intended business rule, so a valid-but-wrong formula runs without an error.",
      [
        "Uses a small known input with an expected result",
        "Inspects intermediate values rather than guessing",
        "Explains that logic errors are valid code with incorrect reasoning",
      ],
    ),
  ],
  ...LATER_WEEKLY_EXTRAS,
};

const EXTRA_FINAL: QuizQuestion[] = [
  mcq(
    "final-x1",
    "End-to-end product reasoning",
    "product",
    "A user submits a career goal to your AI roadmap generator. Which sequence is the safest production design?",
    [
      "Send raw input directly to the model and display the response instantly",
      "Validate input, build a constrained prompt, validate structured output, then display with error handling",
      "Store the API key in browser localStorage for faster calls",
      "Hide all errors from the user to appear reliable",
    ],
    1,
    "Production AI products validate input and output, constrain the model, and handle failure transparently.",
    2,
  ),
  mcq(
    "final-x2",
    "Security",
    "backend",
    "Which practice protects a paid LLM API key?",
    [
      "Commit it to a private repository",
      "Embed it in client-side JavaScript",
      "Store it in a server-side environment variable",
      "Write it in a public README",
    ],
    2,
    "Keys must stay on the server in environment variables. Anything shipped to the browser can be inspected.",
    1,
  ),
  mcq(
    "final-x3",
    "RAG",
    "rag",
    "A RAG system returns an answer unsupported by the retrieved sources. What is the most appropriate first response?",
    [
      "Increase the model temperature",
      "Add a grounding constraint and require citations, then evaluate retrieval quality",
      "Remove citations to make the answer look cleaner",
      "Disable the retrieval step",
    ],
    1,
    "Grounding constraints, citations, and retrieval evaluation reduce unsupported claims. Temperature does not fix missing evidence.",
    2,
  ),
  orderq(
    "final-x4",
    "Deployment workflow",
    "product",
    "Order a basic production deployment workflow.",
    ["Configure environment variables", "Run tests and a production build", "Deploy to the host", "Verify the live URL and monitor errors"],
    "Configuration comes before deployment; tests and a build must pass; verification happens after deployment.",
    2,
  ),
  openq(
    "final-x5",
    "Capstone review",
    "product",
    "Describe how your capstone AI Career Roadmap Generator handles invalid input, model failure, and unsupported recommendations. Include one metric you would monitor after launch.",
    "A strong answer describes: (1) client and server validation of required fields and ranges; (2) a clear loading and error state with retry when the model call fails or times out; (3) a structured output schema plus a disclaimer that recommendations are educational guidance; (4) a metric such as successful roadmap generation rate, time to first roadmap, or percentage of users who complete the first milestone. The answer should avoid claiming guaranteed career outcomes.",
    [
      "Covers validation of user input",
      "Covers model failure and user-facing recovery",
      "Covers grounding or limitations of recommendations",
      "Names a concrete product metric",
    ],
  ),
];

function pickSpread<T>(pool: T[], count: number): T[] {
  if (pool.length <= count) return [...pool];
  return Array.from({ length: count }, (_, i) => pool[Math.floor((i * pool.length) / count)]);
}

export function buildDailyAssessment(lesson: Lesson): AssessmentContent {
  return {
    id: `daily-${lesson.day}`,
    kind: "daily",
    title: `Day ${lesson.day} knowledge check`,
    description: `A short check of today's concepts: ${lesson.title}.`,
    day: lesson.day,
    minutes: 20,
    questions: lesson.quiz,
    targetScore: 70,
  };
}

export function buildWeeklyAssessment(week: number, lessons: Lesson[]): AssessmentContent | null {
  const weekLessons = lessons.filter((lesson) => lesson.week === week);
  if (weekLessons.length === 0) return null;
  const pool = weekLessons.flatMap((lesson) => lesson.quiz);
  const selected = pickSpread(pool, 6);
  const extras = WEEKLY_EXTRAS[week] ?? [];
  const assessmentDay = weekLessons.find((lesson) => lesson.assessmentWeek === week) ?? weekLessons[weekLessons.length - 1];
  return {
    id: `week-${week}`,
    kind: "weekly",
    title: `Week ${week} assessment`,
    description: "Concept questions, a debugging or scenario task, and a hands-on coding challenge.",
    week,
    minutes: 30,
    questions: [...selected, ...extras],
    codingTask: assessmentDay?.exercise,
    targetScore: 70,
  };
}

export function buildFinalAssessment(lessons: Lesson[]): AssessmentContent {
  const pool = lessons.flatMap((lesson) => lesson.quiz);
  const selected = pickSpread(pool, 15).filter((q) => q.type !== "open");
  const finalDay = lessons.find((lesson) => lesson.day === 40);
  return {
    id: "final",
    kind: "final",
    title: "Final comprehensive assessment",
    description:
      "A balanced assessment across programming, web development, backend, AI, RAG, agents, product thinking, security, and debugging, followed by the capstone review.",
    day: 40,
    minutes: 60,
    questions: [...selected, ...EXTRA_FINAL],
    codingTask: finalDay?.exercise,
    targetScore: 70,
  };
}

export function buildAllAssessments(lessons: Lesson[]): AssessmentContent[] {
  const dailies = lessons.map(buildDailyAssessment);
  const weeklies = Array.from({ length: 8 }, (_, i) => buildWeeklyAssessment(i + 1, lessons)).filter(
    (a): a is AssessmentContent => Boolean(a),
  );
  return [...dailies, ...weeklies, buildFinalAssessment(lessons)];
}

export function getAssessment(id: string, lessons: Lesson[]): AssessmentContent | null {
  if (id.startsWith("daily-")) {
    const day = Number(id.replace("daily-", ""));
    const lesson = lessons.find((l) => l.day === day);
    return lesson ? buildDailyAssessment(lesson) : null;
  }
  if (id.startsWith("week-")) {
    return buildWeeklyAssessment(Number(id.replace("week-", "")), lessons);
  }
  if (id === "final") return buildFinalAssessment(lessons);
  return null;
}

export function assessmentQuestionsForTopic(topic: string, lessons: Lesson[]): QuizQuestion[] {
  return lessons.flatMap((lesson) => lesson.quiz).filter((q) => q.topic === topic);
}

export { fillq };
