import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day11: Lesson = {
  day: 11,
  week: 3,
  title: "TypeScript and Next.js",
  subtitle: "Add types to JavaScript and understand how Next.js structures a modern web application.",
  domains: ["frontend", "programming"],
  minutes: 120,
  objectives: [
    "Describe how TypeScript adds static types to JavaScript and catches mistakes before runtime.",
    "Define interfaces and typed functions to model application data such as a study dashboard.",
    "Explain the Next.js App Router structure including layouts, routes, and server versus client components.",
    "Decide when a component needs the \"use client\" directive based on interactivity and browser APIs.",
  ],
  prerequisites: [
    "Day 8-9: JavaScript values, functions, objects, and DOM/state basics",
    "Day 10: React components, props, state, and rendering",
  ],
  why: "As products grow, plain JavaScript makes it easy to pass the wrong shape of data between components, pages, and APIs. TypeScript makes those mistakes visible while you write code. Next.js gives React a production structure for routing, layouts, and server rendering, which is the foundation you will use when connecting a real frontend to a backend in Week 3.",
  analogy:
    "JavaScript is like packing boxes without labels: you can put anything inside, but you only discover mistakes when someone opens the wrong box. TypeScript is the label on each box that says what belongs inside. Next.js is the warehouse system that decides where boxes are stored, which door customers use, and which work happens in the back room versus at the front counter.",
  simpler:
    "TypeScript lets you describe what kind of data a variable or function expects. If you use the wrong kind, your editor warns you. Next.js is a React framework that organizes pages into folders and can render parts of the UI on the server before sending them to the browser.",
  telugu:
    "TypeScript అనేది JavaScript కి types ని дода చేసి, code run అయ్యే ముందే తప్పులు చూపించే భాష. Interface మరియు typed function ఉపయోగించి study dashboard వంటి data shape ని స్పష్టంగా model చేయవచ్చు. Next.js లో App Router, layouts, server components, client components ద్వారా page structure మరియు rendering ఎక్కడ జరుగుతుందో నిర్ణయిస్తాం.",
  realProduct:
    "A learning dashboard like Notion or a course platform shows typed records such as lessons, progress, and due dates. The frontend needs predictable data shapes, while the framework decides which content can be rendered on the server for speed and which interactive parts must run in the browser.",
  sections: [
    {
      id: "d11-s1",
      title: "Why TypeScript exists",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "**TypeScript** is a language built on top of JavaScript. It adds **static types**, which means you can describe the kind of value a variable, parameter, or return value should hold. \"Static\" here means the check happens before the program runs, usually in your editor or during a build.\n\nTypeScript code is compiled (translated) into JavaScript because browsers and Node.js run JavaScript. The type annotations are removed during that step. This gives you safety during development without changing how the final JavaScript runs.\n\nThe main benefit is early feedback. If a function expects a number but receives a string, TypeScript can report the problem immediately. In a small script this may feel optional, but in a product with many files and developers it prevents many avoidable bugs.",
        },
        {
          type: "code",
          language: "typescript",
          title: "JavaScript problem, TypeScript catch",
          code:
            "function minutesToHours(minutes: number): number {\n  return minutes / 60;\n}\n\nconst result = minutesToHours(90);\nconsole.log(result);\n\n// minutesToHours(\"90\") would be a TypeScript error.",
          output: "1.5",
          explanation:
            "The parameter and return type are both declared as number. TypeScript allows 90 but would reject \"90\" because a string is not a number.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Types are a development tool",
          content:
            "TypeScript types do not exist at runtime. They help you while writing and building code. If you need to validate unknown data from a user or API at runtime, you still need runtime checks.",
        },
        {
          type: "check",
          question: mcq(
            "d11-c1",
            "TypeScript basics",
            "frontend",
            "What is the main advantage of static types in TypeScript?",
            [
              "They make the browser run JavaScript faster",
              "They catch type mismatches before the code runs",
              "They replace the need for tests completely",
              "They store data in a database automatically",
            ],
            1,
            "Static types are checked before runtime, so mismatches like passing a string where a number is expected are caught early.",
          ),
        },
      ],
    },
    {
      id: "d11-s2",
      title: "Types, interfaces, and typed functions",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "A **type annotation** tells TypeScript what a value is. Common primitive types include `string`, `number`, `boolean`, and `null`. You can also type arrays, such as `string[]` for an array of strings.\n\nAn **interface** describes the shape of an object. It lists property names and their types. This is useful for product data like a lesson, a user, or a dashboard card because every part of the app can agree on the same shape.\n\nA **typed function** declares parameter types and a return type. This makes the function's contract clear: what goes in, and what comes out. When you model a study dashboard, you might define a `StudyTask` interface and write functions that calculate totals or filter completed tasks.",
        },
        {
          type: "code",
          language: "typescript",
          title: "Modeling a study dashboard",
          code:
            "interface StudyTask {\n  id: number;\n  title: string;\n  minutes: number;\n  completed: boolean;\n}\n\nfunction remainingMinutes(tasks: StudyTask[]): number {\n  let total = 0;\n  for (const task of tasks) {\n    if (!task.completed) {\n      total += task.minutes;\n    }\n  }\n  return total;\n}\n\nconst tasks: StudyTask[] = [\n  { id: 1, title: \"Read lesson\", minutes: 30, completed: true },\n  { id: 2, title: \"Practice code\", minutes: 45, completed: false },\n];\n\nconsole.log(remainingMinutes(tasks));",
          output: "45",
          explanation:
            "The StudyTask interface defines the object shape. The function accepts only an array of StudyTask objects and returns a number, making its behavior predictable.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Interface vs type alias",
          content:
            "Both `interface` and `type` can describe object shapes. For beginners, interfaces are a clear choice for object models. You will see both in real codebases; the important skill is reading the shape they describe.",
        },
        {
          type: "check",
          question: fillq(
            "d11-c2",
            "TypeScript interfaces",
            "frontend",
            "The TypeScript keyword used to describe an object's shape in this lesson is _____.",
            ["interface", "Interface"],
            "An interface declares the property names and types that an object must have.",
          ),
        },
      ],
    },
    {
      id: "d11-s3",
      title: "Narrowing and safe unions",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Sometimes a value can be more than one kind. A **union type** expresses this with `|`, for example `string | number`. Unions are useful, but before you use the value you often need to **narrow** it.\n\n**Narrowing** means checking the value so TypeScript knows which specific type it is in a branch of code. Common narrowing tools are `typeof`, equality checks, and checking for `null` or `undefined`.\n\nThis matters in real apps because data is often optional. A selected task might be `StudyTask | null`. You must handle the `null` case before reading `task.title`, otherwise you risk runtime errors.",
        },
        {
          type: "code",
          language: "typescript",
          title: "Narrowing a union",
          code:
            "function formatMinutes(value: number | null): string {\n  if (value === null) {\n    return \"No estimate\";\n  }\n  return value + \" min\";\n}\n\nconsole.log(formatMinutes(45));\nconsole.log(formatMinutes(null));",
          output: "45 min\nNo estimate",
          explanation:
            "The null check narrows the type. Inside the if block, value is null. After the return, TypeScript knows value must be a number.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Avoid using any as an escape hatch",
          content:
            "TypeScript has a special type called `any` that disables type checking. It can be tempting when you are stuck, but it removes the safety you added TypeScript for. Prefer a specific type, a union, or `unknown` with narrowing.",
        },
        {
          type: "check",
          question: predictq(
            "d11-c3",
            "Type narrowing",
            "frontend",
            "What does this function return for the input null?",
            "function label(value: string | null): string {\n  if (value === null) {\n    return \"Missing\";\n  }\n  return value.toUpperCase();\n}\n\nconsole.log(label(null));",
            "typescript",
            ["Missing"],
            "The if condition is true when value is null, so the function returns \"Missing\" before calling toUpperCase().",
          ),
        },
      ],
    },
    {
      id: "d11-s4",
      title: "Next.js App Router and component types",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "**Next.js** is a framework built on React. A framework provides structure and conventions so you do not have to assemble routing, rendering, and build setup yourself. Next.js uses the **App Router**, where folders inside the `app/` directory define routes.\n\nA `page.tsx` file becomes a route. A `layout.tsx` file wraps pages with shared UI such as navigation. By default, components in the App Router are **Server Components**. A Server Component renders on the server and can safely read server-side data without sending that logic to the browser.\n\nA **Client Component** runs in the browser. You mark it by putting `\"use client\"` at the top of the file. Client Components are needed when you use React state, effects, event handlers like `onClick`, or browser-only APIs such as `window`.",
        },
        {
          type: "diagram",
          id: "react-tree",
          caption: "A layout wraps pages and components. Some parts can be server-rendered while interactive leaves become client components.",
        },
        {
          type: "compare",
          leftTitle: "Server Component",
          left: [
            "Default in the App Router",
            "Can render on the server",
            "Good for data fetching and static structure",
            "Cannot use useState or onClick",
          ],
          rightTitle: "Client Component",
          right: [
            "Needs \"use client\" at top of file",
            "Runs in the browser",
            "Good for forms, buttons, and live interaction",
            "Can use state, effects, and browser APIs",
          ],
        },
        {
          type: "code",
          language: "typescript",
          title: "A small client component",
          code:
            "\"use client\";\n\nimport { useState } from \"react\";\n\nexport default function Counter() {\n  const [count, setCount] = useState(0);\n  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;\n}",
          explanation:
            "This component uses useState and an onClick handler, so it must be a Client Component. The \"use client\" directive tells Next.js to include it in browser-side JavaScript.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Use client components only where needed",
          content:
            "Start with server components by default. Move only the interactive part into a client component. This keeps the browser bundle smaller and makes data flow clearer.",
        },
        {
          type: "check",
          question: tf(
            "d11-c4",
            "Next.js components",
            "frontend",
            "A component that uses useState should be marked with \"use client\" in the Next.js App Router.",
            true,
            "useState is a browser-side React feature. In the App Router, components that need state or event handlers must be Client Components.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Typed dashboard summary function",
      language: "typescript",
      code:
        "interface StudyTask {\n  title: string;\n  minutes: number;\n  completed: boolean;\n}\n\nfunction dashboardSummary(tasks: StudyTask[]): string {\n  let done = 0;\n  let remaining = 0;\n  for (const task of tasks) {\n    if (task.completed) {\n      done += 1;\n    } else {\n      remaining += task.minutes;\n    }\n  }\n  return `Done: ${done} | Remaining: ${remaining} min`;\n}\n\nconsole.log(dashboardSummary([\n  { title: \"Read\", minutes: 20, completed: true },\n  { title: \"Build\", minutes: 40, completed: false },\n]));",
      output: "Done: 1 | Remaining: 40 min",
      walkthrough: [
        "The interface defines the shape every task object must follow.",
        "The function loops through the typed array and updates two counters.",
        "The return type is string, so the function must return a formatted summary.",
        "The example data matches the interface, so TypeScript can verify the call.",
      ],
    },
    {
      title: "Choosing server or client rendering",
      language: "typescript",
      code:
        "// app/dashboard/page.tsx (Server Component by default)\nimport ProgressCard from \"./ProgressCard\";\n\nexport default function DashboardPage() {\n  const studentName = \"Asha\";\n  return (\n    <main>\n      <h1>{studentName}'s Dashboard</h1>\n      <ProgressCard initialMinutes={25} />\n    </main>\n  );\n}\n\n// app/dashboard/ProgressCard.tsx\n// \"use client\" needed because it uses useState and onClick.",
      output: "A page renders on the server and includes an interactive client card.",
      walkthrough: [
        "DashboardPage has no state or click handlers, so it can stay a Server Component.",
        "ProgressCard needs interaction, so it should be moved into its own Client Component file.",
        "The server page can still render the client component as a child.",
        "This split keeps interactive code small and focused.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Using `any` for every value to silence TypeScript errors.",
      why: "It disables type checking, so the code loses the safety TypeScript is meant to provide.",
      fix: "Use a specific type, an interface, or a union. If the value is unknown, narrow it before use.",
    },
    {
      mistake: "Adding \"use client\" to every Next.js component by habit.",
      why: "It makes more code run in the browser than necessary and can complicate data fetching and performance.",
      fix: "Keep components as Server Components by default and add \"use client\" only when you need state, effects, events, or browser APIs.",
    },
    {
      mistake: "Assuming TypeScript validates API data at runtime.",
      why: "Type annotations are removed when TypeScript compiles to JavaScript, so they cannot protect against bad external data by themselves.",
      fix: "Validate untrusted data at runtime and use TypeScript types to describe the expected shape inside your code.",
    },
  ],
  guidedPractice: {
    title: "Type a small study dashboard model",
    steps: [
      "Create a file named dashboard.ts in your editor.",
      "Define an interface named StudyTask with id, title, minutes, and completed fields.",
      "Create an array with three StudyTask objects, including one completed and one incomplete task.",
      "Write a typed function that returns the total minutes of incomplete tasks.",
      "Call the function and print the result with console.log.",
      "Change one property to the wrong type on purpose, read the TypeScript error, then fix it.",
    ],
  },
  exercise: exercise({
    id: "d11-study-summary",
    kind: "code",
    title: "Typed study dashboard summary",
    language: "typescript",
    difficulty: 2,
    brief:
      "Write a function solve(tasks) that receives an array of task objects and returns a summary string in the format \"Done: <count> | Remaining: <minutes> min\". Count completed tasks and sum minutes of tasks that are not completed.",
    requirements: [
      "Define a StudyTask type or interface with title (string), minutes (number), and completed (boolean).",
      "Return a string in the exact format: Done: 2 | Remaining: 45 min.",
      "Count tasks where completed is true as done.",
      "Sum minutes only for tasks where completed is false.",
    ],
    starter:
      "type StudyTask = {\n  title: string;\n  minutes: number;\n  completed: boolean;\n};\n\nfunction solve(tasks: StudyTask[]): string {\n  // Calculate done count and remaining minutes\n  return \"Done: 0 | Remaining: 0 min\";\n}\n",
    solution:
      "type StudyTask = {\n  title: string;\n  minutes: number;\n  completed: boolean;\n};\n\nfunction solve(tasks: StudyTask[]): string {\n  let done = 0;\n  let remaining = 0;\n  for (const task of tasks) {\n    if (task.completed) {\n      done += 1;\n    } else {\n      remaining += task.minutes;\n    }\n  }\n  return `Done: ${done} | Remaining: ${remaining} min`;\n}\n",
    tests: [
      functionTest(
        "Mixed tasks",
        [[
          { title: "Read notes", minutes: 20, completed: true },
          { title: "Code practice", minutes: 45, completed: false },
          { title: "Quiz", minutes: 15, completed: true },
        ]],
        "Done: 2 | Remaining: 45 min",
      ),
      functionTest(
        "All incomplete",
        [[
          { title: "Plan", minutes: 10, completed: false },
          { title: "Build", minutes: 30, completed: false },
        ]],
        "Done: 0 | Remaining: 40 min",
      ),
      functionTest(
        "Empty list",
        [[]],
        "Done: 0 | Remaining: 0 min",
      ),
    ],
    hints: [
      "Loop over the tasks once and track two totals: done count and remaining minutes.",
      "Only add minutes when completed is false.",
      "Use a template string to match the required output format exactly.",
    ],
    edgeCases: [
      "An empty task list should return zero values, not an error.",
      "Completed tasks should not add their minutes to remaining time.",
      "The output spacing and labels must match exactly.",
    ],
  }),
  quiz: [
    mcq(
      "d11-q1",
      "TypeScript basics",
      "frontend",
      "What does TypeScript add to JavaScript?",
      ["A database engine", "Static type checking", "Automatic deployment", "A browser"],
      1,
      "TypeScript adds static types so many mistakes can be found before runtime.",
    ),
    tf(
      "d11-q2",
      "TypeScript runtime",
      "frontend",
      "TypeScript type annotations are removed when the code is compiled to JavaScript.",
      true,
      "Browsers run JavaScript, so TypeScript types are used during development/build and are not present at runtime.",
    ),
    mcq(
      "d11-q3",
      "TypeScript interfaces",
      "frontend",
      "Which line best describes an interface?",
      [
        "It stores rows in a database table",
        "It describes the shape of an object",
        "It starts a Next.js server",
        "It makes a function run faster",
      ],
      1,
      "An interface defines the names and types of properties an object should have.",
    ),
    predictq(
      "d11-q4",
      "Type narrowing",
      "frontend",
      "What is the output?",
      "function show(value: number | null): string {\n  if (value === null) {\n    return \"none\";\n  }\n  return String(value);\n}\nconsole.log(show(5));",
      "typescript",
      ["5"],
      "The value is 5, not null, so the function skips the null branch and returns String(5), which is \"5\".",
    ),
    fillq(
      "d11-q5",
      "Next.js App Router",
      "frontend",
      "In the Next.js App Router, a file named _____ defines the UI for a route.",
      ["page.tsx", "page.ts", "page.jsx", "page.js"],
      "A page file maps a folder route to the UI that should render for that path.",
    ),
    mcq(
      "d11-q6",
      "Server and client components",
      "frontend",
      "Which feature requires a Client Component in the App Router?",
      ["Rendering static text", "Reading a hard-coded title", "Using useState and onClick", "Returning JSX"],
      2,
      "State and event handlers run in the browser, so the component must be marked with \"use client\".",
    ),
    tf(
      "d11-q7",
      "Next.js layouts",
      "frontend",
      "A layout can wrap multiple pages with shared UI such as navigation.",
      true,
      "Layouts are used for shared structure that should appear around child routes and pages.",
    ),
    mcq(
      "d11-q8",
      "Type safety",
      "frontend",
      "Why is `any` usually a poor choice?",
      [
        "It makes TypeScript syntax invalid",
        "It removes type checking for that value",
        "It only works in SQL files",
        "It converts numbers to strings automatically",
      ],
      1,
      "Using any tells TypeScript to stop checking that value, which hides the kind of mistakes TypeScript is meant to catch.",
      2,
    ),
  ],
  summary: [
    "TypeScript adds static types to JavaScript and catches many errors before runtime.",
    "Interfaces and typed functions describe the shape of data and the contract of code.",
    "Union types are useful for optional or mixed values, but they often require narrowing.",
    "Next.js App Router uses folders, page files, and layouts to structure a React app.",
    "Server Components are the default; use Client Components only for state, effects, events, or browser APIs.",
  ],
  cheatsheet: [
    { term: "Type annotation", def: "A label such as `: number` that tells TypeScript what kind of value is expected." },
    { term: "Interface", def: "A named description of an object's properties and their types." },
    { term: "Union type", def: "A type that allows more than one possibility, such as `string | null`." },
    { term: "Narrowing", def: "Checking a value so TypeScript knows its specific type in a code branch." },
    { term: "App Router", def: "Next.js routing system based on the `app/` folder." },
    { term: "\"use client\"", def: "Directive that marks a component as a browser-side Client Component." },
  ],
  glossary: [
    { term: "Static typing", def: "Type checking that happens before code runs." },
    { term: "Interface", def: "A TypeScript construct that describes an object shape." },
    { term: "Union type", def: "A type composed of two or more possible types." },
    { term: "Server Component", def: "A React component that can render on the server in Next.js." },
    { term: "Client Component", def: "A React component that runs in the browser and supports interactivity." },
    { term: "Layout", def: "A Next.js file that wraps routes with shared UI." },
  ],
  resources: [
    {
      title: "TypeScript Handbook - The Basics",
      url: "https://www.typescriptlang.org/docs/handbook/2/basic-types.html",
      note: "Read the sections on type annotations and everyday types. Focus on how TypeScript catches errors early.",
    },
    {
      title: "Next.js Docs - Project Structure and Routing",
      url: "https://nextjs.org/docs/app/getting-started/project-structure",
      note: "Use this to see how folders, page.tsx, and layout.tsx map to routes in the App Router.",
    },
    {
      title: "Next.js Docs - Server and Client Components",
      url: "https://nextjs.org/docs/app/getting-started/server-and-client-components",
      note: "Read the decision guide for when to add \"use client\" and when to keep a component on the server.",
    },
  ],
  optionalChallenge:
    "Create a typed Task interface with an optional dueDate field (string | null) and write a function that returns only tasks due today. Explain where you needed narrowing.",
};
