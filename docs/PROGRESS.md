# AI FORGE — Build progress checklist

Last updated: 2026-12-06

This checklist tracks what is finished, what is intentionally limited, and what would be next. It is kept honest: checked items are implemented in the codebase and, where noted, verified by a test.

## Foundation

- [x] Next.js 16.5 App Router project with TypeScript strict mode
- [x] Custom Liquid Glass design system and exact palette
- [x] Typed domain model in `lib/types.ts`
- [x] Dexie / IndexedDB persistence with schema versioning
- [x] Zustand store with hydration and derived stats
- [x] Security headers and no `X-Powered-By`
- [x] ESLint flat config and Vitest/Playwright configs

## Learning experience

- [x] 40 fully authored day files, 8 weeks, 120 minutes per day
- [x] Objectives, prerequisites, why, analogy, simpler explanation, Telugu note
- [x] Definitions, diagrams, code blocks, worked examples, outputs
- [x] Common mistakes, inline checks, guided practice, practical exercise
- [x] Summary, cheatsheet, glossary, resources, real-product connection
- [x] Daily assessments on every day
- [x] Weekly assessments on Days 5, 10, 15, 20, 25, 30, 35
- [x] Comprehensive final on Day 40
- [x] Assessment timer, navigator, flagging, autosave, explanations, topic accuracy, history, retry
- [x] Self-assessed written questions with model answers and rubrics, no invented marks
- [x] 7 projects with requirements, checklists, milestones, and capstone
- [x] Flashcards with Again/Hard/Good/Easy and weekend-safe intervals
- [x] Weak topics, mistakes, bookmarks, highlights, notes
- [x] Analytics, achievements, XP ledger, and level ladder
- [x] Dashboard, calendar, roadmap, rescheduling
- [x] Command palette, keyboard navigation, skip link
- [x] Sound, light mode, reduced motion, reduced transparency, text scale

## Runtimes

- [x] Python through Pyodide in a worker (verified manually)
- [x] JavaScript in an isolated worker (verified in e2e)
- [x] TypeScript through Sucrase then the JS worker
- [x] SQL through sql.js with local WASM (verified in e2e)
- [x] HTML/CSS sandboxed preview
- [x] Run, stop, reset, copy, save, download, submit
- [x] Timeouts, output limits, and plain-English error hints

## Data and privacy

- [x] Export full JSON backup (verified in e2e)
- [x] Import JSON backup with validation and schema check (verified in e2e)
- [x] Reset learning progress with confirmation
- [x] Delete all data with confirmation
- [x] No account, no tracking, no cloud database
- [x] Optional server-only AI feedback route (safe 503 without a key, verified)

## Documentation

- [x] Non-developer README with run, deploy, privacy, and limitations
- [x] Architecture document
- [x] Curriculum document
- [x] Verification report
- [x] `.env.example`
- [x] Progress checklist (this file)

## Simplified glossy shell

- [x] Five primary destinations: Home, Learn, Practice, Progress, Settings
- [x] "All pages" opens the command palette for every other route
- [x] Dashboard reduced to greeting, one lesson hero, four stat tiles, three quick actions
- [x] Calendar, charts, history, achievements, and rail cards moved into a collapsed "More details" drawer
- [x] Glossy iPhone-style pass: floating frosted sidebar, capsule topbar, pill buttons, larger radii, inset highlights
- [x] Header 3-line button folds the desktop sidebar to an icon rail and expands it again
- [x] Study timer pauses without losing elapsed time, resumes the same session, and offers a confirmed reset
- [x] All other pages remain reachable and unchanged in behaviour

## Testing

- [x] TypeScript type check passes
- [x] ESLint passes with 0 errors
- [x] 39 unit tests pass
- [x] 7 Playwright browser tests pass
- [x] Production build succeeds

## Intentionally limited / not automated yet

- [ ] Full timer lifecycle (hidden tab, inactivity pause) has no automated test
- [ ] HTML/CSS preview rendering has no automated test
- [ ] TypeScript runtime has no dedicated automated test
- [ ] Flashcard rating flow has no automated test
- [ ] Achievement and milestone XP unlocks have no automated test
- [ ] Reset confirmation flows have no automated test
- [ ] Light theme and accessibility toggles have no visual regression test
- [ ] AI feedback with a real API key was not exercised
- [ ] Optional AI feedback is surfaced only in Settings, not inside every lesson
- [ ] No git repository initialised

## Possible next steps

1. Add e2e coverage for the timer, revision ratings, and milestone XP.
2. Add an in-lesson optional AI feedback panel that reuses the secure route.
3. Add visual regression screenshots for dark/light and reduced-motion modes.
4. Add a service worker for fully offline app shell caching (the app shell is already static).
5. Initialise git and commit the current state.
