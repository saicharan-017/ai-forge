import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day15: Lesson = {
  day: 15,
  week: 3,
  title: "Full-stack integration and Week 3 assessment",
  subtitle: "Connect frontend, API, and database into one reliable flow and prove your Week 3 skills.",
  domains: ["frontend", "backend"],
  minutes: 120,
  objectives: [
    "Explain the end-to-end data flow from a user action to the database and back to the UI.",
    "Implement predictable loading, success, and error states around a fetch request.",
    "Describe API contracts and debug integration failures across client and server boundaries.",
    "Complete the Week 3 assessment and plan the Full-Stack Student Application milestone.",
  ],
  prerequisites: [
    "Day 11: TypeScript and Next.js component structure",
    "Day 12: API routes, validation, and status codes",
    "Day 13-14: SQL data modeling and authenticated user data",
  ],
  why: "A feature is not complete when the frontend looks right or when the API works alone. Real products work only when the UI, API, and database agree on data shape, errors, and timing. Full-stack integration is where many bugs appear, so learning to debug the whole flow is a core product engineering skill.",
  analogy:
    "A full-stack feature is like ordering food through an app. The screen is the frontend, the restaurant counter is the API, and the kitchen storage is the database. If the order form is unclear, the counter rejects it, or the kitchen record is missing, the customer sees a problem. Good integration keeps every step coordinated and reports status clearly.",
  simpler:
    "When a user clicks a button, the frontend sends a request to an API. The API reads or writes the database and returns a response. The frontend then shows loading, success, or error based on that response.",
  telugu:
    "Full-stack integration అంటే frontend, API, database మూడు కలిసి ఒక feature గా పనిచేయడం. User action జరిగినప్పుడు request పంపి, response వచ్చిన తర్వాత UI లో loading, success, error states చూపించాలి. Client మరియు API మధ్య contract స్పష్టంగా ఉంటే bugs తగ్గుతాయి.",
  realProduct:
    "In a student application, adding a task means the form sends data to an API, the API validates and stores it in Postgres, and the UI refreshes with the saved task. If the API returns a validation error, the UI should show that error instead of pretending the save succeeded.",
  sections: [
    {
      id: "d15-s1",
      title: "End-to-end data flow",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "An **end-to-end data flow** follows data through the whole system. For a create-task feature, the flow is: user fills a form, frontend sends a request, API validates input, database stores the row, API returns a response, and frontend updates the screen.\n\nEach boundary can fail. The browser may be offline. The API may reject invalid input. The database may be unavailable. The UI may misunderstand the response shape. Thinking end to end helps you locate which boundary broke.\n\nA **contract** is the agreed shape and meaning of data between parts of a system. For an API, the contract includes method, path, request fields, response fields, and status codes.",
        },
        {
          type: "diagram",
          id: "client-server",
          caption: "The browser talks to the server API, and the server talks to the database before returning a response.",
        },
        {
          type: "steps",
          items: [
            "User triggers an action in the UI.",
            "Frontend builds and sends an HTTP request.",
            "API validates and processes the request.",
            "Database reads or writes data.",
            "API returns a status code and response body.",
            "Frontend renders loading, success, or error state.",
          ],
        },
        {
          type: "check",
          question: mcq(
            "d15-c1",
            "Integration flow",
            "frontend",
            "Which step comes immediately after a successful database write in a typical create flow?",
            [
              "The API returns a response to the client",
              "The browser installs a new database",
              "The CSS file is compiled into SQL",
              "The user must manually refresh the server",
            ],
            0,
            "After the database write succeeds, the API sends a response so the frontend can update the UI.",
          ),
        },
      ],
    },
    {
      id: "d15-s2",
      title: "Fetch, loading, and error states",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "The browser `fetch()` API sends an HTTP request and returns a Promise. Because network work takes time, the UI should represent three common states: **loading** (request in progress), **success** (data arrived), and **error** (request failed or response was invalid).\n\nA common bug is treating every HTTP response as success. `fetch()` only rejects on network-level failures in many cases; HTTP errors like 400 or 500 still return a response object. You must check `response.ok` or the status code.\n\nGood error states are specific enough to help. \"Could not save task. Please try again.\" is better than silent failure. For validation errors, show the field-level message when available.",
        },
        {
          type: "code",
          language: "javascript",
          title: "Handling loading, success, and error",
          code:
            "async function loadTasks() {\n  setStatus(\"loading\");\n  try {\n    const response = await fetch(\"/api/tasks\");\n    if (!response.ok) {\n      throw new Error(\"Request failed\");\n    }\n    const data = await response.json();\n    setTasks(data);\n    setStatus(\"success\");\n  } catch (error) {\n    setStatus(\"error\");\n  }\n}",
          explanation:
            "The UI enters loading before the request. It checks response.ok before trusting the data. Any network or HTTP failure moves the UI to the error state.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Do not forget the empty state",
          content:
            "A successful response can still contain zero items. An empty list is different from an error. Show a clear empty state such as \"No tasks yet\".",
        },
        {
          type: "check",
          question: tf(
            "d15-c2",
            "Fetch behavior",
            "frontend",
            "A 500 response from fetch should be treated as an error even though the Promise may resolve.",
            true,
            "fetch resolves for HTTP responses, but a 500 status means the request failed on the server and the UI should handle it as an error.",
          ),
        },
      ],
    },
    {
      id: "d15-s3",
      title: "Contracts, UI timing, and debugging",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A frontend and backend should agree on a **response contract**. If the API returns `{ items: [] }` but the UI expects an array directly, the UI breaks. Small contract mismatches are common integration bugs.\n\n**Optimistic UI** updates the screen before the server confirms success, which can feel fast but requires rollback on failure. **Confirmed UI** waits for the server response before showing the final state. For beginners and for important data, confirmed UI is usually easier to reason about.\n\nWhen debugging integration, isolate the boundary. Check the browser Network tab: was the request sent? What status came back? Did the response body match the contract? Then check server logs and the database query. Debug one layer at a time.",
        },
        {
          type: "compare",
          leftTitle: "Optimistic UI",
          left: [
            "Updates immediately before server confirmation",
            "Feels fast for simple actions",
            "Needs rollback logic on failure",
            "Higher complexity when requests fail",
          ],
          rightTitle: "Confirmed UI",
          right: [
            "Waits for server response before final update",
            "Slightly slower but easier to trust",
            "Simpler error handling",
            "Good default for forms and critical data",
          ],
        },
        {
          type: "code",
          language: "javascript",
          title: "A small response-state helper",
          code:
            "function solve(response) {\n  if (!response || response.ok !== true) {\n    return \"error\";\n  }\n  if (Array.isArray(response.items) && response.items.length === 0) {\n    return \"empty\";\n  }\n  return \"success\";\n}\n\nconsole.log(solve({ ok: true, items: [] }));\nconsole.log(solve({ ok: false, items: [] }));",
          output: "empty\nerror",
          explanation:
            "The helper turns a response into a UI state. It checks success first, then distinguishes empty data from a normal success result.",
        },
        {
          type: "check",
          question: fillq(
            "d15-c3",
            "UI states",
            "frontend",
            "A UI that waits for the server response before showing the final saved state is called _____ UI.",
            ["confirmed", "Confirmed"],
            "Confirmed UI updates after the server confirms success, which is simpler to reason about than optimistic UI.",
          ),
        },
      ],
    },
    {
      id: "d15-s4",
      title: "Week 3 assessment and project brief",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "This final section prepares you for the Week 3 assessment. The assessment covers TypeScript and Next.js basics, API design and validation, SQL queries and safety, Supabase authentication concepts, row-level security, and full-stack integration. Open **Tests and Exams** and select **Week 3 Assessment**. The target score is 70%.\n\nYour project milestone is the **Full-Stack Student Application**. Build a small but complete flow: a frontend page, an API route, and a database-backed record such as a student task or note. Focus on correctness, clear errors, and safe handling of user-owned data.\n\nBefore submitting, test one happy path and two failure paths. A happy path is the normal successful case. Failure paths include invalid input and a server or network error. If you score below 70% in the assessment, review the weak topics shown in results and retry. Lesson completion and assessment mastery are tracked separately.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Week 3 assessment checklist",
          content:
            "You should be able to explain a typed data model, choose correct HTTP methods and status codes, write a filtered SQL query, describe how RLS protects user rows, and implement loading/error handling in a fetch flow.",
        },
        {
          type: "steps",
          items: [
            "Review Day 11 TypeScript types and server/client component decisions.",
            "Review Day 12 route design, validation, and status codes.",
            "Review Day 13 SELECT/WHERE/JOIN and SQL injection prevention.",
            "Review Day 14 auth, JWT/session concepts, and RLS ownership rules.",
            "Take Week 3 Assessment in Tests and Exams.",
            "Build the Full-Stack Student Application milestone and record what you tested.",
          ],
        },
        {
          type: "check",
          question: mcq(
            "d15-c4",
            "Integration debugging",
            "backend",
            "A form submits but the UI shows success even though the API returned 400. What is the most likely bug?",
            [
              "The frontend ignored the response status code",
              "The database needs more CSS",
              "The SQL table should be renamed to loading",
              "The browser cannot render TypeScript interfaces",
            ],
            0,
            "The frontend must check status codes or response.ok. A 400 response is a client error and should be shown as an error state.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Confirmed UI update after save",
      language: "javascript",
      code:
        "async function saveTask(task) {\n  setStatus(\"loading\");\n  const response = await fetch(\"/api/tasks\", {\n    method: \"POST\",\n    headers: { \"Content-Type\": \"application/json\" },\n    body: JSON.stringify(task),\n  });\n  if (!response.ok) {\n    setStatus(\"error\");\n    return;\n  }\n  setStatus(\"success\");\n}",
      output: "Status moves from loading to success or error",
      walkthrough: [
        "The UI enters loading before the network request starts.",
        "The request sends JSON with the correct Content-Type header.",
        "The code checks response.ok before marking success.",
        "Only a successful response sets the final success state.",
      ],
    },
    {
      title: "Mapping a response to a UI state",
      language: "javascript",
      code:
        "function solve(response) {\n  if (!response || response.ok !== true) {\n    return \"error\";\n  }\n  if (Array.isArray(response.items) && response.items.length === 0) {\n    return \"empty\";\n  }\n  return \"success\";\n}\n\nconsole.log(solve({ ok: true, items: [{ id: 1 }] }));",
      output: "success",
      walkthrough: [
        "The helper first guards against missing or failed responses.",
        "It treats an empty items array as a valid empty state.",
        "Non-empty successful data becomes a success state.",
        "This keeps UI decisions in one small, testable function.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Updating the UI as saved before the API confirms success.",
      why: "If the request fails, the screen shows data that does not exist in the database.",
      fix: "Use confirmed UI for important writes, or implement rollback when using optimistic UI.",
    },
    {
      mistake: "Assuming fetch throws for 400 or 500 responses.",
      why: "HTTP error responses are still responses; without checking status you may treat failures as success.",
      fix: "Check response.ok or the status code and handle non-success responses explicitly.",
    },
    {
      mistake: "Debugging frontend and backend randomly without checking the contract.",
      why: "Integration bugs often come from mismatched field names, status codes, or data shapes.",
      fix: "Inspect the request and response contract first, then debug the failing layer.",
    },
  ],
  guidedPractice: {
    title: "Trace one feature end to end",
    steps: [
      "Pick a small feature such as adding a student task.",
      "Write the API contract: method, path, request body, success response, and error response.",
      "Implement or sketch the fetch call with loading, success, and error states.",
      "Check the API returns correct status codes for valid and invalid input.",
      "Confirm the database row is created only when input is valid.",
      "Test one happy path and two failure paths and note the result.",
    ],
  },
  exercise: exercise({
    id: "d15-response-state",
    kind: "code",
    title: "Map API response to UI state",
    language: "javascript",
    difficulty: 2,
    brief:
      "Write solve(response) that returns one of four UI states: \"error\", \"empty\", \"success\", or \"invalid\". This helper models how a frontend should react to an API response.",
    requirements: [
      "Return \"error\" when response is missing or response.ok is not true.",
      "Return \"invalid\" when response.ok is true but items is not an array.",
      "Return \"empty\" when response.ok is true and items is an empty array.",
      "Return \"success\" when response.ok is true and items contains one or more items.",
    ],
    starter:
      "function solve(response) {\n  // Return: \"error\", \"empty\", \"success\", or \"invalid\"\n  return \"invalid\";\n}\n",
    solution:
      "function solve(response) {\n  if (!response || response.ok !== true) {\n    return \"error\";\n  }\n  if (!Array.isArray(response.items)) {\n    return \"invalid\";\n  }\n  if (response.items.length === 0) {\n    return \"empty\";\n  }\n  return \"success\";\n}\n",
    tests: [
      functionTest("Success response", [{ ok: true, items: [{ id: 1, title: "Read" }] }], "success"),
      functionTest("Empty response", [{ ok: true, items: [] }], "empty"),
      functionTest("HTTP error response", [{ ok: false, items: [] }], "error"),
      functionTest("Invalid contract", [{ ok: true, items: "oops" }], "invalid"),
    ],
    hints: [
      "Check the error case first so you do not trust bad responses.",
      "Use Array.isArray to confirm the response shape.",
      "An empty array is still a valid successful response.",
    ],
    edgeCases: [
      "A failed HTTP response should return error even if items is present.",
      "A successful response with a wrong items type should return invalid.",
      "An empty array should return empty, not error.",
    ],
  }),
  quiz: [
    mcq(
      "d15-q1",
      "End-to-end flow",
      "frontend",
      "Which sequence best describes a typical create-record flow?",
      [
        "UI -> API -> database -> API -> UI",
        "Database -> CSS -> browser -> SQL",
        "UI -> database directly without any server logic",
        "API -> UI -> database -> browser cache only",
      ],
      0,
      "The frontend sends a request to the API, the API uses the database, then the API responds and the UI updates.",
    ),
    tf(
      "d15-q2",
      "Fetch error handling",
      "frontend",
      "Checking response.ok helps detect HTTP errors such as 400 or 500.",
      true,
      "response.ok is false for non-success HTTP statuses, so it is a simple way to detect failed responses.",
    ),
    mcq(
      "d15-q3",
      "UI states",
      "frontend",
      "Which state should be shown while waiting for a network response?",
      ["Loading", "Compiled", "Indexed", "Migrated"],
      0,
      "A loading state tells the user the request is in progress and prevents confusion during network delay.",
    ),
    fillq(
      "d15-q4",
      "Integration contracts",
      "backend",
      "The agreed request and response shape between client and server is called a _____.",
      ["contract", "API contract", "data contract"],
      "A contract defines what data is sent and returned, including fields and status behavior.",
    ),
    predictq(
      "d15-q5",
      "Response mapping",
      "frontend",
      "What is the output?",
      "function solve(response) {\n  if (!response || response.ok !== true) return 'error';\n  if (!Array.isArray(response.items)) return 'invalid';\n  if (response.items.length === 0) return 'empty';\n  return 'success';\n}\nconsole.log(solve({ ok: true, items: [] }));",
      "javascript",
      ["empty"],
      "The response is ok and items is an empty array, so the helper returns the empty state.",
    ),
    mcq(
      "d15-q6",
      "Optimistic vs confirmed UI",
      "frontend",
      "Which is a disadvantage of optimistic UI?",
      [
        "It never updates the screen",
        "It requires rollback or correction if the server fails",
        "It only works with SQL files",
        "It makes status codes unnecessary",
      ],
      1,
      "Optimistic UI updates before confirmation, so you must handle the case where the server rejects or fails the request.",
      2,
    ),
    tf(
      "d15-q7",
      "Debugging",
      "backend",
      "When an integration fails, checking the browser Network tab can help confirm the request, status code, and response body.",
      true,
      "The Network tab shows what the client actually sent and received, which helps isolate contract and server issues.",
    ),
    mcq(
      "d15-q8",
      "Week 3 safety",
      "backend",
      "Which practice best protects user-owned data in a full-stack app?",
      [
        "Hide other users' rows only with CSS",
        "Use ownership checks in API logic and enforce RLS in the database",
        "Store service role keys in the browser for easy access",
        "Return 200 for every request to simplify the frontend",
      ],
      1,
      "Defense in depth is best: validate and authorize in the API, and enforce row ownership with database RLS policies.",
      3,
    ),
  ],
  summary: [
    "Full-stack integration connects user actions, frontend requests, APIs, databases, and UI updates.",
    "Loading, success, empty, and error states make network behavior visible and trustworthy.",
    "API contracts must be consistent across status codes, request fields, and response shapes.",
    "Confirmed UI is simpler for critical writes; optimistic UI needs rollback handling.",
    "Week 3 skills combine TypeScript, APIs, SQL, auth, and safe data access into one working flow.",
  ],
  cheatsheet: [
    { term: "End-to-end flow", def: "The full path from UI action to database and back to UI." },
    { term: "response.ok", def: "Browser fetch property that is true for HTTP 200-299 responses." },
    { term: "Loading state", def: "UI state shown while a request is in progress." },
    { term: "Contract", def: "The agreed shape and meaning of request/response data." },
    { term: "Confirmed UI", def: "UI updates only after server success is confirmed." },
    { term: "Happy path", def: "The normal successful scenario used in testing." },
  ],
  glossary: [
    { term: "Integration", def: "Connecting separate parts of a system so they work together correctly." },
    { term: "Contract", def: "An agreement about how systems exchange data and status signals." },
    { term: "Loading state", def: "A temporary UI state shown while waiting for an operation to finish." },
    { term: "Optimistic UI", def: "A UI pattern that updates before server confirmation." },
    { term: "Confirmed UI", def: "A UI pattern that updates after server confirmation." },
    { term: "Happy path", def: "The expected successful path through a feature." },
  ],
  resources: [
    {
      title: "MDN - Using the Fetch API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
      note: "Read the sections on making requests and checking responses so you can handle loading and HTTP errors correctly.",
    },
    {
      title: "Next.js Docs - Data Fetching Patterns",
      url: "https://nextjs.org/docs/app/building-your-application/data-fetching/fetching",
      note: "Use this to understand where data fetching can happen in a Next.js app and how to think about server/client boundaries.",
    },
    {
      title: "Supabase Docs - Connecting to Postgres",
      url: "https://supabase.com/docs/guides/database/connecting-to-postgres",
      note: "Review how applications connect to Supabase Postgres and keep credentials server-side.",
    },
  ],
  assessmentWeek: 3,
  weeklyProject: {
    title: "Full-Stack Student Application",
    brief:
      "Build a small full-stack student application with a Next.js frontend, an API route, and a database-backed record such as a task, note, or study goal. The app should create and list records for a user, show loading and error states, and use safe server-side data access patterns. The full brief and acceptance criteria are in the Projects workspace.",
    checklist: [
      "Frontend page renders records and a form for creating a new record",
      "API route validates input and returns correct status codes",
      "Data is stored in and read from a database table with clear fields",
      "UI shows loading, success, and error states",
      "User-owned data is protected by an ownership rule or RLS policy",
      "At least one happy path and two failure paths are tested manually",
      "Secrets remain server-side and are not committed to Git",
    ],
  },
  optionalChallenge:
    "Add an optimistic UI update for creating a record, then implement rollback when the API returns a 400 or 500 error.",
};
