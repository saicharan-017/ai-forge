import type { Lesson } from "../../types";
import { exercise, fillq, mcq, predictq, tf } from "../helpers";

export const day07: Lesson = {
  day: 7,
  week: 2,
  title: "CSS and responsive design",
  subtitle: "Style HTML with selectors, layout systems, and responsive rules that work on every screen.",
  domains: ["frontend"],
  minutes: 120,
  objectives: [
    "Explain how CSS selectors and the cascade decide which styles apply.",
    "Use the box model to control spacing, borders, and sizing.",
    "Build layouts with Flexbox and Grid for common interface patterns.",
    "Apply responsive units, media queries, and basic accessibility checks for readable interfaces.",
  ],
  prerequisites: ["Day 6: HTML structure, semantic elements, and forms"],
  why: "HTML gives a product structure, but users experience the product through layout, spacing, color, and readability. CSS is how you turn a plain document into a usable interface. Responsive and accessible styling also prevents common product failures: broken mobile layouts, unreadable text, and controls that keyboard users cannot see.",
  analogy:
    "If HTML is the frame and rooms of a house, CSS is the interior design and layout plan. It decides the paint, spacing, furniture arrangement, and how the rooms adapt when you move from a large hall to a small apartment. The structure stays the same, but the experience changes.",
  simpler:
    "CSS is a list of rules. Each rule picks elements and sets visual properties like color, spacing, and layout. The browser combines all matching rules to decide the final look.",
  telugu:
    "CSS అంటే HTML elements కి రూపం ఇచ్చే style rules. Selector ఏ element ను ఎంచుకోవాలో చెబుతుంది, property ఏ మార్పు చేయాలో చెబుతుంది. Box model, Flexbox, Grid ఉపయోగించి layout ను సరిగ్గా ఏర్పాటు చేయవచ్చు. Mobile మరియు desktop screens కోసం responsive design చాలా ముఖ్యం.",
  realProduct:
    "A student dashboard needs cards that align neatly on desktop and stack cleanly on mobile. CSS Grid can arrange the cards, Flexbox can align content inside each card, and media queries can adjust spacing and columns at smaller widths. Good contrast and visible focus styles make the same dashboard usable for more people.",
  sections: [
    {
      id: "d7-s1",
      title: "Selectors, cascade, and the box model",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "**CSS** (Cascading Style Sheets) controls presentation. A CSS rule has a **selector** and a declaration block. The selector chooses which elements the rule applies to. Each declaration sets a property and value, such as `color: #f5f5f7;`.\n\nThe word **cascade** means the browser may have several rules that target the same element. It decides the winner based on importance, specificity, and source order. Specificity is a measure of how precisely a selector targets an element. As a beginner, prefer simple class selectors and avoid fighting the cascade with overly specific rules.\n\nEvery element is a rectangular box. The **box model** describes that box as four layers: content, padding, border, and margin. Padding is space inside the border. Margin is space outside the border. Understanding this model explains most spacing problems.",
        },
        {
          type: "code",
          language: "css",
          title: "A simple rule and box model",
          code: `.card {
  color: #f5f5f7;
  background: #141622;
  padding: 16px;
  border: 1px solid #2d3145;
  margin: 12px;
}`,
          explanation:
            "The selector .card targets elements with class=\"card\". Padding creates inner space, border draws the edge, and margin creates outer space.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Use border-box sizing",
          content:
            "By default, width and height apply to the content box only, which can make sizing surprising. A common base rule is `*, *::before, *::after { box-sizing: border-box; }` so padding and border are included in the declared size.",
        },
        {
          type: "check",
          question: mcq(
            "d7-c1",
            "CSS box model",
            "frontend",
            "Which part of the box model creates space outside an element's border?",
            ["Padding", "Margin", "Content", "Font size"],
            1,
            "Margin is the outer spacing around the border. Padding is inside the border, around the content.",
          ),
        },
      ],
    },
    {
      id: "d7-s2",
      title: "Flexbox for one-dimensional layout",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Flexbox** is a layout system for arranging items in one direction: a row or a column. You make a container a flex container with `display: flex`. The direct children become flex items.\n\nUseful Flexbox properties include `gap` for spacing between items, `justify-content` for alignment along the main axis, and `align-items` for alignment across the cross axis. For a row, the main axis is horizontal. For a column, the main axis is vertical.\n\nFlexbox is ideal for navigation bars, button rows, and card headers where items need to align neatly in one line or stack.",
        },
        {
          type: "code",
          language: "css",
          title: "Flexbox row",
          code: `.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}`,
          explanation:
            "This places child items on one row, pushes the first and last apart, vertically centers them, and keeps a 12px gap.",
        },
        {
          type: "compare",
          leftTitle: "justify-content",
          left: ["Controls main-axis alignment", "Row: left to right spacing", "Common values: flex-start, center, space-between"],
          rightTitle: "align-items",
          right: ["Controls cross-axis alignment", "Row: vertical alignment", "Common values: stretch, center, flex-start"],
        },
        {
          type: "check",
          question: tf(
            "d7-c2",
            "Flexbox",
            "frontend",
            "Setting display: flex on a container affects the layout of its direct children.",
            true,
            "The container becomes a flex container and its direct children become flex items.",
          ),
        },
      ],
    },
    {
      id: "d7-s3",
      title: "Grid and responsive layout",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**CSS Grid** is a layout system for two-dimensional layouts: rows and columns at the same time. It is useful for dashboards, card galleries, and page sections. You create a grid with `display: grid` and define columns with `grid-template-columns`.\n\nResponsive design means the layout adapts to different screen sizes. Use relative units like `%`, `rem`, and `minmax()` where appropriate. A **media query** applies styles only when a condition is true, such as a maximum screen width. Start with a layout that works on small screens, then adjust for wider screens when needed.",
        },
        {
          type: "diagram",
          id: "client-server",
          caption: "A browser requests HTML, CSS, and other assets from a server, then renders the styled page.",
        },
        {
          type: "code",
          language: "css",
          title: "Responsive card grid",
          code: `.dashboard {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 700px) {
  .dashboard {
    grid-template-columns: 1fr;
  }
}`,
          explanation:
            "The grid shows three columns on wider screens. When the viewport is 700px wide or less, the media query switches to one column.",
        },
        {
          type: "check",
          question: predictq(
            "d7-c3",
            "Responsive CSS",
            "frontend",
            "How many columns will .dashboard use when the screen width is 500px?",
            `.dashboard { grid-template-columns: repeat(3, 1fr); }
@media (max-width: 700px) {
  .dashboard { grid-template-columns: 1fr; }
}`,
            "css",
            ["1", "one", "1 column", "one column"],
            "The media query applies at 500px because 500px is less than or equal to 700px, so grid-template-columns becomes 1fr.",
          ),
        },
      ],
    },
    {
      id: "d7-s4",
      title: "Accessibility and visual clarity",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Good styling is not only about appearance. It must also be readable and usable. **Contrast** is the difference between text and background. Low contrast makes text hard to read, especially for users with low vision or in bright light. Use clear font sizes, enough line height, and sufficient spacing.\n\nKeyboard users move through interactive elements using the Tab key. A **focus style** shows which element is currently active. Removing focus outlines without providing a replacement makes keyboard navigation difficult. Also avoid using color alone to communicate meaning; pair color with text or icons.",
        },
        {
          type: "code",
          language: "css",
          title: "Visible focus and readable text",
          code: `body {
  font-size: 16px;
  line-height: 1.5;
  color: #f5f5f7;
  background: #0b0d14;
}

a:focus-visible,
button:focus-visible,
input:focus-visible {
  outline: 2px solid #7dd3fc;
  outline-offset: 2px;
}`,
          explanation:
            "The base text is readable against a dark background. The focus-visible rule gives keyboard users a clear indicator without styling every mouse click the same way.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Do not hide focus",
          content:
            "A rule like `outline: none;` removes the default keyboard indicator. If you remove it, you must replace it with an equally visible focus style. Otherwise, keyboard users can lose track of where they are.",
        },
        {
          type: "check",
          question: fillq(
            "d7-c4",
            "CSS accessibility",
            "frontend",
            "The CSS feature used to apply styles only below a certain screen width is called a media ______.",
            ["query", "queries"],
            "A media query applies styles conditionally based on features such as viewport width.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Style a profile card with the box model",
      language: "css",
      code: `.profile-card {
  box-sizing: border-box;
  width: 320px;
  padding: 20px;
  border: 1px solid #2e3448;
  border-radius: 12px;
  margin: 16px auto;
  background: #151826;
  color: #f5f5f7;
}

.profile-card h2 {
  margin-top: 0;
  margin-bottom: 8px;
}`,
      output: "A centered card with inner spacing, a border, rounded corners, and readable text.",
      walkthrough: [
        "box-sizing keeps width predictable when padding and border are added.",
        "Padding creates space between the card edge and its content.",
        "Margin centers the card horizontally with auto left and right margins.",
        "The heading margins are adjusted so spacing looks intentional.",
      ],
    },
    {
      title: "Build a responsive two-column dashboard",
      language: "css",
      code: `.dashboard {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
}

.card {
  padding: 16px;
  border-radius: 10px;
  background: #181b2a;
}

@media (max-width: 800px) {
  .dashboard {
    grid-template-columns: 1fr;
  }
}`,
      output: "Two columns on wide screens and one stacked column on screens 800px wide or smaller.",
      walkthrough: [
        "Grid creates a two-dimensional layout for the dashboard container.",
        "The first column is wider because it uses 2fr while the second uses 1fr.",
        "The gap adds consistent spacing without manual margins on every card.",
        "The media query makes the layout mobile-friendly by stacking cards.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Using fixed pixel widths for every container.",
      why: "Fixed widths often overflow on small screens and create horizontal scrolling.",
      fix: "Use flexible layouts, max-width, percentages, and media queries so content can adapt.",
    },
    {
      mistake: "Removing focus outlines with no replacement.",
      why: "Keyboard users cannot see which element is active.",
      fix: "Keep the default outline or replace it with a clear :focus-visible style.",
    },
    {
      mistake: "Adding margins everywhere to fix spacing without understanding the box model.",
      why: "Spacing becomes inconsistent and hard to debug as the page grows.",
      fix: "Inspect padding, border, margin, and parent layout rules before adding random values.",
    },
  ],
  guidedPractice: {
    title: "Style a responsive card layout",
    steps: [
      "Create an HTML file with a container and three card sections: Progress, Tasks, and Notes.",
      "Add a CSS file and link it from the HTML head.",
      "Set a base body style with readable font, background, text color, and line height.",
      "Style each card with padding, border or background, and rounded corners.",
      "Use Flexbox inside one card header to place a title and a small status label apart.",
      "Use Grid on the card container so it shows multiple columns on desktop and one column below 700px.",
      "Add a visible :focus-visible style for links or buttons and test keyboard Tab navigation.",
    ],
  },
  exercise: exercise({
    id: "d7-dashboard-css",
    kind: "worksheet",
    title: "Style a student dashboard layout",
    language: "css",
    difficulty: 2,
    brief:
      "Write CSS for a simple student dashboard with a card layout that is readable on desktop and mobile.",
    requirements: [
      "Style the page with a readable base font, text color, and background color.",
      "Use the box model to give cards padding and a visible border or background.",
      "Use Flexbox or Grid to arrange the cards.",
      "Add a media query that makes the layout single-column on small screens.",
      "Include a visible focus style for interactive elements.",
    ],
    starter: `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  /* Add readable colors and spacing */
}

.dashboard {
  /* Add layout styles here */
}

.card {
  /* Add box model styles here */
}

@media (max-width: 700px) {
  .dashboard {
    /* Make the layout mobile friendly */
  }
}`,
    solution: `*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  background: #0b0d14;
  color: #f5f5f7;
}

.dashboard {
  max-width: 1000px;
  margin: 0 auto;
  padding: 24px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.card {
  padding: 16px;
  border: 1px solid #2d3145;
  border-radius: 12px;
  background: #151826;
}

.card h2 {
  margin-top: 0;
}

button:focus-visible,
a:focus-visible {
  outline: 2px solid #7dd3fc;
  outline-offset: 2px;
}

@media (max-width: 700px) {
  .dashboard {
    grid-template-columns: 1fr;
    padding: 16px;
  }
}`,
    tests: [],
    hints: [
      "Start with body styles so you can judge contrast early.",
      "If you use Grid, test the narrow layout by resizing the browser window.",
      "A visible border or background helps confirm card spacing.",
    ],
    checklist: [
      "Body text is readable against the background.",
      "Cards have clear spacing and a visible boundary.",
      "The layout uses Flexbox or Grid for card arrangement.",
      "A media query switches the layout to one column on small screens.",
      "Interactive elements have a visible focus style.",
    ],
    edgeCases: [
      "Without box-sizing, padding can make fixed-width elements wider than expected.",
      "A grid with no mobile breakpoint can force horizontal scrolling.",
      "Low-contrast text may look stylish but fail basic readability.",
    ],
  }),
  quiz: [
    mcq(
      "d7-q1",
      "CSS selectors",
      "frontend",
      "In the rule `.card { color: white; }`, what does `.card` do?",
      [
        "It selects elements with the class card",
        "It creates a new HTML file",
        "It selects only the body element",
        "It makes the browser ignore the rule",
      ],
      0,
      ".card is a class selector. It targets elements whose class attribute includes card.",
    ),
    mcq(
      "d7-q2",
      "CSS box model",
      "frontend",
      "Which box-model layer sits between content and border?",
      ["Margin", "Padding", "Outline", "Grid gap"],
      1,
      "Padding is the inner space between content and border. Margin is outside the border.",
    ),
    tf(
      "d7-q3",
      "Flexbox",
      "frontend",
      "Flexbox is mainly designed for laying items out in one dimension at a time.",
      true,
      "Flexbox handles a row or a column. Grid is better when you need control over rows and columns together.",
    ),
    predictq(
      "d7-q4",
      "CSS cascade",
      "frontend",
      "What color will the paragraph text be?",
      `<style>
  p { color: blue; }
  .note { color: green; }
</style>
<p class="note">Hello</p>`,
      "css",
      ["green"],
      "Both rules match, but the class selector is more specific than the element selector, so green wins.",
    ),
    fillq(
      "d7-q5",
      "Responsive design",
      "frontend",
      "A CSS rule that applies only under certain screen conditions is called a ______ query.",
      ["media"],
      "Media queries apply styles conditionally, such as when the viewport is below a width.",
    ),
    mcq(
      "d7-q6",
      "CSS Grid",
      "frontend",
      "Which property defines the columns in a grid container?",
      ["grid-template-columns", "align-text", "column-color", "display-columns"],
      0,
      "grid-template-columns defines the column tracks for a grid container.",
    ),
    tf(
      "d7-q7",
      "Accessibility",
      "frontend",
      "Removing focus outlines is safe as long as the page looks clean.",
      false,
      "Focus indicators are needed for keyboard navigation. Removing them without a replacement harms accessibility.",
    ),
    mcq(
      "d7-q8",
      "Responsive units",
      "frontend",
      "Which choice is the best reason to use rem or percent instead of fixed pixels in some layouts?",
      [
        "They can adapt better to different screen sizes and user settings",
        "They make HTML invalid",
        "They prevent JavaScript from running",
        "They remove the need for CSS",
      ],
      0,
      "Relative units help layouts and text scale more flexibly across devices and settings.",
    ),
  ],
  summary: [
    "CSS rules use selectors to target elements and declarations to style them.",
    "The cascade and box model explain which styles apply and how spacing is calculated.",
    "Flexbox handles one-dimensional alignment; Grid handles two-dimensional layouts.",
    "Media queries and flexible units make interfaces responsive.",
    "Readable contrast and visible focus styles are basic accessibility requirements.",
  ],
  cheatsheet: [
    { term: "Selector", def: "The part of a CSS rule that chooses which elements to style." },
    { term: "Box model", def: "The content, padding, border, and margin that make up an element's box." },
    { term: "display: flex", def: "Turns a container into a one-dimensional flex layout." },
    { term: "display: grid", def: "Turns a container into a two-dimensional grid layout." },
    { term: "Media query", def: "A conditional CSS rule based on device or viewport features." },
    { term: ":focus-visible", def: "A selector for styling an element when it receives keyboard focus." },
  ],
  glossary: [
    { term: "Cascade", def: "The process the browser uses to resolve conflicting CSS rules." },
    { term: "Specificity", def: "A measure of how precisely a selector targets elements." },
    { term: "Flex container", def: "An element with display: flex whose direct children become flex items." },
    { term: "Grid track", def: "A row or column in a CSS Grid layout." },
    { term: "Viewport width", def: "The width of the visible browser area." },
    { term: "Contrast", def: "The visual difference between foreground and background colors." },
  ],
  resources: [
    {
      title: "MDN: CSS first steps",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Getting_started",
      note: "Use this to review selectors, properties, and how CSS attaches to HTML.",
    },
    {
      title: "MDN: CSS layout",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout",
      note: "Focus on Flexbox, Grid, and media queries for the dashboard exercise.",
    },
    {
      title: "web.dev: Learn Accessibility",
      url: "https://web.dev/learn/accessibility/",
      note: "Read the focus and color contrast sections to make your UI usable by keyboard and low-vision users.",
    },
  ],
  optionalChallenge:
    "Create a small pricing or dashboard page with three cards. Add a hover style and a keyboard focus style that are equally visible.",
};
