import type { Project } from "../types";

export const PROJECTS: Project[] = [
  {
    id: "p1-student-marks",
    order: 1,
    title: "Python Student Marks Calculator",
    tagline: "Your first complete program: input, validation, logic, and a clean report.",
    week: 1,
    difficulty: "Starter",
    problem:
      "Teachers and learners need a fast, trustworthy way to turn a list of marks into a clear summary. A calculator that crashes on bad input is worse than useless, so validation and readable output matter as much as the math.",
    objectives: [
      "Practice input, type conversion, loops, conditions, and functions together.",
      "Separate reading input, calculating results, and presenting output.",
      "Write simple assert-based tests for normal and edge cases.",
    ],
    features: [
      "Student name input with empty-value validation",
      "Three or more marks, each validated between 0 and 100",
      "Total, average, highest, lowest, and grade",
      "Clear formatted report",
      "Tested with a normal list, an empty list, and invalid input",
    ],
    userJourney: [
      "Run the program in a terminal.",
      "Enter a name and marks when prompted.",
      "See a formatted report with totals and grade.",
      "Enter invalid text and see a helpful message instead of a crash.",
    ],
    architecture: [
      "read_name() collects a non-empty name.",
      "read_marks() collects and validates numeric marks.",
      "calculate_stats() returns total, average, highest, and lowest.",
      "grade_for() converts an average into a letter.",
      "print_report() formats the final output.",
    ],
    folderStructure:
      "student_marks/\n  main.py\n  marks.py\n  test_marks.py\n  README.md\n  .gitignore",
    setup: [
      "Create a folder named student_marks.",
      "Create and activate a virtual environment (optional for this project).",
      "Write the functions in marks.py and the interactive flow in main.py.",
      "Run python main.py.",
      "Run your tests with python test_marks.py (plain asserts are enough).",
    ],
    milestones: [
      {
        id: "m1-functions",
        title: "Core calculation functions",
        description: "Implement stats and grade logic as pure functions with tests.",
        tasks: [
          "Write calculate_stats(marks) returning a dictionary.",
          "Write grade_for(average) using clear boundaries.",
          "Add asserts for empty data and boundary values.",
        ],
      },
      {
        id: "m2-interactive",
        title: "Interactive validated program",
        description: "Connect user input to the calculation layer safely.",
        tasks: [
          "Validate the name is not empty.",
          "Reject non-numeric marks and out-of-range values.",
          "Allow the user to finish entering marks with a clear command.",
        ],
      },
      {
        id: "m3-git-report",
        title: "Report, README, and Git history",
        description: "Polish output and commit the finished project.",
        tasks: [
          "Print a formatted report with aligned labels.",
          "Write a README with run instructions and a sample session.",
          "Commit in at least three meaningful steps.",
        ],
      },
    ],
    starterCode: [
      {
        label: "marks.py",
        language: "python",
        code:
          "def calculate_stats(marks):\n    if not marks:\n        return {\"total\": 0, \"average\": 0, \"highest\": 0, \"lowest\": 0}\n    # TODO: return total, average, highest, lowest\n    pass\n\n\ndef grade_for(average):\n    # TODO: return A-F using boundaries\n    pass\n",
      },
      {
        label: "main.py",
        language: "python",
        code:
          "from marks import calculate_stats, grade_for\n\nname = input(\"Student name: \").strip()\n# TODO: collect marks safely\nmarks = [78, 85, 91]\nstats = calculate_stats(marks)\nprint(f\"{name}: {stats}\")\n",
      },
    ],
    debuggingGuide: [
      "TypeError on addition: one of the marks is still a string. Convert with int() after validating isdigit().",
      "ZeroDivisionError: the marks list is empty. Guard the average calculation.",
      "Wrong grade: check the branch order from highest to lowest.",
      "Program exits immediately: run it from the terminal, not through a file double-click, so input/output works correctly.",
    ],
    testingChecklist: [
      "Normal case: three valid marks produce the correct average.",
      "Boundary case: a mark of 40 passes; 39 does not.",
      "Invalid case: 'abc' is rejected with a useful message.",
      "Empty list: no division by zero.",
      "Report labels match the README example.",
    ],
    acceptanceCriteria: [
      "Program runs in a terminal without unhandled exceptions.",
      "Every numeric input is validated for type and range.",
      "Stats are correct for at least three test lists.",
      "Code is split into functions, not one long script.",
      "README explains setup and shows expected output.",
    ],
    deployment: [
      "This is a local command-line project; deployment is not required.",
      "Push the repository to GitHub so the code and history are backed up.",
    ],
    reflection: [
      "Which function would you change if marks became weighted?",
      "Where did a bug come from, and how did you find it?",
      "What would you validate differently in a web form?",
    ],
    portfolioNotes: [
      "Include a screenshot or code sample of the report.",
      "Write two sentences about the validation decisions you made.",
      "Link the GitHub repository from your learning notes.",
    ],
  },
  {
    id: "p2-student-dashboard",
    order: 2,
    title: "Interactive Student Dashboard",
    tagline: "Turn static HTML into a responsive, stateful interface with React.",
    week: 2,
    difficulty: "Starter",
    problem:
      "Learners need one calm screen that shows what to study next, how much they have completed, and where they need revision. The interface must work on a phone and remain readable on a laptop.",
    objectives: [
      "Structure a page with semantic HTML and responsive CSS.",
      "Manage UI state in React with useState.",
      "Render lists from data and respond to user events.",
    ],
    features: [
      "Header with learner name and current focus",
      "Task list with add, complete, and delete actions",
      "Progress summary calculated from tasks",
      "Responsive card grid using CSS Grid or Flexbox",
      "Empty state and keyboard-accessible controls",
    ],
    userJourney: [
      "Open the dashboard and see today's tasks.",
      "Add a study task and mark it complete.",
      "Watch the progress bar update.",
      "Resize to mobile width and use the layout comfortably.",
    ],
    architecture: [
      "App holds task state and derived completion percentage.",
      "TaskForm handles input and validation.",
      "TaskList renders TaskItem components.",
      "ProgressCard displays derived counts.",
    ],
    folderStructure:
      "student-dashboard/\n  src/\n    App.jsx\n    components/TaskForm.jsx\n    components/TaskList.jsx\n    components/TaskItem.jsx\n    components/ProgressCard.jsx\n    styles.css\n  package.json",
    setup: [
      "Create a Vite React project: npm create vite@latest student-dashboard -- --template react",
      "Install dependencies with npm install.",
      "Start the dev server with npm run dev.",
      "Replace the starter UI with your components.",
    ],
    milestones: [
      {
        id: "m1-layout",
        title: "Responsive static layout",
        description: "Build the page structure and glass card styling without state.",
        tasks: [
          "Create semantic header, main, and section elements.",
          "Add three cards: progress, tasks, and revision focus.",
          "Make the layout single-column on screens below 700px.",
        ],
      },
      {
        id: "m2-state",
        title: "Task state and interactions",
        description: "Add and toggle tasks with React state.",
        tasks: [
          "Store tasks in useState.",
          "Prevent empty task submission.",
          "Allow completing and deleting a task.",
        ],
      },
      {
        id: "m3-polish",
        title: "Derived progress and accessibility",
        description: "Calculate progress from real task data and polish interaction.",
        tasks: [
          "Derive completed count and percentage from tasks.",
          "Show an empty state when no tasks exist.",
          "Verify keyboard focus and labels.",
        ],
      },
    ],
    starterCode: [
      {
        label: "App.jsx",
        language: "javascript",
        code:
          "import { useState } from \"react\";\n\nexport default function App() {\n  const [tasks, setTasks] = useState([\n    { id: 1, title: \"Read HTML basics\", done: true },\n    { id: 2, title: \"Build the task list\", done: false },\n  ]);\n\n  // TODO: add, toggle, delete, derive progress\n  return (\n    <main className=\"dashboard\">\n      <h1>Student Dashboard</h1>\n      <p>{tasks.filter((t) => t.done).length} of {tasks.length} complete</p>\n    </main>\n  );\n}\n",
      },
      {
        label: "styles.css",
        language: "css",
        code:
          "body {\n  margin: 0;\n  background: #08090f;\n  color: #f5f5f7;\n  font-family: system-ui, sans-serif;\n}\n.dashboard { max-width: 1100px; margin: 0 auto; padding: 32px; }\n@media (max-width: 700px) { .dashboard { padding: 16px; } }\n",
      },
    ],
    debuggingGuide: [
      "Blank screen: check the browser console for the first error and fix imports.",
      "State does not update: never mutate arrays; create a new array with map or filter.",
      "List items lack keys: use a stable id, not the array index when items can be removed.",
      "Layout overflows: add min-width: 0 to flex/grid children and test at 360px.",
    ],
    testingChecklist: [
      "Adding a task updates the list and progress.",
      "Empty input is rejected.",
      "Deleting a completed task updates the percentage.",
      "All buttons work with keyboard only.",
      "Mobile layout does not clip content.",
    ],
    acceptanceCriteria: [
      "No console errors during normal use.",
      "Tasks can be added, completed, and deleted.",
      "Progress is derived, not hard-coded.",
      "Layout is usable at 360px width.",
      "At least one reusable component receives props.",
    ],
    deployment: [
      "Create a production build with npm run build.",
      "Deploy the project to Vercel or Netlify using the generated build output.",
      "Verify the live URL on a phone.",
    ],
    reflection: [
      "Which state was derived rather than stored, and why?",
      "What changed when moving from HTML to React?",
      "Which interaction was hardest to make accessible?",
    ],
    portfolioNotes: [
      "Capture desktop and mobile screenshots.",
      "Document the component tree and state shape.",
      "Explain one bug you fixed in the interface.",
    ],
  },
  {
    id: "p3-fullstack-student",
    order: 3,
    title: "Full-Stack Student Application",
    tagline: "Connect a real interface to a real API and a real database.",
    week: 3,
    difficulty: "Foundation",
    problem:
      "A dashboard that loses data on refresh cannot support learning. Students need persistent records with validation, loading states, and clear errors when a network request fails.",
    objectives: [
      "Design REST endpoints with correct status codes.",
      "Create relational tables with primary and foreign keys.",
      "Connect a Next.js client to a backend API and persist data.",
    ],
    features: [
      "Student list loaded from an API",
      "Create student form with server-side validation",
      "Course list and marks relationship",
      "Loading skeletons and error states",
      "Environment-based API base URL",
    ],
    userJourney: [
      "Open the app and see a loading state.",
      "View existing students from the database.",
      "Add a student; the list updates after a successful request.",
      "Submit invalid data and see a field-level error.",
    ],
    architecture: [
      "Next.js client components call a REST API.",
      "API validates requests and returns JSON with status codes.",
      "Database stores students and marks with a foreign key.",
      "Environment variables configure the API origin.",
    ],
    folderStructure:
      "fullstack-student/\n  app/page.tsx\n  app/components/StudentForm.tsx\n  app/components/StudentList.tsx\n  app/api/students/route.ts\n  lib/supabase.ts\n  supabase/schema.sql\n  .env.example",
    setup: [
      "Create a Supabase project (free tier) or run PostgreSQL locally.",
      "Run schema.sql to create students and marks tables.",
      "Copy .env.example to .env.local and add your project URL and anon key.",
      "Start the Next.js app with npm run dev.",
      "Test endpoints with a browser or curl before connecting the UI.",
    ],
    milestones: [
      {
        id: "m1-schema",
        title: "Schema and sample data",
        description: "Create relational tables and seed safe sample rows.",
        tasks: [
          "Create students with id, name, goal, created_at.",
          "Create marks with student_id foreign key and mark value.",
          "Insert sample data with SQL.",
        ],
      },
      {
        id: "m2-api",
        title: "Validated REST endpoints",
        description: "Implement list and create endpoints.",
        tasks: [
          "GET /api/students returns a JSON array.",
          "POST validates name and goal and returns 201.",
          "Return 400 with a readable error for invalid input.",
        ],
      },
      {
        id: "m3-client",
        title: "Connected interface",
        description: "Load and create students from the Next.js client.",
        tasks: [
          "Fetch students on mount with loading state.",
          "Submit the form and refresh data on success.",
          "Show a retry action when the request fails.",
        ],
      },
      {
        id: "m4-security",
        title: "Environment and access rules",
        description: "Protect secrets and restrict data access.",
        tasks: [
          "Use server-side environment variables for private keys.",
          "Enable row-level security and a read policy for your test data.",
          "Confirm .env.local is ignored by Git.",
        ],
      },
    ],
    starterCode: [
      {
        label: "app/api/students/route.ts",
        language: "typescript",
        code:
          "import { NextResponse } from \"next/server\";\n\nexport async function GET() {\n  // TODO: return students from Supabase\n  return NextResponse.json({ students: [] });\n}\n\nexport async function POST(request: Request) {\n  const body = await request.json();\n  // TODO: validate name and goal, insert, return 201 or 400\n  return NextResponse.json({ error: \"Not implemented\" }, { status: 501 });\n}\n",
      },
      {
        label: "supabase/schema.sql",
        language: "sql",
        code:
          "create table students (\n  id bigint generated always as identity primary key,\n  name text not null check (char_length(name) between 1 and 80),\n  goal text not null,\n  created_at timestamptz not null default now()\n);\n\ncreate table marks (\n  id bigint generated always as identity primary key,\n  student_id bigint not null references students(id) on delete cascade,\n  value int not null check (value between 0 and 100)\n);\n",
      },
    ],
    debuggingGuide: [
      "CORS errors: call the API from a server route or configure allowed origins correctly.",
      "401/403 from Supabase: check the anon key, RLS policies, and whether the table is exposed.",
      "Empty list with no error: verify the query actually ran and inspect the network response body.",
      "Form resets but no row appears: check the POST status code and database insert error.",
    ],
    testingChecklist: [
      "GET returns seeded students.",
      "POST with valid data returns 201 and persists after refresh.",
      "POST with empty name returns 400 with an explanation.",
      "Loading and error states are visible and dismissible.",
      "No secret key appears in client-side source or network responses.",
    ],
    acceptanceCriteria: [
      "Data survives a page refresh.",
      "Server validates all user input.",
      "Errors are actionable, not silent.",
      "Database relationships are enforced with a foreign key.",
      "Environment secrets are excluded from Git.",
    ],
    deployment: [
      "Deploy the frontend to Vercel.",
      "Host the database with Supabase.",
      "Add environment variables in the hosting dashboard, never in the repository.",
      "Run the production URL through the testing checklist.",
    ],
    reflection: [
      "Why should validation happen on both client and server?",
      "What does a status code communicate beyond success or failure?",
      "Where would you add authentication first?",
    ],
    portfolioNotes: [
      "Include the architecture diagram and schema.",
      "Document the API endpoints with request/response examples.",
      "Explain how secrets are managed in deployment.",
    ],
  },
  {
    id: "p4-career-roadmap",
    order: 4,
    title: "AI Career Roadmap Generator",
    tagline: "Your first AI product: structured input, constrained model output, usable roadmap.",
    week: 4,
    difficulty: "Foundation",
    problem:
      "Beginners receive generic advice from scattered tutorials. A focused product can collect a learner's goal, available time, and current level, then produce a structured, realistic learning plan with clear next actions.",
    objectives: [
      "Design system and user prompts with a strict output shape.",
      "Call an LLM from server-side code and handle failures.",
      "Validate structured output before rendering it in the UI.",
    ],
    features: [
      "Short guided form: goal, level, weekly time",
      "Server endpoint that builds a constrained prompt",
      "JSON roadmap with phases, skills, and milestones",
      "Loading, error, and simulation states",
      "Local saving of generated roadmaps",
      "Clear disclaimer that the plan is educational guidance",
    ],
    userJourney: [
      "Choose a career goal and current skill level.",
      "Enter weekly study time and submit.",
      "See a loading state while the plan is generated.",
      "Review phases and milestones; save the roadmap.",
      "Handle a failed generation with retry guidance.",
    ],
    architecture: [
      "Client form validates ranges and sends a typed request.",
      "Server route checks input, rate limits, and builds the prompt.",
      "Model returns JSON; server parses and validates it.",
      "Client renders phases and stores the result locally.",
      "Simulation mode returns a clearly labeled example without an API key.",
    ],
    folderStructure:
      "roadmap-generator/\n  app/page.tsx\n  app/api/generate/route.ts\n  components/RoadmapForm.tsx\n  components/RoadmapView.tsx\n  lib/schema.ts\n  lib/simulated-roadmap.ts\n  .env.example",
    setup: [
      "Create a Next.js project with TypeScript.",
      "Copy .env.example to .env.local and add an API key if you have one.",
      "Without a key, keep simulation mode enabled and label it in the UI.",
      "Run npm run dev and test both success and invalid-input paths.",
    ],
    milestones: [
      {
        id: "m1-form",
        title: "Validated learner form",
        description: "Build the goal, level, and time inputs with clear constraints.",
        tasks: [
          "Add selects and number inputs with labels.",
          "Validate required values and ranges on the client.",
          "Show inline error messages, not alerts.",
        ],
      },
      {
        id: "m2-endpoint",
        title: "Secure generation endpoint",
        description: "Call the model from the server with structured instructions.",
        tasks: [
          "Read the API key from a server environment variable.",
          "Build a prompt that requires a JSON roadmap schema.",
          "Return typed errors for timeout or invalid model output.",
        ],
      },
      {
        id: "m3-output",
        title: "Validated roadmap display",
        description: "Parse, validate, and render the roadmap without layout breakage.",
        tasks: [
          "Validate every required field before rendering.",
          "Show phases as accessible sections with milestones.",
          "Add a simulation label when no real API call was made.",
        ],
      },
      {
        id: "m4-persist",
        title: "Save and revisit roadmaps",
        description: "Store generated plans locally and list previous plans.",
        tasks: [
          "Save roadmaps in IndexedDB or localStorage.",
          "Allow opening and deleting a saved roadmap.",
          "Handle storage failures with a visible message.",
        ],
      },
    ],
    starterCode: [
      {
        label: "lib/schema.ts",
        language: "typescript",
        code:
          "export type Roadmap = {\n  title: string;\n  summary: string;\n  phases: { name: string; weeks: number; skills: string[]; milestone: string }[];\n};\n\nexport function isValidRoadmap(value: unknown): value is Roadmap {\n  // TODO: check every required field and array shape\n  return false;\n}\n",
      },
      {
        label: "app/api/generate/route.ts",
        language: "typescript",
        code:
          "import { NextResponse } from \"next/server\";\n\nexport async function POST(request: Request) {\n  const body = await request.json();\n  // TODO: validate, rate limit, call model, validate response\n  return NextResponse.json({ error: \"Not implemented\" }, { status: 501 });\n}\n",
      },
    ],
    debuggingGuide: [
      "Model returns prose instead of JSON: tighten the system prompt, include an example schema, and validate.",
      "401 from the provider: confirm the key is on the server and the header format is correct.",
      "UI crashes after generation: log the parsed object and validate each field before rendering.",
      "Slow responses: add a timeout and show a clear retry state instead of a spinner forever.",
    ],
    testingChecklist: [
      "Valid input produces a roadmap with at least three phases.",
      "Invalid input returns a readable 400 error.",
      "A malformed model response is rejected safely.",
      "Simulation mode is clearly labeled.",
      "Saved roadmaps survive a refresh.",
      "No API key appears in the browser.",
    ],
    acceptanceCriteria: [
      "The endpoint works without exposing secrets.",
      "Every generated field is validated before display.",
      "The app remains usable when the AI call fails.",
      "Simulation is never presented as a real AI result.",
      "The roadmap fits mobile and desktop layouts.",
    ],
    deployment: [
      "Deploy to Vercel and set environment variables in the project settings.",
      "Test the live endpoint with invalid input and with a valid request.",
      "Monitor API usage and set a spending limit with your provider.",
    ],
    reflection: [
      "Which prompt constraint mattered most for reliability?",
      "How did you distinguish simulation from real AI output?",
      "What would you change before letting other people use it?",
    ],
    portfolioNotes: [
      "Include the prompt strategy and output schema.",
      "Show a screenshot of a complete roadmap.",
      "Describe one failure mode and the guard you added.",
    ],
  },
  {
    id: "p5-doc-retrieval",
    order: 5,
    title: "Document Knowledge Retrieval System",
    tagline: "Ground answers in real study material with embeddings and citations.",
    week: 5,
    difficulty: "Intermediate",
    problem:
      "A model answering from memory can invent details. Students need answers grounded in a known set of notes, with sources they can inspect. The system must admit when the material does not contain an answer.",
    objectives: [
      "Chunk documents with metadata and overlap.",
      "Generate embeddings and store them in a vector-enabled database.",
      "Retrieve top-k chunks and produce a cited answer with an abstention path.",
    ],
    features: [
      "Upload or seed three short study documents",
      "Chunking with document and section metadata",
      "Semantic search with similarity scores",
      "Grounded answer with source citations",
      "Insufficient-evidence response",
      "Retrieval evaluation set of 10 questions",
    ],
    userJourney: [
      "Open the document library and confirm ingested sources.",
      "Ask a question through a structured question input.",
      "See retrieved excerpts with scores and a cited answer.",
      "Ask an unrelated question and receive a clear insufficient-evidence response.",
    ],
    architecture: [
      "Ingestion extracts text and splits it into overlapping chunks.",
      "Embeddings are stored with source metadata in PostgreSQL/pgvector or a vector store.",
      "A query embedding retrieves top-k chunks by cosine similarity.",
      "The prompt includes only retrieved context and requires citations.",
      "A relevance threshold triggers abstention before generation.",
    ],
    folderStructure:
      "document-retrieval/\n  app/page.tsx\n  app/api/ingest/route.ts\n  app/api/ask/route.ts\n  lib/chunk.ts\n  lib/embed.ts\n  lib/retrieve.ts\n  supabase/schema.sql\n  data/notes/*.md",
    setup: [
      "Create a Supabase project and enable the pgvector extension.",
      "Run the schema for documents, chunks, and embeddings.",
      "Add API keys to .env.local on the server only.",
      "Seed the sample notes and run the evaluation questions.",
    ],
    milestones: [
      {
        id: "m1-ingest",
        title: "Ingestion and chunking",
        description: "Turn documents into metadata-rich chunks.",
        tasks: [
          "Extract plain text from at least three documents.",
          "Split into 300–500 word chunks with a small overlap.",
          "Store title, section, and chunk index.",
        ],
      },
      {
        id: "m2-search",
        title: "Embedding and retrieval",
        description: "Store vectors and retrieve relevant chunks.",
        tasks: [
          "Generate embeddings for each chunk.",
          "Implement top-k similarity search.",
          "Display similarity scores for transparency.",
        ],
      },
      {
        id: "m3-grounded",
        title: "Cited generation",
        description: "Answer only from retrieved context.",
        tasks: [
          "Build a prompt that requires source IDs.",
          "Reject or abstain when relevance is too low.",
          "Render citations next to supported claims.",
        ],
      },
      {
        id: "m4-eval",
        title: "Retrieval evaluation",
        description: "Measure whether the system finds the right evidence.",
        tasks: [
          "Create 10 questions with expected source sections.",
          "Record top-k hit rate.",
          "Fix one chunking or retrieval weakness.",
        ],
      },
    ],
    starterCode: [
      {
        label: "lib/chunk.ts",
        language: "typescript",
        code:
          "export type Chunk = { id: string; doc: string; section: string; text: string };\n\nexport function chunkText(doc: string, section: string, wordsPerChunk = 400): Chunk[] {\n  const words = doc.split(/\\s+/);\n  // TODO: split with overlap and stable ids\n  return [];\n}\n",
      },
      {
        label: "supabase/schema.sql",
        language: "sql",
        code:
          "create extension if not exists vector;\n\ncreate table documents (\n  id bigint generated always as identity primary key,\n  title text not null\n);\n\ncreate table chunks (\n  id bigint generated always as identity primary key,\n  document_id bigint not null references documents(id) on delete cascade,\n  section text not null,\n  content text not null,\n  embedding vector(1536)\n);\n",
      },
    ],
    debuggingGuide: [
      "Retrieval returns irrelevant chunks: check chunk size, embedding model consistency, and similarity metric.",
      "The answer cites sources that do not support it: validate citations against retrieved IDs and lower temperature.",
      "pgvector query fails: confirm the extension is enabled and the vector dimension matches the model.",
      "No abstention: add a score threshold and an explicit instruction to say when evidence is insufficient.",
    ],
    testingChecklist: [
      "Each chunk has document and section metadata.",
      "A known question retrieves the expected source in the top 3.",
      "An unrelated question triggers abstention.",
      "Every factual claim in a generated answer has a citation.",
      "The evaluation set records real hit rates.",
    ],
    acceptanceCriteria: [
      "Ingestion is repeatable and avoids duplicate chunks.",
      "Retrieval is measured, not assumed.",
      "Answers are grounded and cite sources.",
      "The system admits missing knowledge.",
      "API keys remain server-side.",
    ],
    deployment: [
      "Deploy the app with server routes and the vector database.",
      "Seed the production knowledge base deliberately.",
      "Protect ingestion with an admin check or a local-only script.",
    ],
    reflection: [
      "Where did chunking hurt retrieval quality?",
      "How would you evaluate answer faithfulness, not just relevance?",
      "What would change with 1,000 documents instead of three?",
    ],
    portfolioNotes: [
      "Include a retrieval pipeline diagram.",
      "Show an example with citations and one abstention.",
      "Report your evaluation questions and hit rate.",
    ],
  },
  {
    id: "p6-automation",
    order: 6,
    title: "AI Automation Workflow",
    tagline: "Design an approval-gated workflow that safely automates a real study task.",
    week: 6,
    difficulty: "Intermediate",
    problem:
      "Repetitive work such as summarizing study notes or drafting weekly reports wastes time. Automation should remove that work without taking irreversible actions without human approval.",
    objectives: [
      "Model a workflow with triggers, conditions, and transformations.",
      "Call an HTTP API and validate the response.",
      "Require explicit human approval before external side effects.",
    ],
    features: [
      "Scheduled or webhook trigger",
      "Input validation and normalization",
      "LLM summarization step with a timeout",
      "Human approval gate before saving or sending",
      "Error branch that logs the failure safely",
      "Importable n8n workflow JSON using placeholder credentials",
    ],
    userJourney: [
      "Trigger the workflow with a sample study note.",
      "See the normalized input and generated summary.",
      "Approve or reject the external action.",
      "Inspect a failed run in the error path.",
    ],
    architecture: [
      "Webhook receives a note and a secret token.",
      "Set node normalizes fields.",
      "HTTP node calls a model endpoint with a timeout.",
      "IF node validates the summary length and structure.",
      "Wait for approval, then save to the destination.",
      "Error trigger logs the failure without exposing private content.",
    ],
    folderStructure:
      "automation/\n  workflow.json\n  README.md\n  sample-input.json\n  .env.example\n  diagram.svg",
    setup: [
      "Install n8n locally or use a hosted instance.",
      "Import workflow.json.",
      "Create credentials with placeholder names; never commit real values.",
      "Send sample-input.json to the webhook and inspect each node.",
    ],
    milestones: [
      {
        id: "m1-trigger",
        title: "Trigger and validation",
        description: "Receive input and reject malformed requests.",
        tasks: [
          "Create a webhook trigger with a test payload.",
          "Validate required fields and token presence.",
          "Return a clear 400 path for invalid data.",
        ],
      },
      {
        id: "m2-transform",
        title: "AI step and validation",
        description: "Generate a summary and verify its shape.",
        tasks: [
          "Call a model API with a structured prompt.",
          "Set a timeout and a fallback message.",
          "Reject outputs that are empty or too long.",
        ],
      },
      {
        id: "m3-approval",
        title: "Human approval gate",
        description: "Require explicit approval before external actions.",
        tasks: [
          "Pause before the save/send node.",
          "Show the proposed action and destination.",
          "Log approved and rejected outcomes separately.",
        ],
      },
    ],
    starterCode: [
      {
        label: "sample-input.json",
        language: "json",
        code:
          "{\n  \"note\": \"Today I learned that embeddings turn text into vectors used for semantic search.\",\n  \"destination\": \"study-log\",\n  \"requestedBy\": \"learner\"\n}\n",
      },
      {
        label: "workflow-outline.txt",
        language: "bash",
        code:
          "Webhook -> Validate token -> Normalize -> HTTP (LLM, timeout) -> Validate summary -> Wait for approval -> Save -> Log\n                                                                |-> Error branch -> Safe log",
      },
    ],
    debuggingGuide: [
      "Webhook returns 404: confirm the workflow is active and the method/path match.",
      "Approval never resumes: check the wait node configuration and test with a real execution.",
      "Model output is malformed: log the raw response in the test environment, never with private production data.",
      "Duplicate actions: add an idempotency key based on the request id.",
    ],
    testingChecklist: [
      "Invalid payload is rejected before any AI call.",
      "Timeout produces a safe error branch.",
      "Rejected approval prevents the external action.",
      "Logs contain no secrets or private note content.",
      "The exported workflow imports successfully with placeholder credentials.",
    ],
    acceptanceCriteria: [
      "The workflow runs end to end with sample data.",
      "External actions require explicit approval.",
      "Failures are visible and do not auto-retry endlessly.",
      "Secrets are stored in credentials, not in the JSON.",
      "A README explains how to import and test safely.",
    ],
    deployment: [
      "Host n8n securely or run it locally for the course.",
      "Use environment credentials and restrict webhook access.",
      "Disable the workflow when finished to avoid accidental cost.",
    ],
    reflection: [
      "Which step needed a human gate and why?",
      "What could go wrong if the workflow retried automatically?",
      "How would you monitor cost per execution?",
    ],
    portfolioNotes: [
      "Export the workflow with credentials removed.",
      "Include the architecture diagram and approval screenshot.",
      "Document one failure test and the safe outcome.",
    ],
  },
  {
    id: "p7-capstone",
    order: 7,
    title: "AI Career Roadmap Generator — Capstone",
    tagline: "Build, test, secure, deploy, and present one complete AI product.",
    week: 7,
    difficulty: "Intermediate",
    problem:
      "Most learners know they should study, but not what to study next or how to prove progress. The capstone turns scattered advice into a structured, editable learning roadmap that adapts to a learner's goal and available time, while being honest about its limits.",
    objectives: [
      "Integrate AI generation, structured validation, persistence, and a polished interface.",
      "Apply security, testing, and evaluation practices from Weeks 4–8.",
      "Deploy a working product and present it with evidence.",
    ],
    features: [
      "Student information input and skill-level selection",
      "Career goal and available weekly study time",
      "Server-side structured model call with a simulation fallback",
      "Validated roadmap phases, skills, and milestones",
      "Local roadmap library with progress tracking",
      "Optional knowledge retrieval for recommendations",
      "Responsive Liquid Glass interface",
      "Error, loading, and empty states",
      "Basic analytics events for generation success and milestone completion",
      "Deployed public URL",
    ],
    userJourney: [
      "Complete a short form with goal, level, and weekly time.",
      "Generate a roadmap and see phases with realistic weekly commitments.",
      "Save it and check off milestones as study progresses.",
      "Return later and continue from saved progress.",
      "Handle a generation failure without losing form input.",
    ],
    architecture: [
      "Next.js App Router client with validated forms.",
      "Server route validates input, rate limits, and calls the model.",
      "Output schema validated with Zod before persistence.",
      "IndexedDB stores saved roadmaps and milestone progress locally.",
      "Optional retrieval layer supplies curated official resources.",
      "Analytics events are stored locally; no private data leaves without opt-in.",
    ],
    folderStructure:
      "ai-career-roadmap/\n  app/\n    page.tsx\n    roadmap/page.tsx\n    api/generate/route.ts\n  components/\n    RoadmapForm.tsx\n    RoadmapView.tsx\n    ProgressRail.tsx\n  lib/\n    schema.ts\n    prompt.ts\n    storage.ts\n    analytics.ts\n  tests/\n  README.md\n  .env.example",
    setup: [
      "Reuse the Week 4 prototype as the starting point.",
      "Install and configure environment variables for optional AI generation.",
      "Create the production schema and local storage layer.",
      "Add the test suite and evaluation checklist.",
      "Deploy to Vercel and verify with the acceptance list.",
    ],
    milestones: [
      {
        id: "m1-prd",
        title: "PRD and scope lock",
        description: "Define the user, problem, MVP features, and non-goals.",
        tasks: [
          "Write a one-page PRD with target user and problem.",
          "List five MVP features and three explicit non-goals.",
          "Define acceptance criteria for each feature.",
        ],
      },
      {
        id: "m2-ui",
        title: "Production interface",
        description: "Build the final responsive forms and roadmap views.",
        tasks: [
          "Design desktop and mobile layouts.",
          "Add loading skeletons and field-level validation.",
          "Verify keyboard navigation and contrast.",
        ],
      },
      {
        id: "m3-ai",
        title: "Structured AI generation",
        description: "Implement server-side generation with validation and fallback.",
        tasks: [
          "Build the prompt and JSON schema.",
          "Validate model output and handle malformed responses.",
          "Add rate limiting and simulation labeling.",
        ],
      },
      {
        id: "m4-data",
        title: "Persistence and progress",
        description: "Save roadmaps and milestone completion reliably.",
        tasks: [
          "Create the local storage schema with a version.",
          "Add save, open, export, and delete flows.",
          "Check off milestones and show progress.",
        ],
      },
      {
        id: "m5-testing",
        title: "Tests and evaluation",
        description: "Prove the core flows work and measure answer quality.",
        tasks: [
          "Add unit tests for validation and progress calculations.",
          "Run an end-to-end test of the generation flow.",
          "Create an evaluation set for roadmap quality.",
        ],
      },
      {
        id: "m6-security",
        title: "Security and privacy review",
        description: "Remove secrets and protect user data.",
        tasks: [
          "Confirm no API key is shipped to the client.",
          "Add input limits and rate limiting.",
          "Document what data is stored and where.",
        ],
      },
      {
        id: "m7-launch",
        title: "Deployment and portfolio launch",
        description: "Ship the product and publish the case study.",
        tasks: [
          "Deploy to a public URL and test the live flow.",
          "Write a README with architecture and setup.",
          "Record a two-minute demo and a limitations section.",
        ],
      },
    ],
    starterCode: [
      {
        label: "lib/prompt.ts",
        language: "typescript",
        code:
          "export function buildPrompt(input: { goal: string; level: string; weeklyHours: number }) {\n  return `You are an educational planning assistant.\nCreate a realistic roadmap for a learner.\nGoal: ${input.goal}\nLevel: ${input.level}\nWeekly study hours: ${input.weeklyHours}\nReturn JSON only with title, summary, and phases[] (name, weeks, skills[], milestone).\nDo not promise employment. Keep weekly workload realistic.`;\n}\n",
      },
      {
        label: "lib/schema.ts",
        language: "typescript",
        code:
          "import { z } from \"zod\";\n\nexport const RoadmapSchema = z.object({\n  title: z.string().min(3).max(120),\n  summary: z.string().min(20).max(1000),\n  phases: z.array(z.object({\n    name: z.string().min(2),\n    weeks: z.number().int().min(1).max(12),\n    skills: z.array(z.string()).min(1).max(8),\n    milestone: z.string().min(3),\n  })).min(2).max(8),\n});\n",
      },
    ],
    debuggingGuide: [
      "Generation returns invalid JSON: log the error type, tighten the prompt, and keep the fallback UI.",
      "Roadmap disappears after refresh: confirm the persistence layer writes before navigation.",
      "Deployment fails: run the production build locally and fix type errors first.",
      "API costs spike: add rate limits, input length caps, and usage monitoring.",
    ],
    testingChecklist: [
      "Invalid form input is blocked with clear messages.",
      "A valid request produces a schema-compliant roadmap.",
      "Malformed model output does not crash the app.",
      "Saved roadmaps persist across refresh.",
      "Milestone progress survives refresh.",
      "Deployed URL works on mobile.",
      "No secret key appears in client bundles.",
      "Error states are accessible and actionable.",
    ],
    acceptanceCriteria: [
      "A new user can generate and save a roadmap without instructions.",
      "All AI output is validated before rendering.",
      "The product remains useful in simulation mode.",
      "No fabricated claims of guaranteed employment.",
      "Security checklist passes.",
      "Deployment is live and verified.",
      "README, architecture diagram, test summary, and demo are complete.",
    ],
    deployment: [
      "Push to GitHub with a clean history and no secrets.",
      "Deploy to Vercel with server-side environment variables.",
      "Set provider spending limits and monitor the first day.",
      "Verify the live URL, mobile layout, and failure paths.",
      "Add the URL and demo link to your portfolio notes.",
    ],
    reflection: [
      "What evidence convinced you the roadmap is useful?",
      "Which feature did you cut, and why was that the right call?",
      "What is the next highest-value improvement after launch?",
      "How would you handle 1,000 users without violating privacy?",
    ],
    portfolioNotes: [
      "Write a case study: problem, users, constraints, decisions, evidence.",
      "Include architecture, screenshots, evaluation data, and limitations.",
      "Publish a short demo video with no private learner data.",
      "State clearly that this is an educational tool, not an employment guarantee.",
    ],
    isCapstone: true,
  },
];

export const PROJECT_BY_ID = new Map(PROJECTS.map((project) => [project.id, project]));
