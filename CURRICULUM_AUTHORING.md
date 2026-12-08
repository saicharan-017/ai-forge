# AI FORGE curriculum authoring specification

This document is the contract for every lesson file in `lib/curriculum/days/`.
Read `lib/types.ts` (Lesson, Block, QuizQuestion, CodingExercise), `lib/curriculum/helpers.ts`,
and `lib/curriculum/days/day01.ts` through `day05.ts` before writing.

## Non-negotiable quality rules

- Write for a complete beginner. Define every term the first time it appears.
- Use plain, direct English. No hype, no promises of jobs or mastery.
- Never use emojis. Never invent statistics, salaries, user counts, or fake testimonials.
- Every code sample must be correct and runnable in the concept it teaches.
- Every quiz answer explanation must teach the reason, not just state the answer.
- Keep the AI FORGE visual/voice style: calm, precise, practical, product-focused.
- `telugu` is one short Telugu explanation (Telugu script) that keeps technical terms in English.
- No placeholders, no "TODO", no lorem ipsum, no empty sections.
- Content must be original. Do not copy long passages from documentation.

## File shape

```ts
import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, openq, orderq, predictq, stdoutTest, tf } from "../helpers";

export const day06: Lesson = { ... };
```

Only import the helpers you use. Export exactly one lesson constant named `dayNN`
with zero padding (day06, day07, ... day40).

## Required Lesson fields (all mandatory)

- `day`, `week`, `title`, `subtitle` (one sentence), `domains` (from SkillDomain union), `minutes: 120`
- `objectives`: 4–5 measurable outcomes starting with verbs.
- `prerequisites`: 1–3 concrete prior days/skills.
- `why`: 2–4 sentences on why this matters for AI product engineering.
- `analogy`: a concrete everyday analogy.
- `simpler`: a shorter, easier re-explanation.
- `telugu`: 2–3 Telugu sentences.
- `realProduct`: 2–3 sentences connecting to a real shipped product.
- `sections`: 4–5 sections. Required sections are not optional. You may add at most one optional section.
  Each section has `id` (`dNN-s1`), `title`, `minutes` that sum to about 100 (the remaining 20 min is
  practice/assessment), and `blocks`.
- `workedExamples`: 2 examples with `title`, `language`, `code`, `output`, `walkthrough` (3–5 steps).
- `mistakes`: 3 entries with `mistake`, `why`, `fix`.
- `guidedPractice`: `title` + 5–7 concrete `steps` the learner performs in their own environment.
- `exercise`: one CodingExercise (see below).
- `quiz`: exactly 8 questions, mixed types (at least 2 `mcq`, at least 1 `predict` or `fill`, at least 1
  `truefalse`). Use `mcq`, `tf`, `fillq`, `predictq`, `orderq`, `multi`, `openq` helpers.
- `summary`: 4–6 bullets.
- `cheatsheet`: 5–6 term/definition pairs.
- `glossary`: 5–6 term/definition pairs (used to generate flashcards).
- `resources`: 2–3 real official links with title, url, and a specific `note`.
- `optionalChallenge`: one open-ended extension.
- On assessment days (5, 10, 15, 20, 25, 30, 35, 40): add `assessmentWeek: N` and `weeklyProject`
  with `title`, `brief`, `checklist` (5–7 items). The final section must brief the weekly assessment.

## Allowed Block types

- `{ type: "text", content }` — markdown-ish **bold**, `code`, and paragraphs separated by blank lines.
- `{ type: "heading", content }`
- `{ type: "callout", tone: "info" | "tip" | "warning" | "success", title?, content }`
- `{ type: "code", language, code, title?, output?, explanation? }` — language from RunLanguage.
  Use `bash` or `json` for non-runnable samples. Runnable languages: python, javascript, typescript, html, css, sql.
- `{ type: "diagram", id, caption? }` — id must be one of:
  `python-execution`, `variables-memory`, `loops`, `functions`, `client-server`, `http-flow`, `react-tree`,
  `database`, `ai-model`, `embeddings`, `rag-pipeline`, `agent-loop`, `product-lifecycle`.
  Reuse the closest diagram across days; the diagram is a labeled visual, not literal content.
- `{ type: "check", question }` — an inline formative question built with a helper (`mcq`, `tf`, `fillq`,
  `predictq`). Use 3–4 per lesson, one near the end of most sections.
- `{ type: "steps", items }`
- `{ type: "compare", leftTitle, left, rightTitle, right }`
- `{ type: "table", headers, rows }`
- `{ type: "simpler", content }`
- `{ type: "realWorld", content }`
- `{ type: "mistake", mistake, why, fix }`
- `{ type: "reveal", label, content }`

Use at least one diagram in the lesson (inside a section, not at top level).

## Coding exercise rules

```ts
exercise({
  id: "d06-page-structure",
  kind: "code" | "worksheet",
  title: "…",
  language: "python" | "javascript" | "typescript" | "html" | "css" | "sql",
  difficulty: 1 | 2 | 3,
  brief: "One or two sentences describing the exact required behavior.",
  requirements: ["…", "…", "…"],
  starter: "Code the learner begins with.",
  solution: "A complete passing solution.",
  tests: [/* code kind only */],
  hints: ["…", "…", "…"],
  checklist: [/* worksheet kind only: 3–5 observable checks */],
  edgeCases: ["…", "…"],
})
```

