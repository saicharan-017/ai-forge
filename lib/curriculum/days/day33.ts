import type { Lesson } from "../../types";
import { exercise, fillq, mcq, predictq, tf } from "../helpers";

export const day33: Lesson = {
  day: 33,
  week: 7,
  title: "UI and UX design for product builders",
  subtitle: "Design clear interfaces with strong hierarchy, complete states, accessibility, and practical usability checks.",
  domains: ["frontend", "product"],
  minutes: 120,
  objectives: [
    "Apply visual hierarchy, spacing, typography, and color to make interfaces easier to scan.",
    "Design complete interface states including loading, empty, error, and success.",
    "Explain core accessibility practices such as labels, contrast, keyboard use, and clear feedback.",
    "Plan a small usability test to observe where users struggle and what to improve.",
  ],
  prerequisites: [
    "Day 6: HTML structure and semantic elements",
    "Day 7: CSS layout and responsive design basics",
    "Day 31-32: product problem and requirement clarity",
  ],
  why: "A useful product can still fail if people cannot understand or use it. UI and UX design make product behavior visible and trustworthy. For AI products, this matters even more because users need to understand what the system is doing, what it produced, and what to do when it fails. Good interface design reduces confusion, support burden, and avoidable mistakes.",
  analogy:
    "A good interface is like a clear airport sign system. The signs do not need decoration to be useful. They need hierarchy, readable text, consistent placement, and clear status messages. When a gate changes or a flight is delayed, people need timely feedback, not silence.",
  simpler:
    "UI is what the user sees. UX is how the experience feels while using it. Good design makes the next step obvious, shows what is happening, and helps people recover from errors.",
  telugu:
    "UI అంటే user screen మీద కనిపించే రూపం. UX అంటే user ఆ product ని ఉపయోగించేటప్పుడు అనుభవం ఎలా ఉంటుందో. మంచి design లో ముఖ్యమైన సమాచారం స్పష్టంగా కనిపిస్తుంది, loading/error/success states ఉంటాయి, మరియు అందరికీ ఉపయోగపడేలా accessibility కూడా ఉంటుంది.",
  realProduct:
    "In a roadmap generator, users need to understand where to enter their goal, whether generation is in progress, what to do if it fails, and how to view a saved roadmap. A clean form, visible status messages, and accessible labels can make the difference between a usable product and a confusing demo.",
  sections: [
    {
      id: "d33-s1",
      title: "Visual hierarchy and layout",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "A **user interface** (UI) is the visual and interactive layer people use to operate a product. **Visual hierarchy** is the arrangement of elements so users can tell what is most important first. Size, position, spacing, contrast, and grouping all create hierarchy.\n\n**Spacing** gives elements room to breathe and shows relationships. Items that are related should be closer together. **Typography** is the use of text styles. A page usually needs a clear heading, readable body text, and consistent label styles. Too many font sizes or weights create noise.\n\n**Responsive layout** means the interface works on different screen sizes. A form that looks fine on a laptop can become hard to use on a phone if labels, buttons, and spacing collapse badly.",
        },
        {
          type: "diagram",
          id: "react-tree",
          caption: "Interfaces are built from components. Each component can have different states and responsibilities.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "A quick hierarchy check",
          content:
            "Squint at the screen or look from far away. The primary action and main heading should still be obvious. If everything looks equally loud, the hierarchy is weak.",
        },
        {
          type: "check",
          question: mcq(
            "d33-c1",
            "Visual hierarchy",
            "frontend",
            "Which choice best improves visual hierarchy?",
            [
              "Make every label the same size and color as the main heading.",
              "Use clear heading levels, spacing, and one primary action.",
              "Remove all spacing so more content fits.",
              "Use as many font styles as possible.",
            ],
            1,
            "Hierarchy comes from clear structure and emphasis. One primary action and consistent text styles help users scan the page.",
          ),
        },
      ],
    },
    {
      id: "d33-s2",
      title: "Color, contrast, and accessibility",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Accessibility** means designing so people with different abilities and situations can use the product. This includes keyboard users, screen reader users, people with low vision, and people using small screens or poor lighting.\n\n**Color contrast** is the difference between text and its background. Low contrast makes text hard to read. Color should not be the only way to communicate meaning. For example, an error state should include an icon or message, not just red text.\n\nEvery form input needs a **label** that explains what it is for. Buttons should describe their action. Interactive elements should be reachable by keyboard. These basics catch many common accessibility problems.",
        },
        {
          type: "table",
          headers: ["Accessibility practice", "Why it helps", "Example"],
          rows: [
            ["Visible label", "Users and screen readers know the input purpose", "Label: Weekly study hours"],
            ["Sufficient contrast", "Text remains readable", "Dark text on light background"],
            ["Keyboard access", "Supports users who do not use a mouse", "Tab reaches the Save button"],
            ["Non-color meaning", "Works for color-blind users", "Error icon plus message text"],
            ["Focus indicator", "Shows where keyboard focus is", "Visible outline around active button"],
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Do not rely on placeholder text alone",
          content:
            "Placeholder text disappears when typing and is often low contrast. Use a real label. Placeholder text can show an example, but it should not be the only label.",
        },
        {
          type: "check",
          question: tf(
            "d33-c2",
            "Accessibility",
            "frontend",
            "Using red text alone is enough to communicate an error to every user.",
            false,
            "Color alone is not sufficient. Some users cannot distinguish the color, and all users benefit from a clear message that explains the problem.",
          ),
        },
      ],
    },
    {
      id: "d33-s3",
      title: "Component states",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "A **component state** is the condition a UI element is in at a specific time. Real products are not always in a perfect success state. Designers must plan for the common states: **loading**, **empty**, **error**, and **success**.\n\nA **loading state** tells users work is in progress. An **empty state** explains that there is no data yet and what to do next. An **error state** explains what went wrong and how to recover. A **success state** confirms the result and suggests the next useful action.\n\nMissing states create confusion. If a user clicks Generate and nothing happens, they may click again, leave, or assume the app is broken. Good state design makes system behavior visible.",
        },
        {
          type: "code",
          language: "html",
          title: "State messages with clear roles",
          code: `<section aria-labelledby="roadmap-status-title">
  <h2 id="roadmap-status-title">Roadmap status</h2>

  <p role="status" aria-live="polite">Generating your roadmap...</p>

  <p role="alert">
    Could not generate the roadmap. Check your connection and try again.
  </p>

  <div>
    <h3>Your roadmap is ready</h3>
    <p>Review the phases and save it to your library.</p>
    <button type="button">Save roadmap</button>
  </div>
</section>`,
          output: "A structure that can represent loading, error, and success feedback.",
          explanation:
            "The loading message uses a polite live region so assistive technology can announce updates. The error uses role=\"alert\" for urgent feedback. The success state includes a next action.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Empty states should guide",
          content:
            "An empty state should not just say \"No data.\" It should explain why it is empty and what action creates the first useful result, such as \"No roadmaps saved yet. Generate one to get started.\"",
        },
        {
          type: "check",
          question: fillq(
            "d33-c3",
            "UI states",
            "frontend",
            "A UI state that tells the user there is no data yet is called an ____ state.",
            ["empty", "Empty"],
            "An empty state appears when there is no content to show yet. It should guide the user toward the next action.",
          ),
        },
      ],
    },
    {
      id: "d33-s4",
      title: "Usability testing",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "**Usability testing** is observing real people trying to use a product to complete tasks. The goal is not to prove the design is perfect. The goal is to find where the design is confusing, slow, or misleading.\n\nA small usability test can be simple. Give a person a task such as \"Create a roadmap for a beginner who has 5 hours per week.\" Ask them to think aloud while you observe. Do not defend the design during the test. Note where they hesitate, click the wrong thing, or miss important feedback.\n\nAfter the test, group findings by severity. Fix issues that block task completion first, such as unclear labels or missing error messages.",
        },
        {
          type: "steps",
          items: [
            "Choose one task the user should be able to complete.",
            "Write a short scenario with realistic context.",
            "Ask the participant to think aloud while using the interface.",
            "Observe without giving hints unless they are fully stuck.",
            "Record confusion points and turn them into design fixes.",
          ],
        },
        {
          type: "callout",
          tone: "success",
          title: "Small tests are useful",
          content:
            "You do not need a large lab to learn something valuable. Even a few careful observations can reveal unclear wording, missing states, or poor layout decisions.",
        },
        {
          type: "check",
          question: mcq(
            "d33-c4",
            "Usability testing",
            "product",
            "What should you do during a usability test?",
            [
              "Explain every button before the user starts.",
              "Observe the user attempting a realistic task and note where they struggle.",
              "Only ask whether they like the colors.",
              "Count lines of code in the UI.",
            ],
            1,
            "Usability testing focuses on whether people can complete tasks. Observing real behavior reveals confusion that opinions alone may miss.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Improving a weak form label and error",
      language: "html",
      code: `<!-- Weak -->
<input type="text" placeholder="Hours" />
<p style="color:red">Bad input</p>

<!-- Better -->
<label for="hours">Weekly study hours</label>
<input id="hours" name="hours" type="number" min="1" max="40" aria-describedby="hours-error" />
<p id="hours-error" role="alert">Enter a number between 1 and 40.</p>`,
      output: "A labeled input with a specific, accessible error message.",
      walkthrough: [
        "The better version uses a real label connected to the input by for and id.",
        "The input type and range communicate expected numeric input.",
        "The error message explains how to fix the problem.",
        "aria-describedby connects the input to the error text for assistive technologies.",
      ],
    },
    {
      title: "Planning complete UI states",
      language: "text",
      code: `Feature: Generate roadmap

Loading: "Generating your roadmap..." and disable the Generate button.
Empty: "No roadmap yet. Enter your goal to create one."
Error: "We could not generate a roadmap. Try again." with a Retry button.
Success: Show roadmap phases and a "Save roadmap" button.`,
      output: "A state plan that covers normal and failure experiences.",
      walkthrough: [
        "Each state gives the user feedback about what is happening.",
        "Loading prevents confusion and repeated clicks.",
        "Empty gives a starting instruction instead of a blank screen.",
        "Error and success both include a next action.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Designing only the success screen.",
      why: "Real users encounter loading delays, empty data, and errors. Missing states make the product feel broken.",
      fix: "Design loading, empty, error, and success states before calling the UI complete.",
    },
    {
      mistake: "Using placeholder text as the only label.",
      why: "It disappears during input and is harder for accessibility tools and memory.",
      fix: "Add a visible label and use placeholder text only as an optional example.",
    },
    {
      mistake: "Treating usability testing as asking friends whether the design looks nice.",
      why: "Visual preference does not show whether users can complete tasks.",
      fix: "Give a realistic task, observe behavior, and record points of confusion.",
    },
  ],
  guidedPractice: {
    title: "Design a state-complete roadmap panel",
    steps: [
      "Sketch a small roadmap generator panel with a title, one input, and one primary button.",
      "Write the exact text for loading, empty, error, and success states.",
      "Check that the error state includes a recovery action.",
      "Add labels and make sure button text describes the action.",
      "Test the flow with one person or by role-playing a first-time user.",
      "Note two changes that would make the interface clearer.",
    ],
  },
  exercise: exercise({
    id: "d33-state-complete-ui",
    kind: "worksheet",
    title: "Design a state-complete interface",
    language: "html",
    difficulty: 2,
    brief:
      "Complete an HTML panel for a roadmap generator. The interface must include a labeled input, a primary action, and clear loading, empty, error, and success states with accessibility-friendly markup.",
    requirements: [
      "Include a visible label connected to the input.",
      "Include loading, empty, error, and success states.",
      "Provide a recovery action in the error state.",
      "Use accessible feedback attributes such as role=\"status\" or role=\"alert\" where appropriate.",
      "Make button text describe the action.",
    ],
    starter: `<section class="roadmap-panel" aria-labelledby="roadmap-title">
  <h2 id="roadmap-title">AI Career Roadmap</h2>

  <!-- Add a label and input for career goal -->

  <button type="button">Submit</button>

  <div class="state state-loading">
    <!-- Add loading message -->
  </div>

  <div class="state state-empty">
    <!-- Add empty state -->
  </div>

  <div class="state state-error">
    <!-- Add error message and recovery action -->
  </div>

  <div class="state state-success">
    <!-- Add success message and next action -->
  </div>
</section>`,
    solution: `<section class="roadmap-panel" aria-labelledby="roadmap-title">
  <h2 id="roadmap-title">AI Career Roadmap</h2>
  <p>Enter your goal to generate a draft learning roadmap.</p>

  <label for="career-goal">Career goal</label>
  <input id="career-goal" name="careerGoal" type="text" placeholder="Example: Backend developer" />

  <button type="button">Generate roadmap</button>

  <div class="state state-loading" role="status" aria-live="polite">
    <p>Generating your roadmap...</p>
  </div>

  <div class="state state-empty">
    <p>No roadmap yet. Enter a career goal and generate your first draft.</p>
  </div>

  <div class="state state-error" role="alert">
    <p>Could not generate the roadmap. Please try again.</p>
    <button type="button">Try again</button>
  </div>

  <div class="state state-success">
    <h3>Roadmap ready</h3>
    <p>Your draft roadmap has been created. Review the phases and save it.</p>
    <button type="button">Save roadmap</button>
  </div>
</section>`,
    tests: [],
    hints: [
      "Connect the label to the input with for and id.",
      "Make each state message explain what is happening or what to do next.",
      "Use role=\"alert\" for the error and role=\"status\" for loading updates.",
    ],
    checklist: [
      "The input has a visible label connected with for/id.",
      "The interface includes loading, empty, error, and success states.",
      "The error state includes a clear recovery action.",
      "Loading or error feedback uses an accessible status/alert role.",
      "Buttons use specific action text instead of vague labels like Submit.",
    ],
    edgeCases: [
      "A blank screen is not an empty state; the user needs guidance.",
      "An error message should say what to do next, not just that something failed.",
      "Success should offer a next action such as saving or reviewing the roadmap.",
    ],
  }),
  quiz: [
    mcq(
      "d33-q1",
      "Visual hierarchy",
      "frontend",
      "What is visual hierarchy?",
      [
        "A database table for UI components",
        "The ordering of elements so users can see what matters first",
        "A way to make every element the same size",
        "A browser security feature",
      ],
      1,
      "Visual hierarchy uses size, spacing, position, and contrast to guide attention.",
    ),
    tf(
      "d33-q2",
      "Accessibility",
      "frontend",
      "A visible label is better than relying only on placeholder text for form inputs.",
      true,
      "Labels remain visible, are clearer, and work better with assistive technologies than placeholders alone.",
    ),
    fillq(
      "d33-q3",
      "UI states",
      "frontend",
      "The state shown while the system is working on a request is the ____ state.",
      ["loading", "Loading"],
      "A loading state communicates progress and helps prevent repeated actions or confusion.",
    ),
    mcq(
      "d33-q4",
      "Component states",
      "frontend",
      "Which set of states is the most complete for a data-loading feature?",
      [
        "Success only",
        "Loading, empty, error, success",
        "Hover and focus only",
        "Dark mode and light mode only",
      ],
      1,
      "These four states cover common outcomes when fetching or generating data.",
    ),
    predictq(
      "d33-q5",
      "Accessible error markup",
      "frontend",
      "What attribute value makes this message an urgent alert for assistive technology?",
      '<p role="alert">Could not save roadmap.</p>',
      "html",
      ["alert", "\"alert\"", "'alert'"],
      "The role attribute is set to alert, which signals an important error message.",
      1,
    ),
    mcq(
      "d33-q6",
      "Responsive design",
      "frontend",
      "Why does responsive layout matter?",
      [
        "It makes code shorter.",
        "It helps the interface remain usable on different screen sizes.",
        "It removes the need for testing.",
        "It guarantees perfect accessibility automatically.",
      ],
      1,
      "Users access products on phones, tablets, and laptops. Responsive design keeps content readable and actions usable.",
    ),
    tf(
      "d33-q7",
      "Usability testing",
      "product",
      "In a usability test, you should observe users trying to complete a task rather than only asking if they like the design.",
      true,
      "Task-based observation reveals where users get stuck. Preference alone does not measure usability.",
    ),
    mcq(
      "d33-q8",
      "Error states",
      "frontend",
      "What makes an error state most helpful?",
      [
        "It hides the problem so users do not worry.",
        "It explains what went wrong and offers a recovery action.",
        "It uses only red color with no text.",
        "It forces the user to refresh without context.",
      ],
      1,
      "A helpful error state is clear and actionable. Users need to know what happened and what to do next.",
    ),
  ],
  summary: [
    "Visual hierarchy, spacing, typography, and layout help users scan and act with confidence.",
    "Accessibility basics include labels, contrast, keyboard access, and non-color meaning.",
    "Complete interfaces handle loading, empty, error, and success states.",
    "Error and empty states should guide users toward recovery or the next action.",
    "Usability testing uses realistic tasks to reveal confusion early.",
  ],
  cheatsheet: [
    { term: "Visual hierarchy", def: "Design choices that show what is most important first." },
    { term: "Contrast", def: "The difference between foreground and background that affects readability." },
    { term: "Empty state", def: "UI shown when there is no data yet, with guidance for what to do." },
    { term: "Error state", def: "UI that explains a failure and offers a recovery path." },
    { term: "Accessibility", def: "Designing so people with different abilities and contexts can use the product." },
    { term: "Usability test", def: "Observing users attempt tasks to find friction and confusion." },
  ],
  glossary: [
    { term: "UI", def: "User interface: the visual and interactive elements of a product." },
    { term: "UX", def: "User experience: how a person feels and performs while using a product." },
    { term: "Label", def: "Text that names an input or control and explains its purpose." },
    { term: "Focus indicator", def: "A visible outline or style showing which element is currently selected by keyboard." },
    { term: "Recovery action", def: "A next step offered after an error, such as retrying or editing input." },
  ],
  resources: [
    {
      title: "MDN — HTML forms",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms",
      note: "Use the labeling and form structure guidance when building accessible inputs and actions.",
    },
    {
      title: "web.dev — Learn Accessibility",
      url: "https://web.dev/learn/accessibility/",
      note: "Read the sections on semantics, labels, and keyboard access for practical UI fundamentals.",
    },
    {
      title: "Nielsen Norman Group — Usability Testing 101",
      url: "https://www.nngroup.com/articles/usability-testing-101/",
      note: "A clear introduction to running small task-based usability tests and interpreting what you observe.",
    },
  ],
  optionalChallenge:
    "Take a screenshot or sketch of a form you built earlier and redesign it. Add labels, improve spacing, and write copy for loading, empty, error, and success states.",
};
