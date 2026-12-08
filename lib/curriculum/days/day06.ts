import type { Lesson } from "../../types";
import { exercise, fillq, mcq, orderq, predictq, tf } from "../helpers";

export const day06: Lesson = {
  day: 6,
  week: 2,
  title: "Internet and HTML",
  subtitle: "Learn how the web delivers pages and build a structured, semantic HTML page.",
  domains: ["frontend"],
  minutes: 120,
  objectives: [
    "Explain how a browser uses DNS, HTTP, and a server to load a web page.",
    "Describe the purpose of the core HTML document structure tags.",
    "Use semantic HTML elements to organize content clearly.",
    "Build a form with labels and inputs that collect user information correctly.",
  ],
  prerequisites: ["Day 5: basic file editing and terminal confidence", "A code editor and a web browser installed"],
  why: "Every AI product you build will eventually have a web interface or communicate over the web. HTML is the structure of that interface, and HTTP is the conversation that moves data between browser and server. Understanding both makes later frontend, backend, and API work feel connected instead of magical.",
  analogy:
    "Loading a website is like ordering a book from a library by mail. You give an address (the URL), a directory service helps find the right library (DNS), your request travels to the librarian (the server), and the librarian sends back a package (the HTTP response). HTML is the book's structure: title, chapters, paragraphs, and forms you can fill in.",
  simpler:
    "A browser asks a server for a page. The server sends back HTML. HTML is a set of tags that tells the browser what each piece of content is: a heading, a paragraph, a link, an image, or a form field.",
  telugu:
    "Browser మీరు అడిగిన URL ను ఉపయోగించి server కు request పంపుతుంది. Server తిరిగి HTML ను response గా ఇస్తుంది. HTML లో headings, paragraphs, links, images, forms వంటి భాగాలను tags తో గుర్తిస్తాము. ఈ నిర్మాణం స్పష్టంగా ఉంటే page చదవడానికి, maintain చేయడానికి సులభం.",
  realProduct:
    "When you open a dashboard like Notion or a learning portal, the browser first requests HTML, CSS, and JavaScript files over HTTP. The HTML defines where the navigation, main content, and forms live. Even before styling or interactivity, good HTML makes the product understandable and accessible.",
  sections: [
    {
      id: "d6-s1",
      title: "How the internet delivers a web page",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "The **internet** is a global network that connects computers. The **web** (World Wide Web) is one service that runs on top of the internet, built around pages and links. A **client** is a program that asks for something; in web development the client is usually your browser. A **server** is a computer or program that waits for requests and sends back responses.\n\nWhen you type a URL like `https://example.com/learn`, several steps happen. The browser needs an IP address, which is the numeric address of a server on the network. **DNS** (Domain Name System) translates the human-friendly domain name into that IP address. Then the browser opens a connection and sends an **HTTP request** (Hypertext Transfer Protocol request). The server processes it and returns an **HTTP response** containing a status code and content such as HTML.",
        },
        {
          type: "diagram",
          id: "http-flow",
          caption: "A browser resolves a domain, sends an HTTP request, and receives a response.",
        },
        {
          type: "table",
          headers: ["Term", "Plain meaning", "Example"],
          rows: [
            ["URL", "The address of a resource on the web", "https://example.com/learn"],
            ["DNS", "Service that looks up a domain's IP address", "example.com -> 93.184.216.34"],
            ["HTTP request", "A message asking for an action or resource", "GET /learn"],
            ["HTTP response", "The server's reply", "200 OK + HTML content"],
            ["Status code", "A number describing the result", "200 success, 404 not found"],
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "HTTP and HTTPS",
          content:
            "HTTPS is HTTP with encryption (TLS). It protects data in transit from being read or changed by someone on the network. Modern products should use HTTPS, especially for logins, forms, and API keys.",
        },
        {
          type: "check",
          question: mcq(
            "d6-c1",
            "HTTP request flow",
            "frontend",
            "What is the role of DNS when loading a website?",
            [
              "It styles the page with colors and fonts",
              "It translates a domain name into an IP address",
              "It stores the user's passwords",
              "It converts HTML into JavaScript",
            ],
            1,
            "DNS is the naming lookup step. It helps the browser find which server address corresponds to a domain name.",
          ),
        },
      ],
    },
    {
      id: "d6-s2",
      title: "HTML document structure",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**HTML** (HyperText Markup Language) describes the structure and meaning of content on a web page. It is not a programming language; it does not make decisions or repeat actions. Instead, it uses **tags** to mark content. Most tags come in pairs: an opening tag like `<p>` and a closing tag like `</p>`. The content between them is an **element**.\n\nA basic HTML document starts with `<!DOCTYPE html>`, which tells the browser to use modern HTML rules. The `<html>` element wraps the whole page. Inside it, `<head>` holds metadata such as the title and character encoding. The `<body>` holds the content users see: headings, text, images, links, and forms.",
        },
        {
          type: "code",
          language: "html",
          title: "A minimal HTML document",
          code: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Learning Page</title>
  </head>
  <body>
    <h1>AI FORGE Learning Page</h1>
    <p>This page is my first structured HTML document.</p>
  </body>
</html>`,
          explanation:
            "The head contains information about the page. The body contains visible content. The viewport meta tag helps mobile browsers size the page correctly.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Attributes",
          content:
            "Attributes add extra information to an element. They go inside the opening tag, such as `lang=\"en\"` or `href=\"https://example.com\"`. Attribute values should be wrapped in quotes.",
        },
        {
          type: "compare",
          leftTitle: "Head",
          left: ["Metadata about the page", "Title shown in browser tab", "Character encoding and viewport", "Not the main visible content"],
          rightTitle: "Body",
          right: ["Visible page content", "Headings, paragraphs, forms", "Images, links, lists", "What users read and interact with"],
        },
        {
          type: "check",
          question: predictq(
            "d6-c2",
            "HTML structure",
            "frontend",
            "Which text appears as the main heading on the page?",
            `<body>
  <h1>Study Plan</h1>
  <p>Week 2 begins.</p>
</body>`,
            "html",
            ["Study Plan"],
            "The h1 element is the top-level heading. The paragraph is normal text below it.",
          ),
        },
      ],
    },
    {
      id: "d6-s3",
      title: "Semantic elements and common content tags",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **semantic element** is a tag whose name describes its meaning. Examples include `<header>`, `<main>`, `<section>`, `<nav>`, and `<footer>`. Semantic HTML helps humans read the code, helps browsers apply sensible defaults, and helps assistive technologies such as screen readers understand the page.\n\nUse `<h1>` to `<h6>` for headings in order. A page usually has one main `<h1>`. Use `<p>` for paragraphs, `<ul>` or `<ol>` for lists, `<a>` for links, and `<img>` for images. An image should include an `alt` attribute that describes the image's purpose when the image cannot be seen.",
        },
        {
          type: "code",
          language: "html",
          title: "Semantic page layout",
          code: `<header>
  <h1>Student Learning Hub</h1>
  <p>Track what you learn each day.</p>
</header>

<main>
  <section>
    <h2>Today's Topics</h2>
    <ul>
      <li>HTTP basics</li>
      <li>HTML structure</li>
      <li>Forms</li>
    </ul>
  </section>

  <section>
    <h2>Helpful Link</h2>
    <a href="https://developer.mozilla.org/en-US/docs/Web/HTML">Read MDN HTML docs</a>
  </section>
</main>

<footer>
  <p>Built during AI FORGE Week 2.</p>
</footer>`,
          explanation:
            "The header introduces the page, main contains the primary content, sections group related content, and footer closes the page. The link uses an href attribute.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Do not use headings for styling only",
          content:
            "Headings create an outline. Skipping from h1 to h4 just to make text smaller makes the page harder to navigate. Use the heading level that matches the content structure, then style it with CSS later.",
        },
        {
          type: "check",
          question: tf(
            "d6-c3",
            "Semantic HTML",
            "frontend",
            "A semantic element gives meaning about the role of its content, not just visual styling.",
            true,
            "Semantic elements such as main, nav, and footer describe purpose. Styling is mainly the job of CSS.",
          ),
        },
      ],
    },
    {
      id: "d6-s4",
      title: "Forms and accessible input",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **form** collects input from a user. The `<form>` element wraps fields. Common controls include `<input>`, `<textarea>`, `<select>`, and `<button>`. Each input should have a **label** that explains what it is for. The label's `for` attribute should match the input's `id` so clicking the label focuses the input and screen readers can announce it correctly.\n\nInputs also have a `type` attribute. For example, `type=\"text\"` accepts plain text, `type=\"email\"` expects an email format, and `type=\"checkbox\"` creates a box that can be checked. The `name` attribute gives the field a key when data is submitted.",
        },
        {
          type: "code",
          language: "html",
          title: "A simple accessible form",
          code: `<form>
  <label for="student-name">Student name</label>
  <input id="student-name" name="studentName" type="text" required />

  <label for="goal">Learning goal</label>
  <textarea id="goal" name="goal" rows="4"></textarea>

  <label>
    <input type="checkbox" name="dailyPractice" />
    I plan to practice daily
  </label>

  <button type="submit">Save plan</button>
</form>`,
          explanation:
            "Each field has a name. The text input has a matching label. The required attribute tells the browser not to submit an empty name. The button submits the form.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Placeholders are not labels",
          content:
            "A placeholder disappears when the user types. A label remains visible and is announced by assistive technology. Use a placeholder only as a short hint, not as the only field name.",
        },
        {
          type: "check",
          question: fillq(
            "d6-c4",
            "HTML forms",
            "frontend",
            "The attribute that connects a label to an input by matching the input's id is ______.",
            ["for"],
            "A label uses for=\"field-id\" and the input uses id=\"field-id\". This connection improves accessibility and usability.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Build a semantic profile card page",
      language: "html",
      code: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Learner Profile</title>
  </head>
  <body>
    <header>
      <h1>Asha's Learning Profile</h1>
      <p>AI Product Engineer in training</p>
    </header>
    <main>
      <section>
        <h2>Current Focus</h2>
        <p>I am learning how the web works.</p>
      </section>
    </main>
  </body>
</html>`,
      output: "A browser displays the heading, subtitle, and a section titled Current Focus.",
      walkthrough: [
        "The DOCTYPE and html element set up a modern HTML document.",
        "The head provides metadata, including the tab title and mobile viewport settings.",
        "The header and main elements give the page a clear semantic structure.",
        "A section groups related content under its own h2 heading.",
      ],
    },
    {
      title: "Create a form with labels and a checklist",
      language: "html",
      code: `<form>
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" />

  <fieldset>
    <legend>Topics completed</legend>
    <label><input type="checkbox" name="topics" value="http" /> HTTP</label>
    <label><input type="checkbox" name="topics" value="html" /> HTML</label>
  </fieldset>

  <button type="submit">Submit</button>
</form>`,
      output: "A form with one email field, two checkboxes, and a submit button.",
      walkthrough: [
        "The email input uses type=\"email\" so browsers can apply basic format checks.",
        "The label is connected to the input through for and id.",
        "The fieldset groups related checkboxes and legend names the group.",
        "The submit button sends the form when activated.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Putting visible page content inside the head instead of the body.",
      why: "The head is for metadata. Content placed there may behave unexpectedly or not display as intended.",
      fix: "Keep metadata in head and all visible content in body.",
    },
    {
      mistake: "Using div for everything and skipping semantic elements.",
      why: "The page becomes harder to read, maintain, and navigate with assistive technology.",
      fix: "Use elements like header, main, section, nav, and footer when they match the content's role.",
    },
    {
      mistake: "Creating inputs without labels.",
      why: "Users may not know what to enter, and screen readers may not announce the field clearly.",
      fix: "Add a label for every input and connect it with for and id.",
    },
  ],
  guidedPractice: {
    title: "Build your first semantic learning page",
    steps: [
      "Create a file named learning.html and add the basic HTML document structure.",
      "Add a header with an h1 and a short paragraph describing your learning goal.",
      "Add a main element with two sections: one for topics learned and one for a weekly plan.",
      "Inside the topics section, add a list with at least three items.",
      "Add a form with labeled name and email fields and a checkbox that says 'I completed Day 6 practice'.",
      "Add a submit button and a footer with a short note.",
      "Open the file in a browser and check that labels, headings, and sections are visible and readable.",
    ],
  },
  exercise: exercise({
    id: "d6-semantic-page",
    kind: "worksheet",
    title: "Semantic personal learning page",
    language: "html",
    difficulty: 1,
    brief:
      "Create a single HTML page that introduces you as a learner, lists your current topics, and includes a small practice form.",
    requirements: [
      "Use a complete HTML document structure with doctype, html, head, and body.",
      "Include a header, main, at least one section, and a footer.",
      "Use at least one heading, one paragraph, one list, and one link.",
      "Include a form with at least two labeled inputs and one checkbox or submit control.",
      "Use meaningful text content; do not leave empty placeholders.",
    ],
    starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Learning Page</title>
  </head>
  <body>
    <!-- Build your semantic learning page here -->
  </body>
</html>`,
    solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Learning Page</title>
  </head>
  <body>
    <header>
      <h1>My AI FORGE Learning Page</h1>
      <p>I am learning how to build web interfaces step by step.</p>
    </header>

    <main>
      <section>
        <h2>Topics I am learning</h2>
        <ul>
          <li>How HTTP requests work</li>
          <li>HTML document structure</li>
          <li>Accessible forms</li>
        </ul>
      </section>

      <section>
        <h2>Practice check-in</h2>
        <form>
          <label for="name">Name</label>
          <input id="name" name="name" type="text" />

          <label for="focus">Today's focus</label>
          <input id="focus" name="focus" type="text" />

          <label>
            <input type="checkbox" name="completed" />
            I completed Day 6 practice
          </label>

          <button type="submit">Save check-in</button>
        </form>
      </section>

      <section>
        <h2>Reference</h2>
        <a href="https://developer.mozilla.org/en-US/docs/Web/HTML">MDN HTML Guide</a>
      </section>
    </main>

    <footer>
      <p>Week 2 - Day 6 practice page</p>
    </footer>
  </body>
</html>`,
    tests: [],
    hints: [
      "Start with the document skeleton, then add one visible section at a time.",
      "Use label for and input id with the same value.",
      "If you use a checkbox, place readable text next to it so its purpose is clear.",
    ],
    checklist: [
      "The page has doctype, html, head, body, header, main, and footer.",
      "There is at least one section with a heading and meaningful content.",
      "A list and a link are present and readable.",
      "The form has at least two labeled inputs and a checkbox or submit control.",
      "Opening the file in a browser shows the content without missing basic structure.",
    ],
    edgeCases: [
      "A label without a matching input id reduces accessibility.",
      "A form control with no name still renders but is harder to submit as structured data.",
      "Using multiple h1 elements can make the page outline confusing for beginners.",
    ],
  }),
  quiz: [
    mcq(
      "d6-q1",
      "HTTP request flow",
      "frontend",
      "Which sequence best describes loading a web page?",
      [
        "Browser requests a page, server responds, browser renders the content",
        "Server styles the page, DNS writes HTML, browser stores the database",
        "Browser creates a domain, DNS creates a server, HTML creates the internet",
        "HTML sends an email, server opens a file, browser installs DNS",
      ],
      0,
      "The browser requests a resource, the server responds, and the browser renders the returned content.",
    ),
    mcq(
      "d6-q2",
      "DNS",
      "frontend",
      "Why does a browser need DNS?",
      [
        "To find the IP address for a domain name",
        "To add CSS to an HTML file",
        "To validate a form field",
        "To create semantic tags",
      ],
      0,
      "DNS translates a domain name into an IP address so the browser knows which server to contact.",
    ),
    tf(
      "d6-q3",
      "HTML basics",
      "frontend",
      "HTML is mainly used to describe the structure and meaning of content on a page.",
      true,
      "HTML marks up content. CSS handles most visual styling, and JavaScript handles behavior.",
    ),
    fillq(
      "d6-q4",
      "HTML structure",
      "frontend",
      "The HTML element that contains visible page content is the ______ element.",
      ["body", "<body>"],
      "The body element holds the content that users see in the page.",
    ),
    predictq(
      "d6-q5",
      "Semantic HTML",
      "frontend",
      "What is the text of the level-two heading in this snippet?",
      `<section>
  <h2>Weekly Plan</h2>
  <p>Practice HTML forms.</p>
</section>`,
      "html",
      ["Weekly Plan"],
      "The h2 element contains the heading text Weekly Plan.",
    ),
    orderq(
      "d6-q6",
      "HTTP request flow",
      "frontend",
      "Put these steps in the order they usually happen when opening a page.",
      [
        "User enters a URL in the browser",
        "DNS helps resolve the domain name",
        "Browser sends an HTTP request to the server",
        "Server returns an HTTP response",
      ],
      "The browser starts with the URL, resolves the domain, requests the resource, and then receives the server response.",
    ),
    mcq(
      "d6-q7",
      "HTML forms",
      "frontend",
      "Which pairing is best for an accessible text input?",
      [
        "A label with for=\"email\" and an input with id=\"email\"",
        "A paragraph and an input with no attributes",
        "A placeholder only, with no label",
        "Two inputs with the same id and no labels",
      ],
      0,
      "Matching label for and input id connects the label to the field for clicking and assistive technology.",
    ),
    tf(
      "d6-q8",
      "Web security basics",
      "frontend",
      "HTTPS helps protect data in transit by encrypting the connection.",
      true,
      "HTTPS uses TLS to encrypt HTTP traffic, which protects sensitive data like login details from easy interception.",
    ),
  ],
  summary: [
    "The web uses clients, servers, DNS, and HTTP to request and deliver resources.",
    "HTML defines the structure and meaning of page content using elements and attributes.",
    "Semantic tags like header, main, section, and footer make pages easier to understand and maintain.",
    "Forms collect user input, and every input should have a clear label.",
    "Good structure is the foundation for styling, interactivity, and accessibility.",
  ],
  cheatsheet: [
    { term: "Client", def: "A program that requests a resource, usually a browser." },
    { term: "Server", def: "A program or machine that responds to requests." },
    { term: "DNS", def: "The system that maps domain names to IP addresses." },
    { term: "HTTP status code", def: "A number that describes the result of a request, such as 200 or 404." },
    { term: "Semantic HTML", def: "HTML elements whose names describe their meaning and role." },
    { term: "Label", def: "Text connected to a form control that explains what the control is for." },
  ],
  glossary: [
    { term: "URL", def: "The address of a resource on the web." },
    { term: "IP address", def: "A numeric network address used to locate a device or service." },
    { term: "Element", def: "An HTML structure made of a tag, optional attributes, and content." },
    { term: "Attribute", def: "Extra information inside an opening tag, such as href or id." },
    { term: "Viewport", def: "The visible area of a web page on a device screen." },
    { term: "Assistive technology", def: "Tools such as screen readers that help people access digital content." },
  ],
  resources: [
    {
      title: "MDN: How the Web works",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works",
      note: "Read the request/response explanation to connect DNS, HTTP, and browsers in one flow.",
    },
    {
      title: "MDN: Structuring content with HTML",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content",
      note: "Use the basic HTML and semantics sections as a reference while building your page.",
    },
    {
      title: "MDN: Web forms — Working with user data",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms",
      note: "Focus on form structure and labels; skip advanced custom controls for now.",
    },
  ],
  optionalChallenge:
    "Add a second page named goals.html and link it from your main page. Include a table showing three weekly goals and their target dates.",
};
