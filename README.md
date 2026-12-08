# AI FORGE

**Learn. Practice. Build. Become.**

AI FORGE is a local-first learning web app that teaches a complete beginner the practical skills of an **AI Product Engineer** over 8 weeks, 40 study days, and about 80 hours. It is a real, working application — not a mockup. Every lesson, exercise, assessment, and progress record is functional.

Everything you do is stored in your own browser. There is no account, no sign-in, no tracking, and no cloud database.

---

## What you get

- **A full 40-day curriculum.** Eight weeks that move from "what is a computer?" to a deployed AI product: Python, the web, React, TypeScript, APIs, databases, LLMs, prompt engineering, RAG, agents, product thinking, security, deployment, and monitoring.
- **Real lessons.** Each day includes objectives, prerequisites, a plain-English explanation, an analogy, definitions, worked examples with outputs, common mistakes, guided practice, a runnable practical task, a summary, a cheatsheet, a glossary, and further resources.
- **Real code execution.** Python runs locally in your browser through Pyodide (WebAssembly). JavaScript and TypeScript run in an isolated worker. SQL runs through sql.js. HTML/CSS runs in a sandboxed preview frame. Nothing executes in the app's main page context.
- **Real assessments.** Daily checks (about 8–10 questions, 20 minutes), weekly assessments on Days 5, 10, 15, 20, 25, 30, and 35, and a comprehensive final on Day 40. Grading, explanations, topic accuracy, attempt history, retry, optional timer, question navigation, and autosave are included. Subjective questions are self-assessed against a model answer and rubric — the app never invents marks for them.
- **Real progress rules.** A day counts as complete only when you have opened the required sections, finished the practical task, and attempted the required assessment. Watching a page is not completion.
- **Smart revision.** Flashcards with Again / Hard / Good / Easy ratings, intervals of roughly 1, 3, 7, and 14 days, weekend-safe scheduling, plus weak topics, mistakes, and bookmarks.
- **Seven projects,** including the capstone **AI Career Roadmap Generator**, each with requirements, checklists, and milestones.
- **Analytics, XP, levels, achievements, notes, highlights, a command palette, keyboard navigation, sound, and a Liquid Glass interface** with an optional light mode.
- **Complete data control.** Export a full JSON backup, import it into another browser, reset your learning progress, or delete everything — each reset requires confirmation.

AI FORGE works **fully offline** for learning, practice, and assessment, apart from the Python runtime, which downloads Pyodide from a CDN the first time you use it. An optional AI feedback panel is the only feature that can use a paid API key, and it is disabled unless you configure it.

---

## Who this is for

This is for someone starting from zero who wants a structured, honest path into building AI applications. It is not a bootcamp, a certification, or a job guarantee. It builds practical skills and a portfolio; it does not promise employment or "expert mastery" in 80 hours.

---

## Run it on your computer

