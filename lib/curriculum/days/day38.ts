import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, orderq, tf } from "../helpers";

export const day38: Lesson = {
  day: 38,
  week: 8,
  title: "Deployment and release engineering",
  subtitle: "Move your product from a laptop to a public URL without losing control of configuration or data.",
  domains: ["backend", "product"],
  minutes: 120,
  objectives: [
    "Separate development, preview, and production environments and their configuration.",
    "Run a production build and fix the errors it reveals.",
    "Deploy a Next.js interface and a Python API with a domain and HTTPS.",
    "Add continuous integration checks and a safe database migration plan.",
    "Use a release checklist and a tested rollback path instead of hoping.",
  ],
  prerequisites: [
    "Week 3: a working API and database schema",
    "Week 7: the capstone app running locally",
    "Day 37: secrets and environment variable hygiene",
  ],
  why: "Local success depends on your machine, your open terminals, and values that exist only in your head. Deployment makes those dependencies explicit and reproducible. A calm release process protects users from broken builds, half-applied migrations, and a rollback that nobody tested.",
  analogy:
    "Shipping software is like moving a restaurant to a new building. The recipes are your code, the equipment list is your dependencies, and the address is your domain. You test the kitchen before opening, keep a copy of the menu, and know how to switch back if the new stove fails.",
  simpler:
    "Deployment means running your app on a computer that stays online. You set configuration through environment variables, build the production version, upload it to a host, connect a domain, and verify the live site. If something breaks, you redeploy the previous working version.",
  telugu:
    "Deployment అంటే మీ app ను internet లో ఎప్పుడూ run అయ్యే server మీద ఉంచడం. Database URL, API keys వంటి configuration ను environment variables ద్వారా ఇస్తాము. మంచి release process build ను ముందే పరీక్షిస్తుంది, migration ను plan చేస్తుంది, మరియు problem వచ్చినప్పుడు rollback చేయగలదు.",
  realProduct:
    "A deployed AI product serves a real URL over HTTPS and reads its secrets from the host's environment settings. The team deploys a preview for each pull request, runs tests and a production build in CI, applies database changes in a reviewed order, and watches the live app for errors after release.",
  sections: [
    {
      id: "d38-s1",
      title: "Environments and configuration",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **environment** is one running copy of your product with its own configuration and data. **Development** runs on your machine and may use a local database. **Preview** runs a branch or pull request so a change can be tested at a URL. **Production** serves real users and must use real, protected data.\n\nConfiguration belongs in **environment variables**, not in code. The same build can run in different environments when values such as `DATABASE_URL`, `SESSION_SECRET`, and `APP_ORIGIN` are supplied at runtime. Commit a `.env.example` that lists variable names with safe example values, and ignore the real `.env.local` file.\n\nValidate configuration when the app starts. A missing database URL should fail immediately with a clear message, not surface later as a confusing 500 error. Production should never silently fall back to a development database or a shared test account.",
        },
        {
          type: "diagram",
          id: "product-lifecycle",
          caption:
            "Configuration flows from the host into the build and runtime. Each environment gets its own values and data.",
        },
        {
          type: "code",
          language: "bash",
          title: "A safe .env.example",
          code:
            "DATABASE_URL=postgresql://user:password@host:5432/database\nSESSION_SECRET=replace-with-a-long-random-value\nAPP_ORIGIN=https://your-product.example\nMODEL_API_KEY=replace-with-a-server-side-key",
          explanation:
            "An example file documents the shape of configuration without containing real credentials. Replace the values in the hosting dashboard, not in the repository.",
        },
        {
          type: "check",
          question: mcq(
            "d38-c1",
            "Environments",
            "backend",
            "Which value should be different between preview and production?",
            ["The application source code", "The database connection and secrets", "The framework version", "The HTML element names"],
            1,
            "Preview must not read or write production data. Separate databases and secrets keep experiments away from real users.",
          ),
        },
      ],
    },
    {
      id: "d38-s2",
      title: "Build, host, and HTTPS",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **production build** compiles and optimizes the app. For a Next.js project it catches type errors, missing imports, and server/client boundary mistakes that a development server can hide. Run the build locally before deploying so a failed deploy does not become your first alert.\n\nStatic frontends and Next.js apps are commonly hosted on platforms such as Vercel. Python APIs often run on services such as Render. The exact provider matters less than the contract: a build command, a start command, environment variables, a health endpoint, and logs you can read.\n\nA **domain** is the human-readable address. DNS points the domain to the host using records such as `A` or `CNAME`. **HTTPS** encrypts traffic and proves the site's identity with a TLS certificate. Managed hosts usually provision and renew certificates after you verify domain ownership.",
        },
        {
          type: "table",
          headers: ["Concern", "What to configure", "How to verify"],
          rows: [
            ["Frontend build", "Install and build commands", "Build succeeds in CI and in the host"],
            ["API runtime", "Start command and port", "Health endpoint returns 200"],
            ["Configuration", "Environment variables per environment", "App starts and connects to the right database"],
            ["Domain", "DNS record and verification", "Custom domain loads without warnings"],
            ["HTTPS", "Certificate from the host", "Padlock appears and HTTP redirects to HTTPS"],
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "The development server is not a production server",
          content:
            "Development mode is designed for fast reloads and detailed errors. It is slower and may expose stack traces. Always deploy the output of the production build.",
        },
        {
          type: "check",
          question: tf(
            "d38-c2",
            "Production build",
            "backend",
            "If the app works with the development server, it will always build and run correctly in production.",
            false,
            "Development mode skips some checks and uses different optimizations. A production build can fail on type errors or server/client boundary issues that never appeared locally.",
          ),
        },
      ],
    },
    {
      id: "d38-s3",
      title: "CI checks and database migrations",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Continuous integration (CI)** runs checks automatically when code is pushed. A useful pipeline installs from the lockfile, runs linting and type checks, runs tests, and builds the production artifact. Mark these checks as required before merging. CI is not a replacement for review; it is a consistent machine that catches the same mistakes every time.\n\nA **database migration** is a versioned change to the schema. Store migrations in the repository, review them like code, and apply them in order. Prefer **additive** changes first: add a nullable column, deploy code that can handle both shapes, backfill data, then tighten constraints in a later migration. This expand-and-contract sequence keeps old and new app versions working during a rollout.\n\nTest the migration on a staging copy with realistic data. Take a backup before destructive changes. Never edit a migration that has already been applied to production; write a new one instead.",
        },
        {
          type: "diagram",
          id: "database",
          caption:
            "Migrations move the schema forward in small, recorded steps. A backup and a tested rollback path protect the data.",
        },
        {
          type: "code",
          language: "bash",
          title: "A minimal CI job",
          code:
            "npm ci\nnpm run lint\nnpm run typecheck\nnpm test\nnpm run build",
          explanation:
            "The lockfile install keeps dependencies reproducible. Each later step fails fast if the previous one breaks, so the log points to the first real problem.",
        },
        {
          type: "check",
          question: mcq(
            "d38-c3",
            "Migrations",
            "backend",
            "A migration has already run in production. You discover a typo in its SQL. What should you do?",
            [
              "Edit the old migration and rerun it",
              "Add a new migration that makes the correction",
              "Delete the production database and start over",
              "Change the table by hand and tell no one",
            ],
            1,
            "Applied migrations are history. Editing one makes environments disagree. A new migration records the correction and can be reviewed and replayed.",
          ),
        },
      ],
    },
    {
      id: "d38-s4",
      title: "Release day: checklist and rollback",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **release checklist** turns memory into a repeatable sequence. Confirm the build and tests pass, environment variables are set for the target environment, migrations are reviewed and backed up, and monitoring is on. Deploy, then run **smoke tests**: load the home page, submit one real request, check the health endpoint, and sign in with a test account.\n\n**Rollback** is the plan for undoing a release. The fastest path is usually redeploying the previous known-good build. Database changes need their own plan: a reversible migration, a backup restore, or a forward fix. A feature flag can disable a risky path without redeploying at all.\n\nWatch error rates, latency, and logs for a defined period after release. If a critical path is broken, roll back first and investigate second. Write a short post-release note with what changed, what you verified, and what remains uncertain.",
        },
        {
          type: "steps",
          items: [
            "Confirm CI is green and the production build passed.",
            "Verify every required environment variable exists in the target environment.",
            "Back up the database and review the migration plan.",
            "Confirm the previous known-good build is available, then deploy the new build.",
            "Run smoke tests on the live URL, including one authenticated flow.",
            "Watch errors and latency for at least fifteen minutes.",
            "Record the release version, time, checks, and rollback decision.",
          ],
        },
        {
          type: "check",
          question: mcq(
            "d38-c4",
            "Rollback",
            "product",
            "The live app returns 500 errors on the main flow right after a deploy. What is the safest first action?",
            [
              "Rewrite the feature while users wait",
              "Roll back to the previous known-good build, then investigate",
              "Delete the production logs",
              "Ask users to refresh repeatedly",
            ],
            1,
            "Restoring service comes first. Rolling back reduces harm, preserves evidence, and gives you time to diagnose without a live outage.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Validate configuration before startup",
      language: "javascript",
      code:
        'function checkEnv(env) {\n  const required = ["DATABASE_URL", "SESSION_SECRET"];\n  const missing = required.filter((key) => !env[key]);\n  if (missing.length > 0) {\n    return `Missing: ${missing.join(", ")}`;\n  }\n  return "Configuration OK";\n}\n\nconsole.log(checkEnv({}));\nconsole.log(checkEnv({ DATABASE_URL: "postgres://db", SESSION_SECRET: "long-value" }));',
      output: "Missing: DATABASE_URL, SESSION_SECRET\nConfiguration OK",
      walkthrough: [
        "The required list is the single source of truth for mandatory configuration.",
        "filter collects every missing key instead of failing on the first one, so one startup message shows the full problem.",
        "A valid object produces a clear success message instead of continuing with partial configuration.",
        "In a real server, replace the success message with the startup step and exit the process on failure.",
      ],
    },
    {
      title: "A simple release decision policy",
      language: "javascript",
      code:
        'function releaseAction({ errorRate, p95Ms, criticalBug }) {\n  if (criticalBug) return "rollback";\n  if (errorRate > 5 || p95Ms > 2000) return "pause and investigate";\n  return "continue";\n}\n\nconsole.log(releaseAction({ errorRate: 1.2, p95Ms: 800, criticalBug: false }));\nconsole.log(releaseAction({ errorRate: 0.4, p95Ms: 700, criticalBug: true }));\nconsole.log(releaseAction({ errorRate: 8, p95Ms: 900, criticalBug: false }));',
      output: "continue\nrollback\npause and investigate",
      walkthrough: [
        "The function makes the release policy explicit and testable instead of leaving it to mood.",
        "A critical bug overrides healthy metrics because impact matters more than averages.",
        "A high error rate or very slow response pauses the rollout for investigation.",
        "The thresholds are an example policy. Your team must choose and document its own limits.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Committing a real .env file to make deployment easier.",
      why: "Repository history is durable and often shared. A committed key must be treated as leaked.",
      fix: "Commit only .env.example. Set real values in the host dashboard and revoke any exposed credential.",
    },
    {
      mistake: "Deploying without running the production build locally or in CI.",
      why: "Type errors and server/client boundary problems appear only in the optimized build.",
      fix: "Make the production build a required CI step and run it before every release.",
    },
    {
      mistake: "Applying a destructive migration with no backup and no rollback plan.",
      why: "A failed change can remove data that no redeploy can restore.",
      fix: "Back up first, use additive changes, test on staging, and keep a reversible or forward-fix plan.",
    },
  ],
  guidedPractice: {
    title: "Prepare and rehearse a release",
    steps: [
      "Create .env.example with every required variable name and confirm .env.local is ignored.",
      "Run the production build locally and fix every error it reports.",
      "Deploy a preview build and test the main flow on the preview URL.",
      "Add a CI workflow that installs, lints, type checks, tests, and builds.",
      "Copy production-like data into a staging database and apply the next migration there.",
      "Write the exact rollback steps, including the previous build identifier and the database plan.",
      "Deploy, run smoke tests, and record the result in a release note.",
    ],
  },
  exercise: exercise({
    id: "d38-env-check",
    kind: "code",
    title: "Validate production environment configuration",
    language: "javascript",
    difficulty: 2,
    brief:
      "Write solve(env) that returns an array of problem messages for a production configuration. Return an empty array when the configuration is valid.",
    requirements: [
      "Require DATABASE_URL, SESSION_SECRET, and APP_ORIGIN. Missing values produce 'Missing NAME' in that order.",
      "DATABASE_URL must start with postgres:// or postgresql://; otherwise add 'DATABASE_URL must use postgres:// or postgresql://'.",
      "SESSION_SECRET must be at least 16 characters; otherwise add 'SESSION_SECRET must be at least 16 characters'.",
      "APP_ORIGIN must start with https://; if it does, it must not end with /. Use the messages shown in the tests.",
      "Check format problems in the order DATABASE_URL, SESSION_SECRET, APP_ORIGIN, and skip a format check when that value is missing.",
    ],
    starter:
      'function solve(env) {\n  const problems = [];\n  const required = ["DATABASE_URL", "SESSION_SECRET", "APP_ORIGIN"];\n  // Add missing messages, then validate each present value in order.\n  return problems;\n}\n',
    solution:
      'function solve(env) {\n  const problems = [];\n  const required = ["DATABASE_URL", "SESSION_SECRET", "APP_ORIGIN"];\n\n  for (const key of required) {\n    if (!env[key]) problems.push(`Missing ${key}`);\n  }\n\n  const db = env.DATABASE_URL;\n  if (db && !(db.startsWith("postgres://") || db.startsWith("postgresql://"))) {\n    problems.push("DATABASE_URL must use postgres:// or postgresql://");\n  }\n\n  const secret = env.SESSION_SECRET;\n  if (secret && secret.length < 16) {\n    problems.push("SESSION_SECRET must be at least 16 characters");\n  }\n\n  const origin = env.APP_ORIGIN;\n  if (origin) {\n    if (!origin.startsWith("https://")) {\n      problems.push("APP_ORIGIN must start with https://");\n    } else if (origin.endsWith("/")) {\n      problems.push("APP_ORIGIN must not end with /");\n    }\n  }\n\n  return problems;\n}\n',
    tests: [
      functionTest(
        "Valid configuration",
        [
          {
            DATABASE_URL: "postgres://db.internal:5432/app",
            SESSION_SECRET: "a-very-long-secret-value",
            APP_ORIGIN: "https://forge-app.test",
          },
        ],
        [],
      ),
      functionTest(
        "Missing secret",
        [{ DATABASE_URL: "postgres://db", APP_ORIGIN: "https://forge-app.test" }],
        ["Missing SESSION_SECRET"],
      ),
      functionTest(
        "Three format problems",
        [
          {
            DATABASE_URL: "mysql://db",
            SESSION_SECRET: "short",
            APP_ORIGIN: "https://forge-app.test/",
          },
        ],
        [
          "DATABASE_URL must use postgres:// or postgresql://",
          "SESSION_SECRET must be at least 16 characters",
          "APP_ORIGIN must not end with /",
        ],
      ),
      functionTest("Empty configuration", [{}], [
        "Missing DATABASE_URL",
        "Missing SESSION_SECRET",
        "Missing APP_ORIGIN",
      ]),
      functionTest(
        "Insecure origin",
        [
          {
            DATABASE_URL: "postgresql://db",
            SESSION_SECRET: "a-very-long-secret-value",
            APP_ORIGIN: "http://forge-app.test",
          },
        ],
        ["APP_ORIGIN must start with https://"],
        true,
      ),
    ],
    hints: [
      "Push missing messages before any format messages so the order is predictable.",
      "Use startsWith and endsWith for the origin rules.",
      "The else if prevents two origin messages when the value is both insecure and has a trailing slash.",
      "Only validate a format when the value exists; a missing value already has its own message.",
    ],
    edgeCases: [
      "A secret of exactly 16 characters is valid.",
      "postgresql:// and postgres:// are both accepted.",
      "A missing value should not also produce a format message.",
      "An empty object produces three missing messages in order.",
    ],
  }),
  quiz: [
    mcq(
      "d38-q1",
      "Environments",
      "backend",
      "What is the main purpose of a preview deployment?",
      [
        "To serve real customer traffic",
        "To test a branch or pull request at a URL before production",
        "To replace database backups",
        "To hide errors from reviewers",
      ],
      1,
      "A preview gives reviewers and testers a live build without touching production data or users.",
    ),
    tf(
      "d38-q2",
      "Production build",
      "backend",
      "You should run the production build before deploying.",
      true,
      "The production build reveals type errors and optimization problems that the development server can hide.",
    ),
    mcq(
      "d38-q3",
      "Configuration",
      "backend",
      "Where should production secrets be stored?",
      [
        "In the repository so every deploy has them",
        "In the hosting provider's environment settings",
        "In the browser's local storage",
        "In a comment in the main source file",
      ],
      1,
      "The host injects secrets at runtime and keeps them out of source control and client bundles.",
    ),
    orderq(
      "d38-q4",
      "Release sequence",
      "product",
      "Put a basic release sequence in order.",
      [
        "Set environment variables for the target environment",
        "Run tests and the production build",
        "Deploy the build to the host",
        "Verify the live URL and monitor errors",
      ],
      "Configuration must exist before the app starts. Checks pass before deploy, and verification happens on the live system.",
      2,
    ),
    fillq(
      "d38-q5",
      "Migrations",
      "backend",
      "A versioned, reviewed change to a database schema is called a ______.",
      ["migration", "database migration"],
      "Migrations record schema changes in order so every environment can reach the same structure.",
    ),
    mcq(
      "d38-q6",
      "Rollback",
      "product",
      "A deploy breaks the main flow. What is the fastest safe rollback for most hosted apps?",
      [
        "Redeploy the previous known-good build",
        "Delete all user accounts",
        "Change the domain name",
        "Turn off HTTPS",
      ],
      0,
      "Hosts keep previous builds, so redeploying the last good one restores service quickly. Database changes may need a separate plan.",
    ),
    mcq(
      "d38-q7",
      "HTTPS",
      "backend",
      "After connecting a custom domain to a managed host, what usually provides HTTPS?",
      [
        "The browser creates the certificate",
        "The host provisions and renews a TLS certificate",
        "The database encrypts the domain",
        "The HTML meta tags",
      ],
      1,
      "Managed platforms verify domain ownership and issue certificates automatically. You still must confirm the domain loads over HTTPS.",
    ),
    tf(
      "d38-q8",
      "Secrets",
      "backend",
      "Committing .env.local is the recommended way to share configuration with teammates.",
      false,
      "Real environment files contain secrets and differ per machine. Share .env.example instead and set values locally or in the host.",
    ),
  ],
  summary: [
    "Keep development, preview, and production separate, with their own variables and data.",
    "Validate configuration at startup and commit only a safe .env.example.",
    "Deploy the production build, not the development server, and verify the live URL.",
    "Run CI checks and treat migrations as reviewed, ordered, backed-up changes.",
    "Use a release checklist, smoke tests, and a tested rollback path.",
  ],
  cheatsheet: [
    { term: "Environment", def: "One running copy of the app with its own configuration and data." },
    { term: "Environment variable", def: "Configuration supplied by the runtime instead of hard-coded source." },
    { term: "Production build", def: "The optimized artifact that is actually deployed." },
    { term: "CI", def: "Automated checks that run on every push or pull request." },
    { term: "Migration", def: "A versioned database schema change." },
    { term: "Rollback", def: "Restoring the previous known-good release." },
  ],
  glossary: [
    { term: "Preview deployment", def: "A live build of a branch or pull request, separate from production." },
    { term: "Health endpoint", def: "A small route that reports whether the service can respond." },
    { term: "Smoke test", def: "A short check of the most critical paths after deployment." },
    { term: "Expand and contract", def: "A migration pattern that adds before it removes, keeping old and new code working." },
    { term: "TLS certificate", def: "The credential that enables HTTPS and proves the site identity." },
    { term: "DNS", def: "The system that maps a domain name to a server address." },
  ],
  resources: [
    {
      title: "Next.js — Deploying",
      url: "https://nextjs.org/docs/app/building-your-application/deploying",
      note: "Read the production build and self-hosting sections. Compare the requirements with your chosen host.",
    },
    {
      title: "Vercel — Environment Variables",
      url: "https://vercel.com/docs/environment-variables",
      note: "Use the development, preview, and production scopes. Confirm which variables are exposed to the browser.",
    },
    {
      title: "Render — Deploys",
      url: "https://render.com/docs/deploys",
      note: "Read how a deploy is triggered and how to roll back. The concepts transfer to other API hosts.",
    },
  ],
  optionalChallenge:
    "Create a release runbook for your capstone that a classmate could follow without asking you questions. Include the build command, required variables, migration order, smoke tests, rollback steps, and the exact place to record the release outcome.",
};
