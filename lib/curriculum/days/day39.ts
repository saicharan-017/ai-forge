import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day39: Lesson = {
  day: 39,
  week: 8,
  title: "Monitoring, incidents, and your portfolio story",
  subtitle: "Observe the live product, respond when it breaks, and explain the work with evidence.",
  domains: ["product", "backend"],
  minutes: 120,
  objectives: [
    "Choose logs, metrics, and traces that answer real operational questions.",
    "Calculate error rate, latency, and token cost from raw events.",
    "Define actionable alerts and follow a calm incident response sequence.",
    "Write a case study and README that present evidence without exaggeration.",
    "Record a short demo and a clear portfolio narrative.",
  ],
  prerequisites: [
    "Day 38: a deployed product with a public URL",
    "Day 34: activation, retention, and cost as product metrics",
    "Week 5: an evaluation set that provides quality evidence",
  ],
  why: "Deployment is the start of learning, not the end. Monitoring tells you whether real requests succeed, how slow they feel, and what they cost. A case study turns that evidence into a story another person can understand, which is the difference between a private experiment and a portfolio-ready foundation.",
  analogy:
    "A live product is like a small shop. Logs are the diary of what happened. Metrics are the dashboard showing sales and waiting time. Alerts are the smoke detector. An incident review is the calm conversation after a fire drill. A case study is the sign in the window that explains what the shop does and how it improved.",
  simpler:
    "Monitoring means watching your app after launch. Logs record events, metrics summarize numbers, and alerts contact you when something is wrong. If the product breaks, restore service first, then review what happened. A portfolio case study explains the problem, your decisions, the evidence, and the limits.",
  telugu:
    "Monitoring అంటే app live అయిన తర్వాత అది ఎలా పని చేస్తుందో గమనించడం. Logs లో events, metrics లో error rate మరియు latency, alerts లో problem వచ్చినప్పుడు notification ఉంటాయి. Problem వస్తే మొదట service ను restore చేసి, తర్వాత కారణాన్ని review చేస్తాము. Portfolio case study లో problem, decisions, evidence, మరియు limitations రాస్తాము.",
  realProduct:
    "A deployed AI roadmap generator may log a generation event with status, duration, and token counts, but never the user's private goal text. A dashboard shows error rate and p95 latency by day. An alert fires when the error rate crosses a threshold, and a short postmortem records the cause and the next fix.",
  sections: [
    {
      id: "d39-s1",
      title: "Logs, metrics, and traces",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Logs** are timestamped records of individual events. A **structured log** is a JSON object with named fields such as event, status, duration_ms, and request_id, which is far easier to search than an unstructured sentence.\n\n**Metrics** are numbers aggregated over time: request count, error count, latency, active users, tokens used. They are cheap to store and good for dashboards and alerts. **Traces** follow one request across services, showing where time was spent.\n\nUse all three for different questions. A metric tells you that errors rose at 14:05. A log tells you which event failed and with what status. A trace tells you whether the delay came from the database, the model call, or your own code. Do not log secrets, full prompts, emails, or raw user documents. Log identifiers and metadata instead.",
        },
        {
          type: "diagram",
          id: "http-flow",
          caption:
            "A request id connects the interface, server, database, and model call into one traceable path.",
        },
        {
          type: "callout",
          tone: "info",
          title: "A useful log line",
          content:
            "Fields such as event, status, duration_ms, model, request_id, and token_count answer most operational questions without exposing private content. Keep messages short and consistent so searches work.",
        },
        {
          type: "check",
          question: mcq(
            "d39-c1",
            "Observability",
            "backend",
            "You need to know whether errors increased after a deploy. Which signal answers that fastest?",
            ["A metric of error count over time", "A screenshot of the home page", "The CSS file", "A list of all users"],
            0,
            "A time-series metric shows the change at a glance. Logs then help explain which requests failed and why.",
          ),
        },
      ],
    },
    {
      id: "d39-s2",
      title: "Error rate, latency, and token cost",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Error rate** is the number of failed requests divided by total requests, usually shown as a percentage. Decide what counts as a failure: a 500 response is a server error, while a 404 may be a normal missing page. Be explicit so the number means the same thing every day.\n\n**Latency** is how long a request takes. The average hides outliers, so teams also watch **percentiles**. A p95 latency of 1,800 ms means 95 percent of requests finished at or below that value. One slow model call can make a few users wait much longer than the average suggests.\n\n**Token cost** is usage multiplied by price. Track input and output tokens separately, and group by day, feature, and model. A cost dashboard prevents a small prompt change from quietly multiplying spend. Store counts and prices, not private prompt text.",
        },
        {
          type: "table",
          headers: ["Metric", "Formula or meaning", "Why it matters"],
          rows: [
            ["Error rate", "server errors / requests", "Shows whether users can complete work"],
            ["p95 latency", "95th percentile response time", "Captures the slow tail users remember"],
            ["Tokens per request", "input + output tokens", "Connects product usage to model cost"],
            ["Cost per success", "total model cost / successful requests", "Reveals expensive failure paths"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d39-c2",
            "Latency",
            "product",
            "A service reports average latency of 400 ms and p95 latency of 3,200 ms. What does this suggest?",
            [
              "Every request takes 400 ms",
              "Most requests are fast, but a slow tail affects some users",
              "The average is impossible",
              "Latency does not matter",
            ],
            1,
            "The average is pulled down by many fast requests. The high p95 shows a slow tail that a small share of users experience, often during model or database delays.",
          ),
        },
      ],
    },
    {
      id: "d39-s3",
      title: "Alerts and incident response",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **alert** should point to a symptom users feel and include a next action. \"Error rate above 5 percent for ten minutes on the generation endpoint\" is actionable. \"A log line appeared\" is noise. Alert on a small number of important conditions, or people will mute the channel.\n\nDefine **severity** by impact. A total outage is different from a cosmetic bug. A **runbook** lists the first checks, the rollback command, and who to contact. During an incident, restore service first, communicate briefly what users can expect, and keep a timeline of decisions.\n\nAfterward, write a **postmortem**: what happened, the impact, the root cause, how it was fixed, and which changes will prevent recurrence. Keep it blameless. The goal is a better system, not a guilty person. Track the action items so the same failure does not return.",
        },
        {
          type: "steps",
          items: [
            "Confirm the symptom with a metric, log, or direct request.",
            "Reduce harm: roll back, disable the feature, or apply the documented mitigation.",
            "Post a short status update with impact and next update time.",
            "Investigate with a timeline of changes, not guesses.",
            "Verify recovery with the same smoke tests users depend on.",
            "Write the postmortem and assign one owner to each action.",
          ],
        },
        {
          type: "check",
          question: mcq(
            "d39-c3",
            "Incident response",
            "product",
            "The main generation flow is failing for most users. What is the first priority?",
            [
              "Find the exact line of code before doing anything",
              "Restore service with a rollback or safe mitigation",
              "Rewrite the dashboard",
              "Ask users to wait indefinitely",
            ],
            1,
            "Reduce harm first. Investigation is easier and safer once users are no longer exposed to the failure.",
          ),
        },
      ],
    },
    {
      id: "d39-s4",
      title: "Case study, README, and demo",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **case study** is a short, evidence-based story: the problem, the intended user, the constraints, the key decisions, the evidence that it works, and the limitations. Name your evaluation set size, successful flows, or measured latency if you have real numbers. Never invent a statistic or imply guaranteed employment.\n\nA strong **README** helps a stranger run the project: what it does, a screenshot or demo link, architecture, setup, environment variables, tests, evaluation results, and known limitations. Keep secrets and private user data out of every screenshot and sample.\n\nA **demo** should take about two minutes. Show the problem, one complete success path, one failure or refusal path, and one piece of evidence such as an evaluation score. End with what you would improve next. Your **portfolio narrative** connects the project to the skills you practiced, using plain language instead of hype.",
        },
        {
          type: "table",
          headers: ["Section", "Question it answers", "Evidence to include"],
          rows: [
            ["Problem", "Who needed what, and why now?", "A concrete user scenario"],
            ["Decisions", "What trade-offs did you make?", "Two or three decisions with reasons"],
            ["Evidence", "How do you know it works?", "Test results and eval summary"],
            ["Limitations", "Where does it fail?", "Known gaps and refusal behavior"],
            ["Next step", "What would you improve first?", "One realistic, specific change"],
          ],
        },
        {
          type: "check",
          question: tf(
            "d39-c4",
            "Portfolio writing",
            "product",
            "A case study should include limitations and failure behavior, not only successes.",
            true,
            "Limitations show judgment and help a reader trust the evidence. A project that claims to work everywhere is less credible, not more.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Summarize error rate and average latency",
      language: "python",
      code:
        'requests = [\n    {"status": 200, "latency_ms": 120},\n    {"status": 500, "latency_ms": 300},\n    {"status": 200, "latency_ms": 200},\n    {"status": 200, "latency_ms": 160},\n]\n\nerrors = sum(1 for r in requests if r["status"] >= 500)\ntotal_ms = sum(r["latency_ms"] for r in requests)\n\nprint(f"Requests: {len(requests)}")\nprint(f"Errors: {errors}")\nprint(f"Error rate: {errors / len(requests) * 100:.1f}%")\nprint(f"Average latency: {total_ms / len(requests):.0f} ms")',
      output: "Requests: 4\nErrors: 1\nError rate: 25.0%\nAverage latency: 195 ms",
      walkthrough: [
        "Only status codes at or above 500 count as server errors in this policy.",
        "The percentage is calculated from counts, not estimated from a sample.",
        "Average latency is the total divided by the number of requests.",
        "An average alone hides the slow tail, so a production dashboard should also show a percentile.",
      ],
    },
    {
      title: "A structured log without private content",
      language: "python",
      code:
        'import json\n\ndef log_generation(request_id, status, duration_ms, tokens):\n    record = {\n        "event": "roadmap.generate",\n        "request_id": request_id,\n        "status": status,\n        "duration_ms": duration_ms,\n        "tokens": tokens,\n    }\n    print(json.dumps(record))\n\nlog_generation("req_1042", 200, 1840, 612)',
      output: '{"event": "roadmap.generate", "request_id": "req_1042", "status": 200, "duration_ms": 1840, "tokens": 612}',
      walkthrough: [
        "Each field has a stable name, so a log search can filter by status or event.",
        "The request id connects this event to the rest of the request path.",
        "Token count supports cost analysis without storing the prompt.",
        "No email, goal text, or document content is present, which keeps the log safer to retain.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Alerting on every individual error.",
      why: "Normal products produce some errors. Constant alerts create fatigue, and real incidents get ignored.",
      fix: "Alert on sustained rates or critical user journeys, and route low-priority events to a daily review.",
    },
    {
      mistake: "Logging the full prompt and model response for convenience.",
      why: "Prompts often contain private user text. Logs are copied, retained, and visible to more people than the database.",
      fix: "Log metadata, identifiers, status, and token counts. Redact anything private before it reaches a log.",
    },
    {
      mistake: "Writing a portfolio case study with invented numbers.",
      why: "Fabricated metrics destroy trust and cannot be defended in a conversation.",
      fix: "Report only measured results. If you have no users yet, say so and show test coverage, evaluation cases, or a measured local benchmark you actually ran.",
    },
  ],
  guidedPractice: {
    title: "Add monitoring and a case study to your capstone",
    steps: [
      "Add one structured log line for generation success and one for failure, with no private content.",
      "Record latency and token counts for ten real or simulated requests.",
      "Calculate error rate, average latency, and p95 latency from the recorded events.",
      "Create a small dashboard or a written metrics summary with the formulas shown.",
      "Write one alert rule for a sustained error rate and one for a slow p95.",
      "Draft a one-page case study with problem, decisions, evidence, limitations, and next step.",
      "Record a two-minute demo that includes one success path and one refusal or failure path.",
    ],
  },
  exercise: exercise({
    id: "d39-telemetry-report",
    kind: "code",
    title: "Summarize telemetry into a report",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(events) that returns a five-line report from request events. Each event has status and latencyMs. Count status codes of 500 or higher as errors and round the average latency half up.",
    requirements: [
      "Return exactly five lines: Requests, Errors, Error rate, Average latency, and Slowest.",
      "Error rate is errors divided by requests, formatted with one decimal place and a percent sign.",
      "Average latency is the mean rounded half up to a whole number, followed by ' ms'.",
      "Slowest is the largest latency followed by ' ms', or 'none' when there are no events.",
      "An empty list returns zeros, 0.0%, 0 ms, and none without dividing by zero.",
    ],
    starter:
      'def solve(events):\n    if not events:\n        return "Requests: 0\\nErrors: 0\\nError rate: 0.0%\\nAverage latency: 0 ms\\nSlowest: none"\n    # Count server errors, total latency, and the slowest request.\n    return ""\n',
    solution:
      'def solve(events):\n    total = len(events)\n    if total == 0:\n        return "Requests: 0\\nErrors: 0\\nError rate: 0.0%\\nAverage latency: 0 ms\\nSlowest: none"\n\n    errors = sum(1 for event in events if event["status"] >= 500)\n    total_latency = sum(event["latencyMs"] for event in events)\n    slowest = max(event["latencyMs"] for event in events)\n    error_rate = errors / total * 100\n    average = int(total_latency / total + 0.5)\n\n    return (\n        f"Requests: {total}\\n"\n        f"Errors: {errors}\\n"\n        f"Error rate: {error_rate:.1f}%\\n"\n        f"Average latency: {average} ms\\n"\n        f"Slowest: {slowest} ms"\n    )\n',
    tests: [
      functionTest(
        "Mixed traffic",
        [
          [
            {"status": 200, "latencyMs": 120},
            {"status": 500, "latencyMs": 300},
            {"status": 200, "latencyMs": 180},
            {"status": 404, "latencyMs": 160},
          ],
        ],
        "Requests: 4\nErrors: 1\nError rate: 25.0%\nAverage latency: 190 ms\nSlowest: 300 ms",
      ),
      functionTest(
        "Healthy traffic",
        [
          [
            {"status": 200, "latencyMs": 100},
            {"status": 201, "latencyMs": 140},
          ],
        ],
        "Requests: 2\nErrors: 0\nError rate: 0.0%\nAverage latency: 120 ms\nSlowest: 140 ms",
      ),
      functionTest(
        "All failing",
        [
          [
            {"status": 500, "latencyMs": 100},
            {"status": 503, "latencyMs": 300},
            {"status": 502, "latencyMs": 200},
          ],
        ],
        "Requests: 3\nErrors: 3\nError rate: 100.0%\nAverage latency: 200 ms\nSlowest: 300 ms",
      ),
      functionTest("No traffic", [[]], "Requests: 0\nErrors: 0\nError rate: 0.0%\nAverage latency: 0 ms\nSlowest: none"),
    ],
    hints: [
      "A 404 is a client error, not a server error, so it is not counted here.",
      "Use sum with a generator to count events whose status is at least 500.",
      "int(value + 0.5) rounds a non-negative number half up.",
      "Format the report as one string with newline characters between lines.",
    ],
    edgeCases: [
      "Empty events must not divide by zero.",
      "A 500 is an error; a 404 is not.",
      "Average latency 190 is exact; the half-up rule matters for .5 values.",
      "The slowest line still includes ' ms'.",
    ],
  }),
  quiz: [
    mcq(
      "d39-q1",
      "Observability",
      "backend",
      "Which item is a metric rather than a log?",
      [
        "A JSON record of one failed request",
        "The count of failed requests per hour",
        "A full stack trace",
        "A user's written feedback",
      ],
      1,
      "A metric is an aggregated number over time. A single event record is a log; a trace follows one request path.",
    ),
    tf(
      "d39-q2",
      "Alerting",
      "backend",
      "Alerting on every single error is a good default for a small product.",
      false,
      "Some errors are normal. Alert on sustained rates or critical journeys so the alert remains meaningful.",
    ),
    mcq(
      "d39-q3",
      "Latency",
      "product",
      "What does a p95 latency of 1,800 ms mean?",
      [
        "Every request takes exactly 1,800 ms",
        "95 percent of requests finished at or below 1,800 ms",
        "Five percent of requests took no time",
        "The average is 1,800 ms",
      ],
      1,
      "The 95th percentile is a value below which most requests fall. It highlights the slow tail without claiming every request is that slow.",
    ),
    predictq(
      "d39-q4",
      "Metrics arithmetic",
      "backend",
      "What does this program print?",
      "latencies = [100, 200, 300, 400]\nprint(sum(latencies) // len(latencies))",
      "python",
      ["250"],
      "The sum is 1000 and there are four values, so integer division gives 250.",
    ),
    fillq(
      "d39-q5",
      "Incident review",
      "product",
      "A blameless written review of an incident, including cause and follow-up actions, is called a ______.",
      ["postmortem", "post-mortem"],
      "A postmortem records what happened and what will change. It focuses on systems and actions, not blame.",
    ),
    mcq(
      "d39-q6",
      "Token cost",
      "ai",
      "Which dashboard grouping best reveals an unexpected model cost increase?",
      [
        "Total tokens and cost by day, feature, and model",
        "A screenshot of the login page",
        "The number of CSS files",
        "The age of the repository",
      ],
      0,
      "Grouping by day, feature, and model shows where spend changed. A single total hides the source of the increase.",
    ),
    mcq(
      "d39-q7",
      "Portfolio",
      "product",
      "Which sentence is the strongest portfolio evidence?",
      [
        "The app is perfect and works for everyone",
        "The evaluation set has 10 cases; 8 passed grounding, and the refusal case now passes after a prompt fix",
        "Thousands of users love it",
        "The code is written in JavaScript",
      ],
      1,
      "Specific, measured evidence with a known sample is credible. Vague praise and invented user counts are not.",
    ),
    tf(
      "d39-q8",
      "Privacy",
      "backend",
      "Logging full prompts that contain user emails is a safe default for debugging.",
      false,
      "Prompts can contain private data. Log metadata and identifiers, redact private values, and minimize retention.",
    ),
  ],
  summary: [
    "Logs explain individual events, metrics show trends, and traces reveal where time went.",
    "Calculate error rate, latency percentiles, and token cost from recorded events.",
    "Alert on symptoms users feel, with a documented first action.",
    "Restore service before deep investigation, then write a blameless postmortem.",
    "A credible case study uses measured evidence and states its limitations.",
  ],
  cheatsheet: [
    { term: "Structured log", def: "A log record with named fields, usually JSON." },
    { term: "Metric", def: "A number aggregated over time, such as error count." },
    { term: "Trace", def: "A record of one request's path across services." },
    { term: "p95", def: "The value below which 95 percent of observations fall." },
    { term: "Postmortem", def: "A blameless review of an incident and its follow-up actions." },
    { term: "Runbook", def: "Documented first checks and recovery steps for an alert." },
  ],
  glossary: [
    { term: "Observability", def: "The ability to understand a system's internal state from its outputs." },
    { term: "Error rate", def: "Failed requests divided by total requests, usually as a percentage." },
    { term: "Token cost", def: "Model usage multiplied by the price per input and output token." },
    { term: "Incident", def: "An event that degrades a service users depend on." },
    { term: "Case study", def: "A concise, evidence-based account of a product's problem, decisions, and results." },
    { term: "Smoke test", def: "A short check of critical paths after a release or recovery." },
  ],
  resources: [
    {
      title: "Google SRE — Monitoring Distributed Systems",
      url: "https://sre.google/sre-book/monitoring-distributed-systems/",
      note: "Read the sections on symptoms versus causes and the four golden signals. Skip the organization-specific details.",
    },
    {
      title: "OpenTelemetry — Documentation",
      url: "https://opentelemetry.io/docs/",
      note: "Use the concepts overview to understand logs, metrics, and traces. You do not need to install a full collector for this course.",
    },
    {
      title: "GitHub — About READMEs",
      url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
      note: "Use the structure guidance, then adapt it to the case-study sections in this lesson.",
    },
  ],
  optionalChallenge:
    "Create a one-page operations note for your capstone: the three metrics you watch, the alert thresholds you chose, the first five minutes of an incident, the rollback command, and the location of the postmortem template.",
};