You need [Node.js](https://nodejs.org) version 20 or newer.

1. Open a terminal in this folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open **http://localhost:3000** in your browser.
5. Complete the three-step onboarding. Your name, goal, start date, and preferences are saved only in this browser.

> On Windows, use `http://localhost:3000`, not `http://127.0.0.1:3000`. Next.js blocks cross-origin development assets, which can leave the app stuck on the opening screen.

### Production build

```bash
npm run build
npm start
```

For deployment, see [Deployment](#deployment) below.

---

## Optional AI feedback

The app includes a secure server route at `/api/feedback`. It is completely optional:

- Without configuration, the route returns a clear "not configured" message and the rest of the app is unaffected.
- With configuration, it can send a short piece of your work to an OpenAI-compatible chat model and return feedback.
- The API key is read from the **server** environment only. It is never sent to the browser and never stored in the browser database.

Copy `.env.example` to `.env.local` and fill in the values you want:

```bash
OPENAI_API_KEY=your-server-side-key
OPENAI_BASE_URL=https://api.openai.com/v1   # optional
OPENAI_MODEL=gpt-4o-mini                    # optional
```

You can test the route from **Settings → Optional AI feedback**. In the current build this is the only place the AI feedback route is wired into the interface; the rest of the learning experience does not depend on it.

---

## Privacy and data

- All learning data lives in **IndexedDB** in your browser, under the database name `ai-forge`.
- There is no login, no analytics, and no remote storage of your progress.
- Settings let you **export** a complete JSON backup and **import** it into another browser or device.
- Clearing your browser site data will erase your progress, so export a backup if it matters to you.
- The optional AI feedback route sends only the text you choose to submit, and only if a server key is configured.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run typecheck` | Type-check the whole project |
| `npm run lint` | Run ESLint |
| `npm test` | Run the unit tests (Vitest) |
| `npm run test:e2e` | Run the browser smoke tests (Playwright) |
| `npm run setup:wasm` | Copy the sql.js WebAssembly file into `public/` |

The `postinstall` step copies `sql-wasm.wasm` into `public/` automatically so SQL exercises work after a fresh install.

---

## Project structure

```
app/                 Next.js App Router pages, layout, API route, styles
components/          UI primitives, shell, lessons, editor, assessments, dashboard
lib/                 Domain logic: types, store, database, grading, scheduling, XP, SRS, stats
lib/curriculum/      40 day files, weekly extras, assessments, 7 project briefs, resources
public/workers/      Isolated runtimes for JavaScript, SQL, and Python
tests/unit/          Vitest unit tests
tests/e2e/           Playwright browser tests
docs/                Architecture, curriculum, and verification documents
```

More detail is in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/CURRICULUM.md`](docs/CURRICULUM.md). The honest test and feature status is in [`docs/VERIFICATION.md`](docs/VERIFICATION.md).

---

## Deployment

AI FORGE is a standard Next.js application. Any host that supports Next.js (for example Vercel, or a Node server) can run it.

1. Build with `npm run build`.
2. Start with `npm start`, or deploy the repository through your host's Next.js integration.
3. If you want optional AI feedback in production, add `OPENAI_API_KEY` (and optionally `OPENAI_BASE_URL`, `OPENAI_MODEL`) as **server-side** environment variables in your host's dashboard.
4. Do not add `NEXT_PUBLIC_` to those variables. They must stay server-only.

### Free public deploy (Vercel, ₹0)

This project works well on the Vercel Hobby plan because it has no server database and the optional AI route is off by default.

1. Push this repository to GitHub (public or private).
2. Go to [vercel.com](https://vercel.com), sign in with GitHub, and click **Add New Project**.
3. Import the `ai-forge` repository. Keep the defaults (Framework: Next.js, Build: `npm run build`).
4. Leave environment variables empty unless you want optional AI feedback.
5. Click **Deploy**. Vercel gives you a public `https://...vercel.app` URL.
6. Every `git push` to `main` triggers a new deploy automatically. To roll back, use Vercel → Deployments → Promote a previous deployment.

Because user data is local to each browser, a deployment is a shared copy of the *app*; each visitor still has their own private progress on their own device.

---

## Accessibility

- Full keyboard navigation, including a command palette (`Ctrl/Cmd + K`) and focus-trapped dialogs.
- A "skip to main content" link.
- Reduced-motion and reduced-transparency settings.
- Adjustable text scale.
- Status is never communicated by colour alone; labels and icons accompany colour.
- Semantic headings, labels, and ARIA attributes on custom controls.

---

## Honest limitations

- The app is **local-first**, so progress does not sync between devices unless you export and import a backup.
- Python needs a network connection the first time, because Pyodide is loaded from a CDN; it is then cached by the browser.
- The AI feedback feature is optional and currently surfaced only through the Settings test panel. All other learning features work without any API key.
- The curriculum is a strong foundation, not a substitute for real projects, mentorship, or professional experience.
- There is no job placement, certification, or guarantee of employment.

See [`docs/VERIFICATION.md`](docs/VERIFICATION.md) for the exact list of what was tested and what remains incomplete or intentionally limited.
