# AI FORGE — Architecture

This document explains how the application is put together. It is written for a developer who needs to read, run, or extend the codebase.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router) |
| UI | React 19.3, custom CSS design system (no Tailwind) |
| Language | TypeScript 5.9 |
| Local database | Dexie 4.4 over IndexedDB |
| Client state | Zustand 5.1 |
| Validation | Zod 4.6 |
| Editors | CodeMirror 6 via `@uiw/react-codemirror` |
| Charts | Recharts 3.11 |
| Icons | lucide-react |
| Python runtime | Pyodide (WebAssembly, loaded from CDN) |
| SQL runtime | sql.js (local WebAssembly) |
| TypeScript runtime | Sucrase (in-browser transpile, then JS worker) |
| Unit tests | Vitest 5 |
| Browser tests | Playwright 1.65 |

## High-level shape

```
Browser
├─ App Router pages (app/)
├─ React components (components/)
├─ Zustand store (lib/store.ts)
│    └─ Dexie / IndexedDB (lib/db.ts)
├─ Curriculum data (lib/curriculum/)
└─ Isolated runtimes
     ├─ public/workers/python-worker.js  → Pyodide
     ├─ public/workers/js-worker.js      → JS/TS sandbox
     ├─ public/workers/sql-worker.js     → sql.js
     └─ sandboxed iframe                 → HTML/CSS preview

Server (Next.js)
└─ app/api/feedback/route.ts → optional OpenAI-compatible call
```

There is no database on the server and no user account. The server only renders the app shell and hosts the optional feedback route.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Onboarding, then the dashboard |
| `/today` | Today's lesson and daily objective |
| `/roadmap` | The 40-day calendar, rescheduling, week overview |
| `/lessons` | Lesson index with filters |
| `/lessons/[day]` | Full lesson reader |
| `/playground` | Standalone multi-language code sandbox |
| `/practice` | Extra practice and weak-topic drills |
| `/tests` | Assessment index and history |
| `/tests/[id]` | Daily, weekly, or final assessment runner |
| `/projects` | Seven project briefs |
| `/projects/[id]` | Project detail, checklist, milestones |
| `/revision` | Flashcards and spaced repetition |
| `/notes` | Notes, highlights, and bookmarks |
| `/analytics` | Real activity charts and topic accuracy |
| `/achievements` | Achievement progress |
| `/resources` | Curated external resources |
| `/settings` | Profile, appearance, accessibility, data, optional AI |
| `/api/feedback` | Optional server-side AI feedback |

## Data model

`lib/types.ts` is the single source of truth for domain and curriculum types. Key entities:

- **Profile** — one row (`id: "me"`). Name, experience, goal, start date, study weekdays, preferred time, explanation language, sound.
- **UserSettings** — one row. Theme, sound/volume, motion, transparency, text scale, editor preferences, AI feedback toggle, schema version.
- **LessonProgress** — per day: completed section ids, read timestamp, practical completion, attempt ids, bookmark, update timestamp.
- **StudySession** — real study timer sessions with seconds and timestamps.
- **AssessmentAttempt** — graded attempt with per-question `AnswerRecord`s, score, duration, pass flag.
- **CodeSubmission** — saved practical/coding attempts, including pass/fail and output.
- **FlashcardState** — spaced-repetition state per card (interval, ease, reps, lapses, due date).
- **MilestoneProgress** — per project milestone completion.
- **XPLedgerEntry** — append-only XP ledger; ids are `kind:refId` so XP cannot be double-counted.
- **AchievementUnlock**, **ScheduleOverride**, **Highlight**, **ActivityEvent**, **AssessmentDraft**, **PracticeAttempt**.

Dexie tables are declared in `lib/db.ts` with `SCHEMA_VERSION = 1`. The export file carries `app`, `schemaVersion`, and a `data` object. Import validates the envelope and the schema version before writing.

## State and hydration

`lib/store.ts` is a Zustand store that:

1. Hydrates all tables once on the client.
2. Rebuilds derived values after every mutation: stats, calendar, streaks, today's day, weak topics, achievements.
3. Persists through small Dexie helpers.
4. Deduplicates XP through ledger ids.
5. Reconstructs the 40-day schedule from the profile's start date plus any `ScheduleOverride` rows.
6. Handles stale timers on reload (a session with no recent tick is closed rather than inflated).

The store is the only place that writes learning data. Components read from it and call actions.

## Scheduling

`lib/scheduling.ts` generates exactly 40 weekday study dates from the start date, skipping weekends by default. `applyOverrides` lets a learner move a day without auto-completing anything. `validationForReschedule` rejects weekends and clashes. `computeStreaks` counts only real study days and treats weekends as non-breaking.

