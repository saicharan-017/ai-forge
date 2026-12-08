import type { Lesson } from "../../types";
import { exercise, fillq, mcq, predictq, stdoutTest, tf } from "../helpers";

export const day14: Lesson = {
  day: 14,
  week: 3,
  title: "Supabase and authentication",
  subtitle: "Use managed Postgres and authentication to store user data safely with least privilege.",
  domains: ["backend"],
  minutes: 120,
  objectives: [
    "Explain what Supabase provides, including Postgres, authentication, and APIs.",
    "Describe how sign-up, login, sessions, and JWTs identify a user across requests.",
    "Read and reason about row-level security policies that restrict access to a user's own rows.",
    "Apply least-privilege thinking when storing and querying user-owned data.",
  ],
  prerequisites: [
    "Day 13: SQL tables, keys, and safe query patterns",
    "Day 12: HTTP APIs and server-side secrets",
  ],
  why: "Most real products have users and private data. Once data belongs to a person, your backend must answer two questions on every request: who is this user, and what are they allowed to access? Supabase gives you managed Postgres and auth tools, but you still need to understand the security model to avoid leaking data.",
  analogy:
    "Authentication is like showing your ID at a building entrance. Authorization is the rule that says which rooms your ID can open. A database without row-level security is like a building where anyone with an ID can open every locker. Row-level security puts a lock on each locker and checks the owner.",
  simpler:
    "Supabase is a platform that gives you a Postgres database and user login features. Authentication proves who the user is. Row-level security tells the database which rows that user can read or change.",
  telugu:
    "Supabase ఒక managed platform; ఇది Postgres database మరియు authentication వంటి features ఇస్తుంది. Authentication ద్వారా user ఎవరో గుర్తిస్తాం, session/JWT ద్వారా ఆ గుర్తింపు requests లో కొనసాగుతుంది. Row Level Security (RLS) ఉపయోగించి ఒక user తన data మాత్రమే చూడగలిగేలా నియమాలు పెట్టాలి.",
  realProduct:
    "In a study app, each student should see only their own tasks and progress. Supabase Auth can handle sign-up and login, while Postgres row-level security policies ensure that even a correct query cannot return another student's private rows.",
  sections: [
    {
      id: "d14-s1",
      title: "Supabase and Postgres basics",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "**Supabase** is a platform built around **Postgres**, a popular relational database. Supabase provides a hosted Postgres database, authentication, auto-generate APIs, storage, and a dashboard. \"Hosted\" means Supabase runs the infrastructure for you.\n\nUsing Supabase does not remove the need to understand SQL and data modeling. You still design tables, keys, and queries. The benefit is that common backend pieces are available without building everything from scratch.\n\nWhen storing user data, include an owner column such as `user_id`. This makes it possible to connect each row to the user who owns it. Ownership is the foundation for safe access rules.",
        },
        {
          type: "diagram",
          id: "database",
          caption: "User-owned rows include a user_id column so the database can enforce who can access each record.",
        },
        {
          type: "code",
          language: "sql",
          title: "A user-owned tasks table",
          code:
            "CREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  user_id TEXT NOT NULL,\n  title TEXT NOT NULL,\n  completed INTEGER NOT NULL DEFAULT 0\n);\nINSERT INTO tasks VALUES (1, 'user_a', 'Read notes', 0);\nINSERT INTO tasks VALUES (2, 'user_a', 'Build API', 1);\nINSERT INTO tasks VALUES (3, 'user_b', 'Write tests', 0);",
          explanation:
            "Each task has a user_id. This owner column lets queries and policies limit access to the correct user's rows.",
        },
        {
          type: "check",
          question: mcq(
            "d14-c1",
            "Supabase basics",
            "backend",
            "What is the main role of Postgres in a Supabase project?",
            [
              "To style the user interface",
              "To store and query structured data",
              "To replace the browser",
              "To generate random passwords only",
            ],
            1,
            "Postgres is the relational database used to store and query application data.",
          ),
        },
      ],
    },
    {
      id: "d14-s2",
      title: "Authentication, sessions, and JWTs",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Authentication** is the process of proving who a user is, usually by email/password, magic link, or an identity provider. **Authorization** is the process of deciding what that authenticated user is allowed to do. They are related but different.\n\nAfter login, the app needs a way to remember the user across requests. A **session** represents that logged-in state. Many systems use a **JWT** (JSON Web Token), a signed token that contains claims such as the user id and expiry time. \"Signed\" means the server can verify it was issued by a trusted system and was not tampered with.\n\nDo not trust a user id sent by the client alone. The server should derive identity from a verified session or token. Otherwise a user could change `user_id` in a request and pretend to be someone else.",
        },
        {
          type: "diagram",
          id: "http-flow",
          caption: "A login request creates an authenticated session. Later requests include proof of identity, and the server checks permissions.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Authentication is not authorization",
          content:
            "Knowing who the user is does not mean they should access every record. After authentication, your API and database rules must still check permissions.",
        },
        {
          type: "check",
          question: tf(
            "d14-c2",
            "Auth concepts",
            "backend",
            "A user being logged in means they should be allowed to read every row in the database.",
            false,
            "Login only proves identity. Authorization rules must still limit what data and actions are allowed.",
          ),
        },
      ],
    },
    {
      id: "d14-s3",
      title: "Row-level security and least privilege",
      minutes: 35,
      blocks: [
        {
          type: "text",
          content:
            "**Row-Level Security (RLS)** is a Postgres feature that controls which rows a user can select, insert, update, or delete. When RLS is enabled, policies decide access at the row level. This is powerful because protection lives close to the data, not only in frontend code.\n\n**Least privilege** means giving a user or system only the permissions it needs and nothing more. A normal user should usually read and write only their own rows. An admin role may have wider access, but that should be explicit and rare.\n\nIn Supabase, policies often compare the row's `user_id` with the authenticated user's id from `auth.uid()`. The exact function is Supabase/Postgres specific; the key idea is that the database checks ownership.",
        },
        {
          type: "code",
          language: "sql",
          title: "Realistic Supabase RLS policy examples",
          code:
            "-- Enable row-level security on the table\nALTER TABLE tasks ENABLE ROW LEVEL SECURITY;\n\n-- Allow users to read only their own tasks\nCREATE POLICY \"Users can read own tasks\"\nON tasks\nFOR SELECT\nUSING (auth.uid() = user_id);\n\n-- Allow users to insert tasks only for themselves\nCREATE POLICY \"Users can insert own tasks\"\nON tasks\nFOR INSERT\nWITH CHECK (auth.uid() = user_id);",
          explanation:
            "The SELECT policy uses USING to filter visible rows. The INSERT policy uses WITH CHECK to reject rows whose user_id does not match the authenticated user. These policies enforce ownership at the database level.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Think in policies, not just screens",
          content:
            "Hiding a button in the UI is not security. A real security rule must exist where data is accessed: in the API and, when possible, in the database.",
        },
        {
          type: "check",
          question: fillq(
            "d14-c3",
            "RLS",
            "backend",
            "The Postgres feature that restricts access to specific rows is called row-level _____.",
            ["security", "Security"],
            "Row-Level Security (RLS) applies access rules per row.",
          ),
        },
      ],
    },
    {
      id: "d14-s4",
      title: "Safe user-data patterns",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A safe pattern for user-owned data starts with schema design. Add a `user_id` owner column. Enable RLS. Create narrow policies for the actions you actually need. Test with at least two users: one should not see or modify the other's rows.\n\nBe careful with service keys. A Supabase service role key can bypass RLS for trusted server-side tasks. That is useful for admin jobs, but it must never be exposed in client code. Use it only when you truly need privileged access.\n\nAlso store only what you need. If a feature does not need a phone number, date of birth, or other personal data, do not collect it. Less data means less risk.",
        },
        {
          type: "compare",
          leftTitle: "Risky pattern",
          left: [
            "No owner column on user data",
            "RLS disabled",
            "Client uses privileged service key",
            "Collect extra personal fields \"just in case\"",
          ],
          rightTitle: "Safer pattern",
          right: [
            "Every private row has a user_id",
            "RLS enabled with narrow policies",
            "Privileged keys stay server-side only",
            "Collect only required personal data",
          ],
        },
        {
          type: "code",
          language: "sql",
          title: "Ownership filter query (what RLS enforces)",
          code:
            "CREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  user_id TEXT NOT NULL,\n  title TEXT NOT NULL\n);\nINSERT INTO tasks VALUES (1, 'user_a', 'Read notes');\nINSERT INTO tasks VALUES (2, 'user_a', 'Build API');\nINSERT INTO tasks VALUES (3, 'user_b', 'Write tests');\nSELECT title FROM tasks WHERE user_id = 'user_a' ORDER BY id;",
          output: "Read notes\nBuild API",
          explanation:
            "This query returns only rows owned by user_a. RLS policies in Supabase apply a similar ownership rule automatically at the database level.",
        },
        {
          type: "check",
          question: mcq(
            "d14-c4",
            "Least privilege",
            "backend",
            "Which action follows least privilege?",
            [
              "Give every logged-in user full access to all tables",
              "Allow a user to read and write only their own rows",
              "Put the service role key in frontend code for convenience",
              "Disable RLS so queries are simpler",
            ],
            1,
            "Least privilege means granting only the minimum access needed, such as access to the user's own rows.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Policy reasoning for a tasks table",
      language: "sql",
      code:
        "ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;\n\nCREATE POLICY \"Read own tasks\"\nON tasks\nFOR SELECT\nUSING (auth.uid() = user_id);\n\nCREATE POLICY \"Update own tasks\"\nON tasks\nFOR UPDATE\nUSING (auth.uid() = user_id)\nWITH CHECK (auth.uid() = user_id);",
      output: "Only the owner can read or update matching rows.",
      walkthrough: [
        "RLS is enabled so policies are enforced for table access.",
        "The SELECT policy allows a row to be seen only when auth.uid() matches user_id.",
        "The UPDATE policy checks both existing row visibility and the new row values.",
        "A different logged-in user cannot update another user's task because the condition fails.",
      ],
    },
    {
      title: "Querying only the current user's data",
      language: "sql",
      code:
        "CREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  user_id TEXT,\n  title TEXT,\n  completed INTEGER\n);\nINSERT INTO tasks VALUES (1, 'user_a', 'Read notes', 0);\nINSERT INTO tasks VALUES (2, 'user_b', 'Private task', 0);\nINSERT INTO tasks VALUES (3, 'user_a', 'Ship feature', 1);\nSELECT id, title, completed\nFROM tasks\nWHERE user_id = 'user_a'\nORDER BY id;",
      output: "1|Read notes|0\n3|Ship feature|1",
      walkthrough: [
        "The table contains rows for two different users.",
        "The WHERE clause filters to user_a only.",
        "The result excludes user_b's private task.",
        "In Supabase, RLS policies provide this protection at the database layer.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Relying only on frontend filtering to hide other users' data.",
      why: "A user can call the API directly or inspect network requests. Hidden UI is not access control.",
      fix: "Enforce ownership in backend queries and database RLS policies.",
    },
    {
      mistake: "Using a privileged service role key in client-side code.",
      why: "A service role key can bypass RLS and expose or modify all data.",
      fix: "Keep privileged keys on the server and use least-privilege keys/tokens in the client.",
    },
    {
      mistake: "Collecting personal data without a clear need.",
      why: "Extra personal data increases privacy risk and the impact of a breach.",
      fix: "Collect only fields required for the feature and document why they are needed.",
    },
  ],
  guidedPractice: {
    title: "Design a safe tasks table",
    steps: [
      "Design a tasks table with id, user_id, title, and completed columns.",
      "Write an INSERT statement for two different users.",
      "Write a SELECT query that returns only one user's rows.",
      "Draft a Supabase RLS SELECT policy using auth.uid() = user_id.",
      "Draft an INSERT policy with WITH CHECK for the same ownership rule.",
      "List two secrets or privileged keys that must never go into frontend code.",
    ],
  },
  exercise: exercise({
    id: "d14-owner-query",
    kind: "code",
    title: "Select only the current user's tasks",
    language: "sql",
    difficulty: 2,
    brief:
      "Complete the final SELECT query so it returns only the tasks owned by user_a. Return columns id and title, ordered by id. The SQL runner prints one row per line with columns separated by |. This models the row filter that RLS should enforce.",
    requirements: [
      "Keep the CREATE TABLE and INSERT statements in the script.",
      "Return only rows where user_id is 'user_a'.",
      "Return columns in this order: id, title.",
      "Sort rows by id ascending.",
    ],
    starter:
      "CREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  user_id TEXT NOT NULL,\n  title TEXT NOT NULL,\n  completed INTEGER NOT NULL\n);\nINSERT INTO tasks VALUES (1, 'user_a', 'Read notes', 0);\nINSERT INTO tasks VALUES (2, 'user_b', 'Private task', 0);\nINSERT INTO tasks VALUES (3, 'user_a', 'Build API', 1);\nINSERT INTO tasks VALUES (4, 'user_b', 'Admin draft', 1);\n-- Write the final SELECT query below\nSELECT id, title FROM tasks ORDER BY id;",
    solution:
      "CREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  user_id TEXT NOT NULL,\n  title TEXT NOT NULL,\n  completed INTEGER NOT NULL\n);\nINSERT INTO tasks VALUES (1, 'user_a', 'Read notes', 0);\nINSERT INTO tasks VALUES (2, 'user_b', 'Private task', 0);\nINSERT INTO tasks VALUES (3, 'user_a', 'Build API', 1);\nINSERT INTO tasks VALUES (4, 'user_b', 'Admin draft', 1);\nSELECT id, title\nFROM tasks\nWHERE user_id = 'user_a'\nORDER BY id;",
    tests: [
      stdoutTest("Only user_a rows", "1|Read notes\n3|Build API"),
    ],
    hints: [
      "Add a WHERE clause that compares user_id to 'user_a'.",
      "Select only id and title, in that order.",
      "Do not remove the seeded rows; the test depends on them.",
    ],
    edgeCases: [
      "Rows belonging to user_b must not appear in the output.",
      "The result must include both completed and incomplete tasks for user_a.",
      "Column order matters because output is compared as text.",
    ],
  }),
  quiz: [
    mcq(
      "d14-q1",
      "Supabase",
      "backend",
      "Which statement best describes Supabase?",
      [
        "A CSS framework for styling buttons",
        "A platform that provides managed Postgres and related backend features",
        "A browser-only JavaScript runtime",
        "A replacement for SQL",
      ],
      1,
      "Supabase provides hosted Postgres plus features like authentication, APIs, and storage.",
    ),
    tf(
      "d14-q2",
      "Auth concepts",
      "backend",
      "Authentication and authorization mean the same thing.",
      false,
      "Authentication verifies identity. Authorization decides what that identity is allowed to do.",
    ),
    mcq(
      "d14-q3",
      "JWT and sessions",
      "backend",
      "Why is a signed JWT useful after login?",
      [
        "It proves the browser has no bugs",
        "It lets the server verify trusted identity claims across requests",
        "It automatically creates database tables",
        "It replaces HTTPS",
      ],
      1,
      "A signed JWT carries verifiable claims such as user identity and expiry, allowing the server to trust who is making a request.",
    ),
    fillq(
      "d14-q4",
      "RLS",
      "backend",
      "In Supabase policies, the function commonly used for the current authenticated user id is auth._____().",
      ["uid", "uid()"],
      "Supabase policies commonly compare auth.uid() with an owner column such as user_id.",
    ),
    predictq(
      "d14-q5",
      "Ownership filtering",
      "backend",
      "What is the output?",
      "CREATE TABLE tasks(id INTEGER, user_id TEXT, title TEXT);\nINSERT INTO tasks VALUES (1, 'u1', 'Read');\nINSERT INTO tasks VALUES (2, 'u2', 'Hide');\nSELECT title FROM tasks WHERE user_id = 'u1';",
      "sql",
      ["Read"],
      "The WHERE clause keeps only rows owned by u1, so only Read is returned.",
    ),
    mcq(
      "d14-q6",
      "RLS policies",
      "backend",
      "What does a SELECT RLS policy with USING (auth.uid() = user_id) do?",
      [
        "Allows users to see only rows they own",
        "Makes all rows public",
        "Deletes rows that do not match",
        "Disables authentication",
      ],
      0,
      "The USING condition limits which existing rows are visible to the authenticated user.",
      2,
    ),
    tf(
      "d14-q7",
      "Least privilege",
      "backend",
      "A service role key should be used in frontend code so the app can query faster.",
      false,
      "Service role keys are privileged and can bypass protections. They must stay on trusted server-side environments only.",
    ),
    mcq(
      "d14-q8",
      "Safe data storage",
      "backend",
      "Which is the safest default for a user-owned tasks table?",
      [
        "No owner column and no RLS",
        "An owner column with RLS policies that match auth.uid()",
        "A public table where everyone can edit any row",
        "Store all data in localStorage only",
      ],
      1,
      "An owner column plus RLS policies allows the database to enforce per-user access.",
    ),
  ],
  summary: [
    "Supabase provides managed Postgres and authentication, but you still need to model data correctly.",
    "Authentication proves identity; authorization decides what the user can access.",
    "Sessions and JWTs carry authenticated identity across requests.",
    "Row-Level Security enforces per-row access rules close to the data.",
    "Least privilege means storing only needed data and granting only the minimum access required.",
  ],
  cheatsheet: [
    { term: "Supabase", def: "Managed platform built around Postgres with auth, APIs, and storage." },
    { term: "AuthN vs AuthZ", def: "Authentication proves identity; authorization controls permissions." },
    { term: "JWT", def: "Signed token carrying claims such as user id and expiry." },
    { term: "RLS", def: "Postgres row-level security for per-row access control." },
    { term: "USING / WITH CHECK", def: "Policy conditions for visible/existing rows and new/updated rows." },
    { term: "Least privilege", def: "Grant only the access required for a task." },
  ],
  glossary: [
    { term: "Authentication", def: "The process of verifying who a user is." },
    { term: "Authorization", def: "The process of checking what an authenticated user may do." },
    { term: "Session", def: "A period of authenticated interaction between a user and an app." },
    { term: "JWT", def: "JSON Web Token, a signed token that carries identity or permission claims." },
    { term: "Row-Level Security", def: "A database feature that restricts access to individual rows." },
    { term: "Service role key", def: "A privileged Supabase key that can bypass RLS and must be kept server-side." },
  ],
  resources: [
    {
      title: "Supabase Docs - Database Overview",
      url: "https://supabase.com/docs/guides/database/overview",
      note: "Read how Supabase projects use Postgres tables, schemas, and SQL as the core data layer.",
    },
    {
      title: "Supabase Docs - Row Level Security",
      url: "https://supabase.com/docs/guides/database/postgres/row-level-security",
      note: "Study the policy examples for SELECT and INSERT and note how auth.uid() is used for ownership checks.",
    },
    {
      title: "Supabase Docs - JSON Web Tokens",
      url: "https://supabase.com/docs/guides/auth/jwts",
      note: "Use this to understand how Supabase represents authenticated user identity in tokens.",
    },
  ],
  optionalChallenge:
    "Write a second RLS policy for UPDATE that allows users to change only their own tasks, and explain why WITH CHECK matters for updates.",
};
