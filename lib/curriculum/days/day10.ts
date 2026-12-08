import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day10: Lesson = {
  day: 10,
  week: 2,
  title: "React fundamentals and Week 2 assessment",
  subtitle: "Build UI from components, props, and state, then complete the Week 2 frontend assessment.",
  domains: ["frontend"],
  minutes: 120,
  objectives: [
    "Explain how React components, props, and state work together.",
    "Render lists with stable keys and handle user input with controlled components.",
    "Describe when useEffect is useful for side effects.",
    "Complete the Week 2 assessment and plan the Interactive Student Dashboard milestone.",
  ],
  prerequisites: ["Day 8: JavaScript fundamentals", "Day 9: DOM, events, state, and rendering logic"],
  why: "React is a popular way to build interfaces from small reusable pieces. Instead of manually updating the DOM in many places, you describe what the UI should look like for a given state. This makes larger interfaces easier to reason about. The same component thinking also prepares you for Next.js and product-grade frontend work.",
  analogy:
    "React components are like reusable LEGO blocks. Each block has a shape (structure), can receive instructions (props), and can remember its own current setting (state). When the setting changes, you rebuild the visible model from the blocks instead of gluing random pieces on by hand.",
  simpler:
    "A React component is a function that returns UI. Props are inputs from a parent. State is data that can change. When state changes, React updates the screen to match the new state.",
  telugu:
    "React లో UI ని చిన్న components గా తయారు చేస్తాము. Props ద్వారా parent component నుంచి data పంపుతాము. State మారినప్పుడు UI కూడా మారుతుంది. Lists render చేసేటప్పుడు ప్రతి item కి stable key అవసరం. ఈ రోజు మీరు Week 2 assessment కూడా పూర్తి చేస్తారు.",
  realProduct:
    "The Interactive Student Dashboard can be built as React components: a header, a task form, a task list, and a progress card. The task array lives in state. The progress percentage is derived from that state, so the UI stays consistent whenever tasks are added, completed, or removed.",
  sections: [
    {
      id: "d10-s1",
      title: "Components, props, and JSX",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **component** in React is a reusable piece of UI, usually written as a function. A component returns markup using **JSX**, a syntax that looks like HTML inside JavaScript. JSX lets you describe UI structure close to where the logic lives.\n\n**Props** (properties) are inputs passed from a parent component to a child component. Props are read-only inside the child. They help you reuse the same component with different data. For example, one `TaskItem` component can render many different tasks by receiving different props.\n\nA component name should start with a capital letter. In JSX, JavaScript expressions go inside curly braces, such as `{task.title}`.",
        },
        {
          type: "diagram",
          id: "react-tree",
          caption: "A parent component passes props down to child components in a component tree.",
        },
        {
          type: "code",
          language: "javascript",
          title: "A simple component with props",
          code: `function Greeting({ name }) {
  return <h1>Hello, {name}</h1>;
}

export default function App() {
  return (
    <main>
      <Greeting name="Asha" />
      <Greeting name="Ravi" />
    </main>
  );
}`,
          explanation:
            "Greeting is a reusable component. App passes different name props, so the same component renders different output.",
        },
        {
          type: "check",
          question: mcq(
            "d10-c1",
            "React props",
            "frontend",
            "What are props in React?",
            [
              "Inputs passed from a parent component to a child component",
              "A way to style CSS files",
              "Browser developer tools",
              "Database table columns",
            ],
            0,
            "Props are read-only inputs that let parent components configure child components.",
          ),
        },
      ],
    },
    {
      id: "d10-s2",
      title: "State, events, and controlled inputs",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**State** is data that belongs to a component and can change over time. In function components, you create state with `useState()`. It returns the current value and a function to update it.\n\nWhen state changes, React re-renders the component. You do not manually edit the DOM. Instead, you update state and let React calculate the UI. Never change state directly in ways that skip the setter, such as pushing into the old array without creating a new one.\n\nA **controlled input** is a form input whose value comes from React state. The input displays `value={text}` and updates state in `onChange`. This makes the current input value easy to validate and reset.",
        },
        {
          type: "code",
          language: "javascript",
          title: "useState with a controlled input",
          code: `import { useState } from "react";

export default function TaskForm() {
  const [title, setTitle] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (title.trim() === "") return;
    console.log("Add task:", title);
    setTitle("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="task">Task</label>
      <input
        id="task"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <button type="submit">Add</button>
    </form>
  );
}`,
          explanation:
            "The title state is the source of truth for the input. onChange updates state, and submitting can clear it with setTitle(\"\").",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Do not mutate state directly",
          content:
            "If state is an array or object, create a new value when updating it. For example, use `[...tasks, newTask]` instead of `tasks.push(newTask)`. React relies on state updates to know when to re-render.",
        },
        {
          type: "check",
          question: predictq(
            "d10-c2",
            "React state",
            "frontend",
            "What value will count show after one click?",
            `import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}`,
            "javascript",
            ["1"],
            "The initial state is 0. Clicking the button calls setCount(count + 1), so React renders 1.",
          ),
        },
      ],
    },
    {
      id: "d10-s3",
      title: "Lists, keys, and effects",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "React can render a list by mapping over an array. Each rendered list item needs a **key** prop. A key helps React identify which item changed, was added, or was removed. Use a stable unique id when possible. Do not use the array index as a key when items can be reordered or deleted.\n\n**useEffect** runs side effects after render. A side effect is work that reaches outside the component's return value, such as saving to local storage, starting a timer, or fetching data. The dependency array controls when the effect runs. An empty array `[]` means run once after the first render.\n\nKeep effects small. If a value can be calculated from props or state during render, calculate it directly instead of storing it in extra state.",
        },
        {
          type: "code",
          language: "javascript",
          title: "Rendering a list with keys",
          code: `function TaskList({ tasks }) {
  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          {task.title} {task.done ? "(done)" : "(pending)"}
        </li>
      ))}
    </ul>
  );
}`,
          explanation:
            "map() transforms each task object into a list item. The key uses task.id so React can track each item reliably.",
        },
        {
          type: "compare",
          leftTitle: "Calculate during render",
          left: ["Derived values like totals", "No extra state needed", "Example: completed count from tasks array"],
          rightTitle: "Use useEffect",
          right: ["Side effects outside rendering", "Runs after render", "Example: save tasks to localStorage"],
        },
        {
          type: "check",
          question: tf(
            "d10-c3",
            "React keys",
            "frontend",
            "A stable unique key helps React track list items correctly when the list changes.",
            true,
            "Keys give React a stable identity for each item, which is important when items are added, removed, or reordered.",
          ),
        },
      ],
    },
    {
      id: "d10-s4",
      title: "Week 2 assessment brief",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "This final section is your Week 2 checkpoint. The assessment covers how the web works, HTML structure, CSS layout and responsiveness, JavaScript fundamentals, DOM interactivity, and React basics. The goal is not speed. The goal is to confirm that you can explain the core ideas and apply them in small tasks.\n\nBefore starting the assessment, review your notes on HTTP flow, semantic HTML, the box model, Flexbox/Grid, array and object operations, event handling, and React state. If a question feels unfamiliar, use it as a signal for revision. After the assessment, continue with the **Interactive Student Dashboard** project milestone.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Assessment instructions",
          content:
            "Open Tests and Exams and select the Week 2 assessment. Work carefully through the questions. Read code snippets line by line, and pay attention to what each question is actually asking. When you finish, review the topics you missed and return to the relevant lesson section before moving on.",
        },
        {
          type: "steps",
          items: [
            "Review the Day 6-10 summaries and cheatsheets.",
            "Complete the Week 2 assessment in the Tests and Exams area.",
            "Note any weak topics and revisit the matching lesson sections.",
            "Open the Interactive Student Dashboard project brief and confirm your next milestone.",
            "Make one small improvement to your dashboard code or plan based on what you learned this week.",
          ],
        },
        {
          type: "callout",
          tone: "success",
          title: "What success looks like",
          content:
            "You can explain the browser-server flow, build a semantic HTML page, style a responsive layout, write small JavaScript functions, and describe how React state drives UI. You do not need to memorize every syntax detail; you need a clear mental model and the ability to debug step by step.",
        },
        {
          type: "check",
          question: fillq(
            "d10-c4",
            "React basics",
            "frontend",
            "In React, the hook used to add component state is ______.",
            ["useState", "usestate"],
            "useState() is the hook that creates state in a function component.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Derive dashboard progress from state",
      language: "javascript",
      code: `function getProgress(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.done).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, percent };
}

console.log(getProgress([
  { title: "Read lesson", done: true },
  { title: "Practice", done: false },
  { title: "Quiz", done: false },
]));`,
      output: "{ total: 3, completed: 1, percent: 33 }",
      walkthrough: [
        "The function takes the current task state as input.",
        "It derives completed count and percentage instead of storing them separately.",
        "The empty-list case is handled to avoid a bad calculation.",
        "The same logic can drive a React progress card.",
      ],
    },
    {
      title: "A small React component tree",
      language: "javascript",
      code: `function ProgressCard({ total, completed }) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return <p>{completed} of {total} complete ({percent}%)</p>;
}

export default function App() {
  const tasks = [
    { id: 1, title: "Read lesson", done: true },
    { id: 2, title: "Build form", done: false },
  ];
  const completed = tasks.filter((task) => task.done).length;

  return (
    <main>
      <h1>Student Dashboard</h1>
      <ProgressCard total={tasks.length} completed={completed} />
    </main>
  );
}`,
      output: "Student Dashboard and '1 of 2 complete (50%)' rendered on the page.",
      walkthrough: [
        "App owns the tasks data and calculates completed count.",
        "App passes total and completed to ProgressCard as props.",
        "ProgressCard renders derived UI from the props it receives.",
        "This split keeps components small and reusable.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Mutating state directly, such as using tasks.push() on a state array.",
      why: "React may not detect the update correctly, and state becomes harder to predict.",
      fix: "Create a new array or object and pass it to the state setter.",
    },
    {
      mistake: "Using array index as a key in a list that can change.",
      why: "When items move or are removed, React can attach the wrong state or content to the wrong item.",
      fix: "Use a stable unique id for each item.",
    },
    {
      mistake: "Storing derived values in state when they can be calculated from existing state.",
      why: "Duplicate state can go out of sync and create bugs.",
      fix: "Calculate derived values during render from the source state.",
    },
  ],
  guidedPractice: {
    title: "Plan the Interactive Student Dashboard in React",
    steps: [
      "Create a component list: App, TaskForm, TaskList, TaskItem, and ProgressCard.",
      "Decide which component will own the tasks state.",
      "Define the task object shape, such as id, title, and done.",
      "Write the logic for adding a task, toggling done, and deleting a task without mutating state.",
      "Calculate completed count and percentage from the tasks array.",
      "Render the task list with a stable key for each item.",
      "Test the empty state and confirm the UI still makes sense when there are no tasks.",
    ],
  },
  exercise: exercise({
    id: "d10-dashboard-summary",
    kind: "code",
    title: "React-style dashboard summary",
    language: "javascript",
    difficulty: 2,
    brief:
      "Write solve(tasks) that returns a dashboard summary object a React component could render: total, completed, percent, and nextTask.",
    requirements: [
      "Define a function named solve that takes one parameter: tasks.",
      "Return an object with keys total, completed, percent, and nextTask.",
      "percent must be the completed percentage rounded to the nearest whole number.",
      "nextTask must be the first incomplete task title, or \"All done\" when there are no incomplete tasks, or \"No tasks yet\" when the list is empty.",
    ],
    starter: `function solve(tasks) {
  // Return { total, completed, percent, nextTask }
}
`,
    solution: `function solve(tasks) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const total = safeTasks.length;
  const completed = safeTasks.filter((task) => task.done).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  let nextTask = "No tasks yet";
  if (total > 0) {
    const next = safeTasks.find((task) => !task.done);
    nextTask = next ? next.title : "All done";
  }

  return {
    total: total,
    completed: completed,
    percent: percent,
    nextTask: nextTask,
  };
}
`,
    tests: [
      functionTest(
        "Mixed progress",
        [[
          { title: "Read lesson", done: true },
          { title: "Practice code", done: false },
          { title: "Take quiz", done: false },
        ]],
        { total: 3, completed: 1, percent: 33, nextTask: "Practice code" },
      ),
      functionTest(
        "All complete",
        [[
          { title: "Read lesson", done: true },
          { title: "Practice code", done: true },
        ]],
        { total: 2, completed: 2, percent: 100, nextTask: "All done" },
      ),
      functionTest(
        "Empty list edge case",
        [[]],
        { total: 0, completed: 0, percent: 0, nextTask: "No tasks yet" },
      ),
      functionTest(
        "Next task is first incomplete",
        [[
          { title: "Setup project", done: true },
          { title: "Build form", done: false },
          { title: "Add filter", done: false },
        ]],
        { total: 3, completed: 1, percent: 33, nextTask: "Build form" },
        true,
      ),
    ],
    hints: [
      "Use filter() to count completed tasks and find() to locate the first incomplete task.",
      "Handle the empty array before calculating the next task.",
      "Use Math.round((completed / total) * 100) for the percentage.",
    ],
    edgeCases: [
      "An empty task list should return nextTask as \"No tasks yet\".",
      "When all tasks are done, nextTask should be \"All done\".",
      "Percent should be a whole number, not a long decimal.",
    ],
  }),
  quiz: [
    mcq(
      "d10-q1",
      "React components",
      "frontend",
      "What is a common way to define a React component?",
      [
        "A function that returns UI",
        "A CSS file that returns HTML",
        "A database query that returns rows",
        "A terminal command that returns a folder",
      ],
      0,
      "Function components are JavaScript functions that return JSX describing the UI.",
    ),
    tf(
      "d10-q2",
      "React props",
      "frontend",
      "Props are read-only inputs passed to a component.",
      true,
      "A child component should not modify its props. Props are owned by the parent.",
    ),
    predictq(
      "d10-q3",
      "React state",
      "frontend",
      "What does this component display initially?",
      `import { useState } from "react";

export default function App() {
  const [status, setStatus] = useState("Ready");
  return <p>{status}</p>;
}`,
      "javascript",
      ["Ready"],
      "useState(\"Ready\") sets the initial state value, so the component renders Ready.",
    ),
    fillq(
      "d10-q4",
      "React hooks",
      "frontend",
      "The hook used to run side effects after render is ______.",
      ["useEffect", "useeffect"],
      "useEffect() is used for side effects such as syncing with local storage or fetching data.",
    ),
    mcq(
      "d10-q5",
      "React lists",
      "frontend",
      "Why should list items have a stable key?",
      [
        "So React can track which item changed, was added, or was removed",
        "So the browser can install JavaScript faster",
        "So CSS classes become optional",
        "So the array becomes immutable automatically",
      ],
      0,
      "Keys give each list item a stable identity across renders.",
    ),
    tf(
      "d10-q6",
      "React state updates",
      "frontend",
      "You should mutate a state array directly with push() when adding an item.",
      false,
      "State updates should create a new array, such as using spread syntax, so React can detect the change.",
    ),
    mcq(
      "d10-q7",
      "Derived UI",
      "frontend",
      "Where should a progress percentage come from in a simple React dashboard?",
      [
        "Derived from the current tasks state",
        "Hard-coded in a separate HTML file",
        "Stored only in a CSS variable",
        "Copied manually after each click",
      ],
      0,
      "Derived values should be calculated from the source state to avoid mismatches.",
    ),
    predictq(
      "d10-q8",
      "React rendering logic",
      "frontend",
      "What is the value of nextTask?",
      `const tasks = [
  { title: "Setup", done: true },
  { title: "Build UI", done: false },
];
const nextTask = tasks.find((task) => !task.done)?.title || "All done";
console.log(nextTask);`,
      "javascript",
      ["Build UI"],
      "find() returns the first incomplete task, which is Build UI.",
    ),
  ],
  summary: [
    "React components are reusable functions that return UI.",
    "Props pass data into components, while state stores changeable data inside a component.",
    "Controlled inputs and event handlers connect user actions to state updates.",
    "Lists need stable keys, and derived values should be calculated from state.",
    "useEffect is for side effects; the Week 2 assessment checks your understanding of the full frontend foundation.",
  ],
  cheatsheet: [
    { term: "Component", def: "A reusable UI function that returns JSX." },
    { term: "Props", def: "Read-only inputs passed from parent to child." },
    { term: "useState", def: "Hook that creates component state and a setter function." },
    { term: "Controlled input", def: "An input whose value is driven by React state." },
    { term: "Key", def: "A stable identifier for a list item in React." },
    { term: "useEffect", def: "Hook for running side effects after render." },
  ],
  glossary: [
    { term: "JSX", def: "A JavaScript syntax extension used to describe React UI." },
    { term: "State", def: "Component data that can change over time." },
    { term: "Render", def: "The process of producing UI from component props and state." },
    { term: "Side effect", def: "Work outside rendering, such as fetching data or writing to storage." },
    { term: "Dependency array", def: "The list that tells useEffect when to run again." },
    { term: "Derived value", def: "A value computed from existing state or props." },
  ],
  resources: [
    {
      title: "React: Quick Start",
      url: "https://react.dev/learn",
      note: "Read the Quick Start sections on components, JSX, props, and state.",
    },
    {
      title: "React: Managing State",
      url: "https://react.dev/learn/managing-state",
      note: "Use this to understand when to keep state, lift it up, and derive values.",
    },
    {
      title: "React: Synchronizing with Effects",
      url: "https://react.dev/learn/synchronizing-with-effects",
      note: "Read the introduction to learn what effects are and when not to use them.",
    },
  ],
  assessmentWeek: 2,
  weeklyProject: {
    title: "Interactive Student Dashboard",
    brief:
      "Build a responsive dashboard that shows study tasks and progress. Use semantic HTML, clear CSS layout, and React state to add, complete, and delete tasks. The full brief is in the Projects workspace.",
    checklist: [
      "Uses a clear component structure for the dashboard UI",
      "Stores tasks in React state and renders them from data",
      "Supports adding, completing, and deleting tasks",
      "Shows derived progress based on current tasks",
      "Handles the empty-task state clearly",
      "Layout is readable on mobile and desktop widths",
      "Code is organized and committed with descriptive messages",
    ],
  },
  optionalChallenge:
    "Add a filter (All, Active, Done) to your dashboard design and derive the visible list from state instead of storing a second tasks array.",
};
