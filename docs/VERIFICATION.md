# AI FORGE — Verification report

Verification date: **2026-12-06**
Environment: Windows, Node.js 22.13.1, Chromium 159 (Playwright headless shell), Next.js 16.5.0.

This report records what was actually executed. It separates verified behaviour from features that exist but were not covered by an automated check, and from deliberate limitations.

## Summary

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | **Pass** (0 errors) |
| Lint | `npm run lint` | **Pass** (0 errors, 12 intentional warnings) |
| Unit tests | `npx vitest run` | **Pass** (39 tests in 7 files) |
| Browser tests | `npx playwright test` | **Pass** (7 tests) |
| Production build | `npm run build` | **Pass** (19 routes generated) |
| Python runtime | manual Playwright script | **Pass** (real Pyodide output) |
| AI route without key | HTTP POST to `/api/feedback` | **Pass** (HTTP 503 with clear message) |

## Unit tests (39)

Files and coverage:

- `tests/unit/date.test.ts` — day arithmetic, ISO weekdays, weekend shifting, week starts.
- `tests/unit/grading.test.ts` — every objective question type, blank answers, subjective questions scoring zero, pass threshold.
- `tests/unit/scheduling.test.ts` — 40 weekday dates, weekend-skipping start, reschedule overrides, clash validation, weekday streaks, week mapping.
- `tests/unit/srs.test.ts` — due cards, Again/Good/Easy intervals, ease bounds, weekend-safe due dates.
- `tests/unit/xp.test.ts` — XP amounts, level thresholds, top level, ledger ids.
- `tests/unit/stats.test.ts` — completion requires sections + practical + assessment, weekly and final assessment ids, completion percentages.
- `tests/unit/curriculum.test.ts` — 40 consecutive days, 8 weeks, 120 minutes per day, unique section ids, objectives, worked examples, practice, cheatsheet, glossary, resources, at least 8 questions per day with explanations, assessment days and weekly projects, 7 projects with milestones, features, acceptance criteria, and test checklists.

## Browser tests (7, Playwright / Chromium)

`tests/e2e/smoke.spec.ts`:

1. **Onboarding persists and navigation works** — completes the 3-step onboarding, reloads the page, confirms data survives in IndexedDB, opens a lesson, the assessment index, and settings.
2. **Command palette** — `Ctrl+K` opens it, filtering finds Revision, Escape closes it.
3. **JavaScript runtime** — the playground runs real JavaScript in an isolated worker and returns `Summary:` and `Open tasks:` output.
4. **SQL runtime** — the playground runs real SQL against sql.js and returns `Mira|91` and `Asha|88`.
5. **Daily assessment** — starts a real assessment, shows question navigation, submits an empty attempt, and confirms `0/N objective marks` (no invented marks).
6. **Mobile viewport** — at 390×844 the mobile navigation is visible and a lesson remains readable.
7. **Backup round-trip** — exports a JSON backup (valid `AI FORGE` envelope with the real profile) and imports it back successfully.

## Production build

```
✓ Compiled successfully
✓ Running TypeScript
✓ Generating static pages (17/17)
```

Generated routes: `/`, `/achievements`, `/analytics`, `/api/feedback`, `/icon.svg`, `/lessons`, `/lessons/[day]`, `/notes`, `/playground`, `/practice`, `/projects`, `/projects/[id]`, `/resources`, `/revision`, `/roadmap`, `/settings`, `/tests`, `/tests/[id]`, `/today`.

## Manual browser verification

- **Python runtime:** a headless browser run of the default Python playground produced:
  ```
  Marks: [72, 88, 65, 94]
  Average: 79.8
  Passed: [72, 88, 94]
  ```
  This confirms Pyodide loads from the CDN, executes user code in the worker, and returns real stdout.
- **AI route without configuration:** `POST /api/feedback` returned HTTP 503 and:
  ```json
  {"ok":false,"error":"AI feedback is not configured on this server. Add OPENAI_API_KEY to the server environment to enable it. The rest of the app works fully without it."}
  ```
  This confirms the route fails safely and does not break the app when unconfigured.
- **Simplified glossy shell:** a headless layout audit at 1440×1000 and 390×844 confirmed five primary nav items, a collapsed "More details" drawer, no horizontal overflow (`scrollWidth === innerWidth`), no clipped dashboard children, and no console errors. The desktop shell keeps a 12px gap between the floating sidebar and content, the mobile tab bar stays fixed above the safe area, and the expanded drawer renders the calendar, charts, history, achievements, and rail cards on both viewports.
- **Header sidebar toggle:** the existing topbar 3-line button folds the desktop sidebar to an 84px icon rail (labels hidden, main column shifts to 108px) and expands it again, with `aria-expanded` tracking the state. Below 980px the same button keeps its original job and opens the 280px drawer, which still closes via the X, the backdrop, and Escape. No horizontal overflow at either width, and the 7-test Playwright suite plus the production build pass after the change.
- **Study timer pause and resume:** a headless run on `/today` started the timer, paused at `00:03`, and confirmed the clock stayed at `00:03`, the status read "Paused", and the paused row remained in `localStorage`. Resuming continued from `00:03` to `00:05` with the same session id instead of restarting at zero. A paused timer also shows a two-step **Reset timer → Confirm reset** control that clears the clock to `00:00`, returns the status to "Not started", and removes the session row from IndexedDB.

## Implemented but not covered by automated tests

These features exist and type-check, but were not driven by an automated test in this pass:

- The full study timer lifecycle, including tab-hidden pauses and the five-minute inactivity watchdog.
- HTML/CSS sandboxed preview rendering and the stop action for long-running code.
- TypeScript transpilation through Sucrase (it shares the JavaScript worker and is exercised indirectly by the JS test, but not asserted separately).
- Flashcard rating flow and the revision queue.
- Achievement unlocks and XP ledger changes after real completions.
- Project milestone completion and its 150 XP award.
- Reset-learning and delete-all-data confirmation flows.
- Light theme, reduced motion, reduced transparency, and text-scale visuals.
- Optional AI feedback with a real key (no key was configured; the unconfigured path was verified).

These are implemented in code and pass type-check and lint. They should be exercised manually or added to the e2e suite before claiming full coverage.

## Deliberate limitations

- **Local-first storage.** Progress is per browser. Moving devices requires export/import.
- **Python needs a network connection on first use.** Pyodide is loaded from jsDelivr and cached by the browser afterwards.
- **AI feedback is optional and lightly integrated.** The secure route exists and is tested from Settings. It is not embedded into every lesson, and no AI key ships with the app.
- **No account or cloud sync.** This is a design choice, not an unfinished feature.
- **No job or mastery guarantees.** The curriculum builds practical skill and a portfolio; it does not promise employment.
- **Content is single-author.** All 40 days are authored and structurally validated, but they have not been through independent editorial review.
- **No git repository** was initialised in this workspace, so all changes are local files rather than commits.

## Reproduce this report

```bash
npm install
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

Run the dev server on `http://localhost:3100` before `npm run test:e2e`, or let the Playwright config start it. On Windows, use `localhost`, not `127.0.0.1`, because Next.js blocks cross-origin development assets by default.
