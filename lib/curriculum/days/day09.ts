import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day09: Lesson = {
  day: 9,
  week: 2,
  title: "JavaScript interactivity",
  subtitle: "Use the DOM, events, and state to make web pages respond to user actions.",
  domains: ["frontend", "programming"],
  minutes: 120,
  objectives: [
    "Select and update DOM elements with JavaScript.",
    "Handle user events such as clicks and form submissions.",
    "Manage simple UI state and render updated content from data.",
    "Use basic DevTools debugging steps to find and fix interaction bugs.",
  ],
  prerequisites: ["Day 7: CSS selectors and page structure", "Day 8: JavaScript values, functions, arrays, and objects"],
  why: "A static page can display information, but a product becomes useful when it responds to input. Interactivity is how a dashboard adds tasks, filters a list, shows errors, and updates progress. Learning DOM and state now also prepares you for React, which manages the same ideas with a clearer structure.",
  analogy:
    "Think of a web page as a whiteboard in a classroom. The DOM is the current content on the board. An event is a student raising a hand or submitting an answer. State is the teacher's notebook of what is true right now. When the notebook changes, the teacher updates the board so everyone sees the latest information.",
  simpler:
    "JavaScript can find elements on the page, listen for user actions, change data, and then update what the page shows. Keep the data in one place, then redraw the visible result from that data.",
  telugu:
    "DOM అంటే browser లో ఉన్న page structure. Button click లేదా form submit వంటి actions ను events అంటాము. State అంటే ప్రస్తుతం app లో ఉన్న నిజమైన data. Data మారినప్పుడు screen పై కనిపించే content కూడా update చేయాలి.",
  realProduct:
    "In a task dashboard, typing a task and pressing Add creates a new item in state. Clicking a checkbox updates that task's done value. The page then re-renders the list and recalculates progress. Without this event-state-render loop, the interface would feel frozen.",
  sections: [
    {
      id: "d9-s1",
      title: "The DOM and selecting elements",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "The **DOM** (Document Object Model) is the browser's object representation of an HTML page. When the browser loads HTML, it creates a tree of nodes that JavaScript can read and change. A **node** is one item in that tree, such as an element, text, or the document itself.\n\nYou can select elements with methods like `document.querySelector()`. It uses a CSS selector and returns the first matching element. `document.querySelectorAll()` returns all matches. Once you have an element, you can read or change its text with `textContent`, read input values with `.value`, or add/remove classes with `classList`.\n\nSelecting elements depends on the HTML being loaded. If your script runs before the element exists, the selector returns `null`. Place scripts carefully or run code after the DOM is ready.",
        },
        {
          type: "code",
          language: "javascript",
          title: "Selecting and updating an element",
          code: `const title = document.querySelector("#title");
const button = document.querySelector("#change-btn");

button.addEventListener("click", () => {
  title.textContent = "Plan updated";
});`,
          explanation:
            "The code finds two elements by CSS selector. When the button is clicked, it updates the heading text through the DOM.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Null means not found",
          content:
            "If `document.querySelector()` cannot find a match, it returns `null`. Calling a method on `null` causes an error. Check the selector and confirm the element exists in the HTML.",
        },
        {
          type: "check",
          question: mcq(
            "d9-c1",
            "DOM selection",
            "frontend",
            "Which method selects the first element that matches a CSS selector?",
            ["document.querySelector()", "document.createElement()", "console.log()", "Array.map()"],
            0,
            "querySelector() returns the first matching element. querySelectorAll() returns all matches.",
          ),
        },
      ],
    },
    {
      id: "d9-s2",
      title: "Events and form handling",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **event** is something that happens in the browser, such as a click, key press, input change, or form submission. You can respond with `addEventListener()`. The first argument is the event name, and the second is a function to run when the event happens.\n\nForms have a default behavior: submitting a form reloads the page. In a single-page interaction, you usually call `event.preventDefault()` to stop that reload and handle the data with JavaScript instead. Then you can read values, validate them, update state, and clear the form.\n\n**Validation** means checking that input is acceptable before using it. For example, reject an empty task title. Validation should give a clear message so the user knows what to fix.",
        },
        {
          type: "code",
          language: "javascript",
          title: "Handling a form submit",
          code: `const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const error = document.querySelector("#error");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();

  if (title === "") {
    error.textContent = "Please enter a task.";
    return;
  }

  error.textContent = "";
  console.log("New task:", title);
  input.value = "";
});`,
          explanation:
            "The handler stops the page reload, trims the input, validates it, and then uses the value. Clearing the input prepares the form for the next entry.",
        },
        {
          type: "check",
          question: tf(
            "d9-c2",
            "Form events",
            "frontend",
            "Calling event.preventDefault() in a submit handler can stop the browser from reloading the page.",
            true,
            "Preventing the default submit behavior lets JavaScript handle the form data without a full page reload.",
          ),
        },
      ],
    },
    {
      id: "d9-s3",
      title: "State, rendering, and event delegation",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "**State** is the data that represents the current situation of your interface. For a task list, state might be an array of task objects. The UI should be based on this state. When state changes, you **render** the UI again from the new data.\n\nA simple rendering pattern is: keep data in an array, create HTML strings or elements from it, and insert them into a container. After rendering, counts and empty messages should also come from state, not from manually edited numbers.\n\n**Event delegation** means placing one event listener on a parent element instead of separate listeners on every child. This is useful for lists where items are added and removed. The event bubbles up from the clicked child to the parent, and you can inspect `event.target` to see what was clicked.",
        },
        {
          type: "diagram",
          id: "functions",
          caption: "An event triggers a function, the function updates state, and rendering shows the result.",
        },
        {
          type: "code",
          language: "javascript",
          title: "A small state and render pattern",
          code: `const tasks = [{ id: 1, title: "Read notes", done: false }];
const list = document.querySelector("#task-list");

function render() {
  list.innerHTML = tasks
    .map((task) => "<li>" + task.title + (task.done ? " (done)" : "") + "</li>")
    .join("");
}

render();`,
          explanation:
            "The tasks array is the state. The render function turns that state into visible list items. When tasks change, calling render updates the UI.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Derived values",
          content:
            "A value like completed count is derived from state. Calculate it from the tasks array each time instead of storing a separate number that can go out of sync.",
        },
        {
          type: "check",
          question: fillq(
            "d9-c3",
            "UI state",
            "frontend",
            "The current data that an interface uses to decide what to show is called ______.",
            ["state"],
            "State is the current data. When state changes, the UI should be updated to match it.",
          ),
        },
      ],
    },
    {
      id: "d9-s4",
      title: "Debugging in DevTools",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Browser **DevTools** are built-in tools for inspecting and debugging web pages. The **Console** shows errors and messages from `console.log()`. The **Elements** panel shows the current DOM. The **Network** panel shows requests made by the page.\n\nWhen an interaction fails, debug in order. First read the console error. Then confirm the selector found the element. Then log the state before and after the event. If the page reloads unexpectedly, check whether a form submit handler is missing `preventDefault()`.\n\nA useful debugging habit is to reproduce the bug with the smallest steps. Change one thing, refresh, and test again. Random changes make bugs harder to understand.",
        },
        {
          type: "table",
          headers: ["Symptom", "Likely cause", "First check"],
          rows: [
            ["Button click does nothing", "Selector is wrong or listener not attached", "Log the element and confirm event name"],
            ["Page reloads on submit", "Default form submit happened", "Check event.preventDefault()"],
            ["List does not update", "State changed but render not called", "Log state and call render()"],
            ["Cannot read property of null", "Element not found", "Check selector and script timing"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d9-c4",
            "DevTools debugging",
            "frontend",
            "If clicking Add refreshes the whole page, what should you check first in a form submit handler?",
            [
              "Whether event.preventDefault() is called",
              "Whether CSS uses Grid",
              "Whether the file is named index.html",
              "Whether the array has a length property",
            ],
            0,
            "A form submit reloads the page by default. preventDefault() stops that default behavior so JavaScript can handle the action.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Render a task summary from state",
      language: "javascript",
      code: `const tasks = [
  { title: "Read HTML", done: true },
  { title: "Practice CSS", done: false },
  { title: "Write JavaScript", done: false },
];

function getSummary(tasks) {
  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;
  const active = total - done;
  return { total: total, done: done, active: active };
}

console.log(getSummary(tasks));`,
      output: "{ total: 3, done: 1, active: 2 }",
      walkthrough: [
        "The tasks array is the source of truth.",
        "total comes from the array length.",
        "done is calculated by filtering tasks where done is true.",
        "active is derived from total minus done, so it stays consistent.",
      ],
    },
    {
      title: "Filter visible tasks by status",
      language: "javascript",
      code: `function getVisibleTitles(tasks, filter) {
  if (filter === "done") {
    return tasks.filter((task) => task.done).map((task) => task.title);
  }
  if (filter === "active") {
    return tasks.filter((task) => !task.done).map((task) => task.title);
  }
  return tasks.map((task) => task.title);
}

const tasks = [
  { title: "Read HTML", done: true },
  { title: "Practice JS", done: false },
];
console.log(getVisibleTitles(tasks, "active"));`,
      output: "[ 'Practice JS' ]",
      walkthrough: [
        "The function receives data and a filter value.",
        "It selects the matching tasks based on the filter.",
        "It maps the result to titles so the UI can render them.",
        "The same pure logic can be tested without a browser.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Updating the DOM manually in many places without a clear state.",
      why: "The visible UI and the real data can drift apart, causing wrong counts and confusing bugs.",
      fix: "Keep one source of truth for data and render the UI from it.",
    },
    {
      mistake: "Attaching listeners before the elements exist.",
      why: "The selector returns null and the listener setup fails.",
      fix: "Run the script after the HTML loads or place the script at the end of the body.",
    },
    {
      mistake: "Using one listener per list item in a dynamic list and forgetting new items.",
      why: "Newly added items do not have the expected behavior.",
      fix: "Use event delegation on a stable parent element and check the event target.",
    },
  ],
  guidedPractice: {
    title: "Plan a task list interaction",
    steps: [
      "Create an HTML page with a task form, an input, an error area, and an empty list container.",
      "In JavaScript, select the form, input, error, and list elements.",
      "Create a tasks array in memory to hold task objects with title and done properties.",
      "Write a render function that draws the list and a summary count from the tasks array.",
      "Handle form submit: prevent default, validate empty input, add a task, and re-render.",
      "Handle clicks on the list using event delegation to mark tasks done or remove them.",
      "Use console.log and the browser console to inspect state when something does not update.",
    ],
  },
  exercise: exercise({
    id: "d9-task-summary",
    kind: "code",
    title: "Function: task filter summary",
    language: "javascript",
    difficulty: 2,
    brief:
      "Write solve(tasks, filter) that returns a summary object for a task list. It should work as pure logic that a DOM render function could use.",
    requirements: [
      "Define a function named solve that takes tasks and filter.",
      "Return an object with keys total, done, active, and visibleTitles.",
      "visibleTitles must include task titles that match the filter: all, active, or done.",
      "Compute counts from the full tasks array, not just the filtered list.",
    ],
    starter: `function solve(tasks, filter) {
  // tasks is an array like [{ title: "Read HTML", done: true }]
  // filter is "all", "active", or "done"
  // Return { total, done, active, visibleTitles }
}
`,
    solution: `function solve(tasks, filter) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const total = safeTasks.length;
  const done = safeTasks.filter((task) => task.done).length;
  const active = total - done;

  let visible = safeTasks;
  if (filter === "active") {
    visible = safeTasks.filter((task) => !task.done);
  } else if (filter === "done") {
    visible = safeTasks.filter((task) => task.done);
  }

  return {
    total: total,
    done: done,
    active: active,
    visibleTitles: visible.map((task) => task.title),
  };
}
`,
    tests: [
      functionTest(
        "All tasks",
        [[
          { title: "Read HTML", done: true },
          { title: "Practice JS", done: false },
          { title: "Build UI", done: false },
        ], "all"],
        { total: 3, done: 1, active: 2, visibleTitles: ["Read HTML", "Practice JS", "Build UI"] },
      ),
      functionTest(
        "Active only",
        [[
          { title: "Read HTML", done: true },
          { title: "Practice JS", done: false },
          { title: "Build UI", done: false },
        ], "active"],
        { total: 3, done: 1, active: 2, visibleTitles: ["Practice JS", "Build UI"] },
      ),
      functionTest(
        "Done only",
        [[
          { title: "Read HTML", done: true },
          { title: "Practice JS", done: false },
          { title: "Build UI", done: false },
        ], "done"],
        { total: 3, done: 1, active: 2, visibleTitles: ["Read HTML"] },
      ),
      functionTest(
        "Empty list edge case",
        [[], "all"],
        { total: 0, done: 0, active: 0, visibleTitles: [] },
        true,
      ),
    ],
    hints: [
      "Calculate total, done, and active from the original tasks array before filtering visible items.",
      "Use filter() to select tasks and map() to extract titles.",
      "Treat 'all' as the default case when the filter is not active or done.",
    ],
    edgeCases: [
      "The counts should still reflect all tasks even when the visible list is filtered.",
      "An empty task list should return zeros and an empty visibleTitles array.",
      "The order of visibleTitles should match the original order of matching tasks.",
    ],
  }),
  quiz: [
    mcq(
      "d9-q1",
      "DOM basics",
      "frontend",
      "What is the DOM?",
      [
        "The browser's object representation of the page",
        "A CSS layout system",
        "A JavaScript package manager",
        "A database table",
      ],
      0,
      "The DOM is the in-memory tree structure the browser creates from HTML so scripts can read and change the page.",
    ),
    tf(
      "d9-q2",
      "DOM selection",
      "frontend",
      "document.querySelector() returns null when no matching element is found.",
      true,
      "A missing match returns null, which is a common cause of runtime errors when code assumes an element exists.",
    ),
    mcq(
      "d9-q3",
      "Events",
      "frontend",
      "Which method attaches a function to run when an event happens?",
      ["addEventListener()", "querySelectorAll()", "preventDefault()", "JSON.stringify()"],
      0,
      "addEventListener() registers a handler for an event such as click or submit.",
    ),
    fillq(
      "d9-q4",
      "Form handling",
      "frontend",
      "To stop a form from reloading the page during submit handling, call event.______().",
      ["preventDefault", "preventdefault"],
      "event.preventDefault() cancels the browser's default form submission behavior.",
    ),
    predictq(
      "d9-q5",
      "State and rendering",
      "frontend",
      "What does this code print?",
      `const tasks = [
  { title: "A", done: true },
  { title: "B", done: false },
];
const active = tasks.filter((task) => !task.done).length;
console.log(active);`,
      "javascript",
      ["1"],
      "Only one task has done set to false, so the active count is 1.",
    ),
    mcq(
      "d9-q6",
      "Event delegation",
      "frontend",
      "Why is event delegation useful for dynamic lists?",
      [
        "One parent listener can handle events for current and future child items",
        "It automatically styles the list with CSS",
        "It replaces the need for HTML",
        "It prevents all runtime errors",
      ],
      0,
      "Because events bubble, a parent listener can respond to clicks from children added later.",
    ),
    tf(
      "d9-q7",
      "UI state",
      "frontend",
      "Derived values like completed count should usually be calculated from the current state.",
      true,
      "Deriving values from state avoids mismatches between the data and the UI.",
    ),
    mcq(
      "d9-q8",
      "DevTools debugging",
      "frontend",
      "Which DevTools panel is the best first place to check for a JavaScript error message?",
      ["Console", "Network", "Application", "Sources map settings"],
      0,
      "The Console shows runtime errors and logged values, making it the first stop for most interaction bugs.",
    ),
  ],
  summary: [
    "The DOM is the browser's live object model of the page that JavaScript can read and update.",
    "Events connect user actions to JavaScript functions.",
    "State should be the source of truth, and the UI should be rendered from it.",
    "Event delegation helps manage interactions in dynamic lists.",
    "DevTools helps you inspect errors, DOM changes, and state during debugging.",
  ],
  cheatsheet: [
    { term: "document.querySelector()", def: "Selects the first element matching a CSS selector." },
    { term: "addEventListener()", def: "Registers a function to run when an event occurs." },
    { term: "event.preventDefault()", def: "Stops the browser's default action for an event." },
    { term: "textContent", def: "Reads or sets the text inside an element." },
    { term: "State", def: "The current data that determines what the UI should show." },
    { term: "Render", def: "Update the visible UI based on current state." },
  ],
  glossary: [
    { term: "DOM", def: "Document Object Model, the browser's tree representation of an HTML document." },
    { term: "Event", def: "A browser action or occurrence, such as click or submit." },
    { term: "Event handler", def: "A function that runs in response to an event." },
    { term: "Event delegation", def: "Handling child element events from a parent listener." },
    { term: "Validation", def: "Checking that input meets expected rules before using it." },
    { term: "Console", def: "A DevTools panel that shows logs, warnings, and errors." },
  ],
  resources: [
    {
      title: "MDN: Introduction to the DOM",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction",
      note: "Read the overview to understand how HTML becomes a tree of objects.",
    },
    {
      title: "MDN: Introduction to events",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events",
      note: "Use this for addEventListener, event objects, and common event patterns.",
    },
    {
      title: "Chrome DevTools: Console overview",
      url: "https://developer.chrome.com/docs/devtools/console/",
      note: "Learn how to read errors and inspect values while debugging interactions.",
    },
  ],
  optionalChallenge:
    "Build a small browser task list that supports add, complete, delete, and an active/done filter. Keep one tasks array as the only source of truth.",
};