- `kind: "code"` needs tests. The runtime supports two test modes:
  - `stdoutTest(name, expected, stdin?, hidden?)` — run the whole program and compare trimmed stdout.
  - `functionTest(name, args, expected, hidden?)` — call the function named `solve` with `...args` and compare
    `JSON.stringify(result)` with the stored expected string.
- Prefer function tests for Python/JavaScript/TypeScript exercises so inputs vary. At minimum include 3 tests
  (one edge case). If output is a string, the learner's `solve` must return it.
- For an exercise whose solution prints a structured report, stdout tests are acceptable.
- `kind: "worksheet"` is for HTML/CSS/design/reasoning tasks that cannot be auto-graded. Provide `checklist`
  instead of tests. The learner marks each check. This is honest, not fake grading.
- Provide a starter that is close to the solution but with real work left.
- Solutions must pass their own tests. Trace them mentally.

## Quiz rules

- IDs: `dNN-q1` … `dNN-q8` for lesson quizzes; `dNN-cN` for inline checks.
- Choose topics that are specific (`"HTTP request flow"`, not `"Web"`).
- `domain` must match the lesson's subject area.
- Difficulty: mostly 1–2, at most two level-3 questions.
- `predictq` code must be short and deterministic.
- `fillq` accepted answers should include sensible variants (array of strings) when wording can vary.
- `orderq` options are supplied in correct order; the app shuffles them for display.
- `openq` includes a model answer and 3–4 rubric bullets. Use at most one per daily quiz.
- Do not use `openq` in inline `check` blocks.

## Week/day topics (use exactly)

6. Internet and HTML — how the web works, HTTP, HTML document structure, semantic elements, forms.
7. CSS and responsive design — selectors, box model, flexbox, grid, responsive units, accessibility.
8. JavaScript fundamentals — values, types, functions, arrays/objects, control flow.
9. JavaScript interactivity — DOM, events, forms, state, rendering, debugging in DevTools.
10. React fundamentals + Week 2 assessment — components, props, state, lists, useEffect basics.
11. TypeScript and Next.js — types, interfaces, narrowing, App Router, server/client components.
12. Backend development and APIs — HTTP APIs, FastAPI, validation, status codes, error handling.
13. Databases and SQL — tables, keys, SELECT/INSERT/UPDATE/DELETE, joins, indexes, injection.
14. Supabase and authentication — Postgres tables, auth, sessions, row-level security.
15. Full-stack integration + Week 3 assessment — fetch, loading/error states, end-to-end data flow.
16. Artificial intelligence fundamentals — what models learn, training vs inference, features, evaluation.
17. Large language models — tokens, context windows, probability, temperature, hallucination.
18. Prompt engineering — instructions, examples, constraints, structured output, evaluation.
19. LLM APIs — requests, messages, streaming, tokens/cost, retries, server-side keys.
20. Context engineering and AI products + Week 4 assessment — context assembly, system prompts, product UX.
21. Embeddings and semantic search — vectors, similarity, cosine distance, embedding models.
22. Vector databases — indexes, metadata filters, similarity search, pgvector, trade-offs.
23. Retrieval-Augmented Generation — pipeline, grounding, citations, context limits.
24. Documents and retrieval quality — ingestion, chunking, overlap, hybrid search, evaluation.
25. RAG project + Week 5 assessment — end-to-end knowledge assistant and retrieval metrics.
26. Introduction to AI agents — agent loop, goals, planning, tool use, limits.
27. Function calling and tools — schemas, arguments, execution, validation, error handling.
28. n8n automation — triggers, nodes, webhooks, credentials, error branches.
29. MCP and agent safety — MCP architecture, permissions, trust boundaries, human approval.
30. AI workflow project + Week 6 assessment — automation with guardrails.
31. Product thinking — user problems, jobs to be done, assumptions, scope, prioritization.
32. Product planning — PRDs, user stories, acceptance criteria, milestones, risk.
33. UI/UX design — hierarchy, layout, color, typography, states, accessibility, usability testing.
34. Business and product metrics — activation, retention, conversion, cost, unit economics.
35. Product iteration + Week 7 assessment — feedback loops, experiments, analytics, decision logs.
36. Software testing and AI evaluation — unit/integration/e2e, eval sets, regression, LLM-as-judge caveats.
37. Security and privacy — secrets, auth, injection, RLS, PII minimization, rate limits.
38. Deployment — environments, env vars, build, hosting, domains, rollback, CI.
39. Monitoring and portfolio — logging, errors, latency, cost, dashboards, case studies.
40. Final assessment and product launch — launch checklist, final comprehensive assessment, reflection.

## Consistency with projects

Projects are defined in `lib/curriculum/projects.ts`. The weekly project brief should point to the matching
project (order = week). Do not rename projects.

## Verification before finishing

- Confirm the file exports exactly `dayNN`.
- Confirm no TypeScript syntax errors (balanced braces, valid object literals).
- Confirm every `diagram.id` is in the allowed list.
- Confirm every exercise has tests (code) or checklist (worksheet).
- Do not edit any file other than your assigned day files.
