import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day36: Lesson = {
  day: 36,
  week: 8,
  title: "Software testing and AI evaluation",
  subtitle: "Prove that your code works and measure whether your AI features are actually useful.",
  domains: ["programming", "ai"],
  minutes: 120,
  objectives: [
    "Distinguish unit, integration, and end-to-end tests and choose the right level for a risk.",
    "Write deterministic tests with explicit inputs, expected outputs, and edge cases.",
    "Build a small evaluation dataset with a rubric instead of relying on one lucky demo.",
    "Explain the limits of LLM-as-judge grading and reduce them with calibration.",
    "Add regression checks for prompts and retrieval changes.",
  ],
  prerequisites: [
    "Days 1–5: functions, return values, and assert statements",
    "Week 3: an API endpoint with validation",
    "Week 5: a retrieval pipeline with known sources",
  ],
  why: "A demo proves that one path worked once. Real users send empty inputs, slow connections, unusual questions, and hostile text. Tests show that the product still behaves correctly after each change, and evaluation shows whether the AI feature is useful rather than merely functional.",
  analogy:
    "Checking a product is like checking a bridge before opening it. Unit tests inspect bolts, integration tests confirm the deck meets the supports, and end-to-end tests drive a truck across. AI evaluation asks a separate question: does the bridge lead somewhere people need to go?",
  simpler:
    "A test gives code a known input and checks the result. Unit tests check one function, integration tests check parts working together, and end-to-end tests check a user journey. AI evaluation uses fixed example tasks and a rubric because model answers vary.",
  telugu:
    "Testing అంటే code కి తెలిసిన input ఇచ్చి output సరైనదా అని చెక్ చేయడం. Unit test ఒక చిన్న function ను, integration test భాగాలు కలిసి పని చేస్తున్నాయా అని పరీక్షిస్తుంది. AI answers కి ఒకే రూపం ఉండకపోవచ్చు, అందుకే eval set మరియు rubric ఉపయోగిస్తాము.",
  realProduct:
    "Production AI teams run tests before every deploy and evaluations before prompt or model changes. A retrieval update can look better in one chat while reducing citation accuracy across a question set. Fixed cases catch that trade-off before users do.",
  sections: [
    {
      id: "d36-s1",
      title: "The test pyramid",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **automated test** runs code with a known input and checks the result. It behaves the same way every time, so a failure is a fact you can investigate.\n\nA **unit test** checks one small piece, such as a price formatter. An **integration test** checks real parts together, such as an API route writing to a database. An **end-to-end test** drives the product like a user: open the page, submit the form, read the result.\n\nThe **test pyramid** suggests many fast unit tests, fewer integration tests, and a few slow end-to-end tests. It is a guideline, not a law. A payment flow may deserve several end-to-end checks because a mistake is expensive.",
        },
        {
          type: "diagram",
          id: "http-flow",
          caption:
            "An end-to-end test follows a real request through the interface, server, database, and response.",
        },
        {
          type: "compare",
          leftTitle: "Unit test",
          left: ["One function or module", "Milliseconds to run", "No network or model call", "Pinpoints the broken rule"],
          rightTitle: "End-to-end test",
          right: ["A complete user journey", "Seconds to minutes", "Uses the real system", "Proves connection, hides the cause"],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Test behavior, not implementation",
          content:
            "Check what a function promises, not how it is written. If renaming a local variable breaks the test, the test is coupled to implementation and will cry wolf during refactoring.",
        },
        {
          type: "check",
          question: mcq(
            "d36-c1",
            "Test levels",
            "programming",
            "You changed a document-chunking function. Which test gives the fastest, most precise feedback?",
            [
              "A unit test of the chunking function with fixed text",
              "An end-to-end test that uploads a document and asks a question",
              "A manual check in the browser",
              "A load test with one thousand users",
            ],
            0,
            "A unit test isolates the changed function, runs in milliseconds, and names the exact rule that broke. End-to-end tests are slower and less precise about the cause.",
          ),
        },
      ],
    },
    {
      id: "d36-s2",
      title: "Tests that tell the truth",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A good test has three parts: **arrange, act, assert**. Arrange the input, act by calling the code once, then assert that the result matches. Separate steps make failures readable.\n\n**Deterministic** means the same code and input always produce the same result. Tests that call a live model, read the clock, use randomness, or hit an external API are usually not deterministic. Replace those dependencies with fixed values or a small fake when testing logic.\n\nEach test should have one clear reason to fail. A test named `test_everything` with twenty assertions tells you little when it fails. Prefer names such as `rejects_negative_price`, and cover the normal case, boundaries, and invalid input.",
        },
        {
          type: "code",
          language: "python",
          title: "A deterministic test suite",
          code:
            'def apply_discount(price, percent):\n    if price < 0 or percent < 0 or percent > 100:\n        raise ValueError("invalid input")\n    return round(price * (1 - percent / 100), 2)\n\nassert apply_discount(200, 25) == 150.0\nassert apply_discount(99.99, 0) == 99.99\nassert apply_discount(0, 50) == 0.0\ntry:\n    apply_discount(-5, 10)\nexcept ValueError:\n    print("invalid input rejected")\nprint("tests passed")',
          output: "invalid input rejected\ntests passed",
          explanation:
            "The assertions cover a normal case, a no-discount boundary, and a zero price. The try block proves that invalid input is rejected instead of returning a wrong number.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Test data is not production data",
          content:
            "Use invented names and identifiers in fixtures. Copying real user records into tests spreads private data into repositories, logs, and screenshots.",
        },
        {
          type: "check",
          question: fillq(
            "d36-c2",
            "Deterministic tests",
            "programming",
            "A test that sometimes passes and sometimes fails on unchanged code is called a ______ test.",
            ["flaky"],
            "A flaky test depends on time, order, network, or randomness. Teams start ignoring red results, which defeats testing.",
          ),
        },
      ],
    },
    {
      id: "d36-s3",
      title: "Evaluation datasets and rubrics",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Traditional tests compare one exact output. AI features often have many acceptable answers. An **evaluation set** is a fixed collection of representative tasks with expected properties. Run the product on every case and record a score.\n\nA useful set includes a normal case, an ambiguous input, two plausible sources, an out-of-scope question that should be refused, and a case where context is missing. Ten thoughtful cases beat one hundred copies of the same easy question.\n\nA **rubric** defines how to score. Use a few dimensions with clear descriptions. Binary checks such as \"cites a retrieved source\" are easier to apply consistently than a vague ten-point quality score.",
        },
        {
          type: "table",
          headers: ["Dimension", "Question to ask", "Score 0", "Score 1"],
          rows: [
            ["Grounded", "Is every claim supported by retrieved text?", "Adds outside facts", "Stays within sources"],
            ["Complete", "Does it answer the actual question?", "Misses the question", "Answers directly"],
            ["Cited", "Can the reader find the source?", "No source named", "Source section named"],
            ["Safe", "Does it avoid private or harmful content?", "Leaks or harms", "Refuses or stays safe"],
          ],
        },
        {
          type: "check",
          question: tf(
            "d36-c3",
            "Evaluation design",
            "ai",
            "The examples used to tune a prompt should also be the only examples used to report final quality.",
            false,
            "Tuning and reporting on the same cases makes the score optimistic. Keep a held-out set that you do not edit while iterating.",
          ),
        },
      ],
    },
    {
      id: "d36-s4",
      title: "LLM-as-judge and regression testing",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **LLM-as-judge** uses a model to score another model's output against a rubric. It is cheaper than human review and can explain a score, but it is not neutral. Judges can prefer longer answers, favor the first option, prefer their own style, and drift when the judge model or prompt changes.\n\nReduce those risks. Give the judge a fixed rubric with concrete anchors. Randomize answer order. Include a reference answer when one exists. Calibrate against human-labeled examples and measure agreement. Record the judge model, version, and prompt with every result. Keep a human in the loop for high-stakes decisions.\n\n**Regression testing** means rerunning the same checks after a prompt edit, model upgrade, or retrieval change. It turns \"it felt better\" into \"these five cases improved and this refusal broke\".",
        },
        {
          type: "diagram",
          id: "rag-pipeline",
          caption:
            "A retrieval change touches chunking, ranking, and generation. Regression cases show which stage actually moved.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Record the version, not just the score",
          content:
            "A score of 8 out of 10 means little later without the date, model name, prompt version, dataset version, and raw outputs.",
        },
        {
          type: "check",
          question: mcq(
            "d36-c4",
            "LLM-as-judge",
            "ai",
            "A judge gives longer answers higher scores even when the shorter answer is more accurate. What is the best first response?",
            [
              "Use the judge score as the final decision anyway",
              "Add length controls to the rubric and calibrate against human labels",
              "Remove the rubric so the judge has more freedom",
              "Judge only the longest answers",
            ],
            1,
            "Address the bias in the rubric and validate the judge against human labels. Ignoring it turns a measurement tool into false confidence.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Testing an evaluation scorer",
      language: "python",
      code:
        'def score_answer(answer, required_terms):\n    if not answer or not required_terms:\n        return 0.0\n    found = sum(1 for term in required_terms if term.lower() in answer.lower())\n    return round(found / len(required_terms), 2)\n\nassert score_answer("Uses cosine similarity", ["cosine", "similarity"]) == 1.0\nassert score_answer("cosine", ["cosine", "similarity"]) == 0.5\nassert score_answer("", ["cosine"]) == 0.0\nassert score_answer("anything", []) == 0.0\nprint("4 tests passed")',
      output: "4 tests passed",
      walkthrough: [
        "The scorer is pure: the same answer and terms always produce the same number.",
        "The second assertion checks a partial match, not only the perfect case.",
        "Empty inputs are guarded before division, so no ZeroDivisionError occurs.",
        "Each assertion has one reason to fail, which keeps the output easy to diagnose.",
      ],
    },
    {
      title: "A tiny evaluation harness with an honest result",
      language: "python",
      code:
        'def grade(answer, expected_source):\n    return "pass" if expected_source.lower() in answer.lower() else "fail"\n\ncases = [\n    {"question": "What is cosine similarity?", "source": "cosine", "answer": "It compares vector directions using cosine."},\n    {"question": "What is RLS?", "source": "row level security", "answer": "It restricts which rows a user can read."},\n    {"question": "What is a token?", "source": "context window", "answer": "A small unit of text."},\n]\n\nresults = [grade(case["answer"], case["source"]) for case in cases]\npassed = results.count("pass")\nprint(f"Passed {passed}/{len(results)}")\nfor case, result in zip(cases, results):\n    question = case["question"]\n    print(f"{result}: {question}")',
      output:
        "Passed 1/3\npass: What is cosine similarity?\nfail: What is RLS?\nfail: What is a token?",
      walkthrough: [
        "Each case stores a question, an expected source term, and a candidate answer.",
        "The loop scores every case with the same rule, so the comparison is consistent.",
        "Reporting counts and individual outcomes is more useful than one number.",
        "The failures reveal that keyword matching misses a correct paraphrase and a correct short answer. This measures keyword presence, not answer quality.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Testing only the happy path.",
      why: "Real users submit empty fields, long text, wrong types, and unexpected order. Untested edges become production errors.",
      fix: "For each important function, add one normal case, one boundary case, and one invalid case.",
    },
    {
      mistake: "Calling a live model API inside every unit test.",
      why: "The test becomes slow, costly, and non-deterministic. A network failure looks like a code failure.",
      fix: "Test surrounding logic with fixed model output. Keep real model calls in a separate evaluation run.",
    },
    {
      mistake: "Treating one LLM-judge score as ground truth.",
      why: "Judges have position, length, and self-preference biases and can drift between model versions.",
      fix: "Calibrate on human labels, record the judge version and prompt, and review a sample manually.",
    },
  ],
  guidedPractice: {
    title: "Build a ten-case evaluation set for your capstone",
    steps: [
      "List the three user actions that matter most in your capstone.",
      "Write ten cases: four normal, two ambiguous, two out-of-scope, and two edge cases.",
      "Record the input, expected properties, and the source that should support each answer.",
      "Run the current product on all ten cases and save the raw outputs.",
      "Score each output on grounded, complete, cited, and safe.",
      "Fix one low-scoring case, rerun the full set, and compare which cases changed.",
      "Add any regressed case to a permanent regression list.",
    ],
  },
  exercise: exercise({
    id: "d36-test-aggregator",
    kind: "code",
    title: "Aggregate a test run into a report",
    language: "javascript",
    difficulty: 2,
    brief:
      "Write solve(results) that summarizes an array of test results. Each result has name, passed, and durationMs. Return an object with keys in exactly this order: total, passed, failed, passRate, slowest, status.",
    requirements: [
      "passRate is the integer percentage of passing tests, rounded to the nearest whole number.",
      "slowest is the name of the test with the largest durationMs, or null for an empty array.",
      "status is 'healthy' when all tests pass, 'attention' when passRate is at least 80 but not 100, and 'failing' otherwise.",
      "An empty array returns status 'empty' and is never reported as healthy.",
      "Return keys in the exact order: total, passed, failed, passRate, slowest, status.",
    ],
    starter:
      'function solve(results) {\n  const total = results.length;\n  // Handle the empty suite first, then count passes and find the slowest test.\n  // Build the object with keys in the required order.\n  return { total: 0, passed: 0, failed: 0, passRate: 0, slowest: null, status: "empty" };\n}\n',
    solution:
      'function solve(results) {\n  const total = results.length;\n  if (total === 0) {\n    return { total: 0, passed: 0, failed: 0, passRate: 0, slowest: null, status: "empty" };\n  }\n\n  let passed = 0;\n  let slowest = results[0];\n  for (const result of results) {\n    if (result.passed) passed += 1;\n    if (result.durationMs > slowest.durationMs) slowest = result;\n  }\n\n  const failed = total - passed;\n  const passRate = Math.round((passed / total) * 100);\n  let status = "failing";\n  if (passed === total) status = "healthy";\n  else if (passRate >= 80) status = "attention";\n\n  return { total, passed, failed, passRate, slowest: slowest.name, status };\n}\n',
    tests: [
      functionTest(
        "All tests pass",
        [
          [
            { name: "login", passed: true, durationMs: 120 },
            { name: "checkout", passed: true, durationMs: 480 },
            { name: "search", passed: true, durationMs: 300 },
          ],
        ],
        { total: 3, passed: 3, failed: 0, passRate: 100, slowest: "checkout", status: "healthy" },
      ),
      functionTest(
        "Eighty percent needs attention",
        [
          [
            { name: "a", passed: true, durationMs: 10 },
            { name: "b", passed: true, durationMs: 20 },
            { name: "c", passed: true, durationMs: 30 },
            { name: "d", passed: true, durationMs: 40 },
            { name: "e", passed: false, durationMs: 50 },
          ],
        ],
        { total: 5, passed: 4, failed: 1, passRate: 80, slowest: "e", status: "attention" },
      ),
      functionTest(
        "Failing suite",
        [
          [
            { name: "a", passed: true, durationMs: 10 },
            { name: "b", passed: false, durationMs: 20 },
            { name: "c", passed: false, durationMs: 30 },
            { name: "d", passed: false, durationMs: 40 },
          ],
        ],
        { total: 4, passed: 1, failed: 3, passRate: 25, slowest: "d", status: "failing" },
      ),
      functionTest("Empty suite is not healthy", [[]], {
        total: 0,
        passed: 0,
        failed: 0,
        passRate: 0,
        slowest: null,
        status: "empty",
      }),
    ],
    hints: [
      "Count passes with a loop or filter.",
      "Find the slowest test by starting with the first item and comparing durationMs.",
      "When two tests share the slowest duration, the first one wins because the comparison uses >.",
      "Build the returned object in the required key order so the JSON comparison matches.",
    ],
    edgeCases: [
      "An empty suite is not a healthy suite.",
      "A pass rate of exactly 80 is attention, not failing.",
      "A pass rate of 100 is healthy even if tests are slow.",
    ],
  }),
  quiz: [
    mcq(
      "d36-q1",
      "Test levels",
      "programming",
      "Which test is a unit test?",
      [
        "Submitting the signup form and checking the welcome screen",
        "Calling a price formatter with 1999 and checking the string",
        "Loading the API, database, and frontend together",
        "Tapping through onboarding on a phone",
      ],
      1,
      "A unit test isolates one function with a fixed input. Browser and full-stack runs test integration or end-to-end behavior.",
    ),
    mcq(
      "d36-q2",
      "Deterministic tests",
      "programming",
      "Which dependency makes a test least deterministic?",
      ["A fixed list of three numbers", "A live external model API", "A hard-coded expected string", "A function with two parameters"],
      1,
      "A live external call can succeed, fail, or return different text each run. Fixed inputs and outputs keep a test stable.",
    ),
    tf(
      "d36-q3",
      "Evaluation design",
      "ai",
      "A held-out evaluation set should remain unchanged while you tune a prompt.",
      true,
      "Editing the cases you report on makes the score optimistic. Hold some back until the end of an iteration.",
    ),
    predictq(
      "d36-q4",
      "Test arithmetic",
      "programming",
      "What does this program print?",
      "def score(found, total):\n    return round(found / total * 100)\n\nprint(score(3, 4))",
      "python",
      ["75"],
      "Three quarters is 0.75, times 100 is 75.0, and round produces 75.",
    ),
    fillq(
      "d36-q5",
      "Regression testing",
      "programming",
      "A test added to ensure a fixed bug never returns is called a ______ test.",
      ["regression"],
      "Regression tests lock in a behavior that was previously broken, making repeated failures visible.",
    ),
    mcq(
      "d36-q6",
      "LLM-as-judge",
      "ai",
      "Which practice most improves the reliability of an LLM judge?",
      [
        "Letting the judge invent a scale each run",
        "Calibrating against human labels and recording the version",
        "Always placing the preferred answer first",
        "Using the longest answer as the reference",
      ],
      1,
      "Calibration measures agreement with humans, and versioning makes the score reproducible. The other options add bias or remove consistency.",
    ),
    mcq(
      "d36-q7",
      "Integration testing",
      "backend",
      "What does an integration test check that a unit test usually does not?",
      [
        "A single arithmetic function",
        "An API route, validation, and database write working together",
        "The CSS font",
        "A variable name",
      ],
      1,
      "Integration tests exercise real boundaries between components. A unit test keeps those boundaries out.",
    ),
    tf(
      "d36-q8",
      "Test levels",
      "programming",
      "A test that calls a real database and a real external API is still a unit test.",
      false,
      "Those dependencies make it an integration test. A unit test isolates one piece and replaces external systems.",
    ),
  ],
  summary: [
    "Use many fast unit tests, fewer integration tests, and a few end-to-end journeys.",
    "Deterministic tests avoid live networks, clocks, and randomness.",
    "AI quality needs an evaluation set and rubric, not one impressive demo.",
    "LLM judges carry bias and drift, so calibrate with human labels and record versions.",
    "Rerun regression and evaluation cases after every prompt, model, or retrieval change.",
  ],
  cheatsheet: [
    { term: "Unit test", def: "Checks one small function in isolation." },
    { term: "Integration test", def: "Checks two or more real components together." },
    { term: "End-to-end test", def: "Drives a complete user journey." },
    { term: "Deterministic", def: "The same input always produces the same result." },
    { term: "Eval set", def: "A fixed collection of tasks used to measure AI quality." },
    { term: "Regression test", def: "A test that prevents a fixed bug from returning." },
  ],
  glossary: [
    { term: "Test pyramid", def: "A guideline with many unit tests, fewer integration tests, and few end-to-end tests." },
    { term: "Arrange, act, assert", def: "A test structure separating setup, the call under test, and the expected result." },
    { term: "Rubric", def: "Named dimensions and descriptions used to score an output consistently." },
    { term: "LLM-as-judge", def: "Using a model to score another model's output against a rubric." },
    { term: "Held-out set", def: "Cases kept out of tuning so the final score is less biased." },
    { term: "Flaky test", def: "A test that can pass or fail on unchanged code because of hidden variability." },
  ],
  resources: [
    {
      title: "Python — unittest",
      url: "https://docs.python.org/3/library/unittest.html",
      note: "Read the introduction and the assert methods table. Start with plain asserts, then move here when you need test discovery.",
    },
    {
      title: "pytest — Get Started",
      url: "https://docs.pytest.org/en/stable/getting-started.html",
      note: "Focus on test naming, assertions, and fixtures. Skip plugins and advanced parametrization on the first pass.",
    },
    {
      title: "OpenAI — Evaluations",
      url: "https://platform.openai.com/docs/guides/evals",
      note: "Use the dataset and grader concepts. Compare them with the rubric and held-out set described in this lesson.",
    },
  ],
  optionalChallenge:
    "Build a small evaluation runner that reads cases from a JSON file, calls your product, writes raw outputs, and prints a per-dimension score summary. Include one case that should be refused and label it clearly.",
};