## Completion and grading

- `lib/stats.ts` defines `isDayComplete`: all required sections opened, practical done, required assessment attempted. Mastery is separate from completion.
- `lib/grading.ts` grades objective questions (multiple choice, multi-select, true/false, fill, predict, order). Open questions return `correct: null`, `earned: 0`, `max: 0` and are reviewed against a model answer and rubric, so subjective marks are never invented.
- `lib/xp.ts` defines the XP amounts and the level ladder from Explorer to AI Product Builder.
- `lib/srs.ts` implements the 1/3/7/14-day review ladder with weekend shifting.
- `lib/achievements.ts` declares achievements as data with progress functions.

## Curriculum

`lib/curriculum/` separates content from logic:

- `days/dayNN.ts` — one lesson per file, all 40 authored.
- `constants.ts` — week metadata and day titles.
- `helpers.ts` — typed constructors for questions and exercises.
- `assessments.ts` — builds daily, weekly, and final assessments from lesson questions plus curated weekly extras.
- `projects.ts` — seven project briefs with requirements, checklists, and milestones.
- `resources.ts` — curated links.
- `index.ts` — assembles `LESSONS`, `WEEKS`, `PROJECTS`, `RESOURCES`, and lookups.

This keeps the large content set readable and lets content change without touching UI code.

## Code execution and isolation

All execution is isolated from the main page:

- **Python** — `public/workers/python-worker.js` loads Pyodide from `cdn.jsdelivr.net`, runs the user script, and captures stdout. A base64-encoded JSON payload carries test definitions. Function tests deep-compare `solve(...args)`; stdout tests compare trimmed output.
- **JavaScript / TypeScript** — TypeScript is transpiled in the browser with Sucrase, then the code runs in a dedicated blob worker. `console` output is captured and clamped.
- **SQL** — `public/workers/sql-worker.js` loads the local `sql-wasm.wasm` and returns one row per line, columns joined by `|`.
- **HTML / CSS** — rendered in a sandboxed iframe preview.

Safety properties:

- Each run gets a dedicated worker that is terminated after the run, so Stop is real.
- Per-language timeouts: JavaScript ~8 s, SQL ~12 s, Python up to 90 s for first-load Pyodide.
- Output is clamped (`MAX_STDOUT = 12000`) and truncated with a clear notice.
- No user code runs in the app's main context.
- `lib/runtime.ts` includes an error explainer that maps common messages to plain-English hints.

## UI and design system

- `app/globals.css` plus `app/styles/*.css` implement the Liquid Glass system with CSS variables for the exact palette: `#08090F`, `#10101A`, `#171522`, `#8B5CF6`, `#A78BFA`, `#C4B5FD`, `#F5F5F7`, `#A1A1AA`, success `#34D399`, error `#F87171`, warning `#FBBF24`.
- Dark is the default; light mode is available. Borders use 10–18% white glass edges. Reduced-motion, reduced-transparency, and text-scale settings are applied on the document root.
- `components/ui/index.tsx` holds the primitives: buttons, cards, badges, progress bars and rings, switches, segmented controls, modals, confirm dialogs, toasts, empty states, page headers.
- `components/shell/` holds the sidebar, topbar, mobile navigation, and command palette.
- `components/lesson/` holds the reader, code blocks, rich text, diagrams, and block renderers.
- `components/editor/` holds the CodeMirror editor and the reusable runner.
- `components/assessment/` holds the assessment runner.
- `components/dashboard/` holds the calendar, continue card, charts, history, and rail cards.

The interface deliberately has **no AI chatbot, assistant orb, avatars, emojis, human illustrations, or fake statistics**.

## Optional AI feedback

`app/api/feedback/route.ts`:

- Runs only on the server.
- Reads `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `OPENAI_MODEL` from the environment.
- Returns HTTP 503 with an explanatory message when no key is configured.
- Limits payload size, applies a timeout, and never sends the key to the client.
- The client only calls it from Settings → Optional AI feedback.

## Security headers

`next.config.ts` sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and a restrictive `Permissions-Policy`. `poweredByHeader` is disabled. User code is isolated in workers or sandboxed frames.

## Testing

- `tests/unit/` covers dates, grading, scheduling, SRS, XP, and completion rules.
- `tests/e2e/smoke.spec.ts` drives onboarding, persistence across reload, lesson rendering, the command palette, and a real JavaScript run in the playground.
- `vitest.config.mts` aliases `@` to the project root.
- `playwright.config.ts` runs against `http://localhost:3100` with traces and screenshots disabled to avoid Windows file-lock errors.

See [`VERIFICATION.md`](VERIFICATION.md) for current results.
