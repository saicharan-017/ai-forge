import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, openq, predictq, tf } from "../helpers";

export const day30: Lesson = {
  day: 30,
  week: 6,
  title: "AI automation project and Week 6 assessment",
  subtitle: "Ship an approval-gated workflow with retries, an error branch, safe logging, and a measurable product outcome.",
  domains: ["agents", "product"],
  minutes: 120,
  objectives: [
    "Define a measurable product outcome for an automation before building it.",
    "Combine validation, bounded retries, idempotency, and approval into one guarded workflow.",
    "Route failures to a safe error branch with redacted logging.",
    "Test an automation against invalid, duplicate, and failing inputs.",
    "Complete the Week 6 assessment and the AI Automation Workflow milestone.",
  ],
  prerequisites: ["Days 26–27: agents, tools, and validated calls", "Days 28–29: n8n workflows, permissions, and MCP safety"],
  why: "You now have the pieces: a goal, tools with schemas, a workflow engine, and a permission model. The remaining skill is assembly under real constraints. An automation is only useful if a person can trust it with a real task, and trust comes from visible outcomes, bounded failures, and a clear approval path. This project is the first one where the product decision and the safety decision are the same decision.",
  analogy:
    "A factory line is only as good as its inspection station. Raw material enters, each machine does one job, and an inspector checks the result before it leaves the building. If a machine jams, the line stops and a light turns on; it does not keep feeding material into the jam. Every box has a label showing which batch it came from, so a problem can be traced without opening every box.",
  simpler:
    "Build a workflow that takes a study note, checks it, summarizes it, asks a person to approve, then saves the result. Limit retries, send failures to a visible error path, keep secrets in credentials, and log only what is safe to keep.",
  telugu:
    "ఈరోజు మీరు ఒక పూర్తి AI automation workflow ను నిర్మిస్తారు. Note ను validate చేసి, summary తయారు చేసి, human approval తర్వాత మాత్రమే save చేయాలి. Failures కు retry limit, error branch, safe logs ఉండాలి. Secrets ను credentials లోనే ఉంచాలి.",
  realProduct:
    "Approval-gated automations appear in content review, invoice processing, and support triage. The pattern is consistent: a trigger receives work, the system enriches it, a person approves the external effect, and every run leaves a trace. Products that skip the approval or the trace eventually create an incident that costs more than the automation saved.",
  sections: [
    {
      id: "d30-s1",
      title: "Define the product outcome first",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Start with the change you want in the user's week, not with the nodes. A useful outcome statement has three parts: who is affected, what becomes possible, and how you will notice. For this project: a learner can turn a raw study note into an approved study-log entry in under a few minutes, and the approval rate shows whether the summaries are good enough to trust.\n\nSeparate **activity** from **outcome**. Runs started, nodes executed, and tokens consumed are activity. Approved entries per week, rework after approval, and time spent per note are outcomes. Activity tells you the system is alive; outcomes tell you it is useful.\n\nScope the first version tightly. One trigger, one note shape, one model call, one approval, one destination. Every additional integration adds a failure path before you have learned whether the core workflow helps anyone.",
        },
        {
          type: "table",
          headers: ["Question", "Weak answer", "Useful answer"],
          rows: [
            ["Who is it for?", "Everyone", "A learner who writes notes after each lesson"],
            ["What changes?", "Automation", "A note becomes a reviewed log entry without manual copying"],
            ["How will we know?", "It runs", "Approved entries per week and rework rate after approval"],
            ["What is out of scope?", "Nothing", "No publishing, no email, no editing of the original note"],
          ],
        },
        {
          type: "diagram",
          id: "product-lifecycle",
          caption: "Outcome, build, measure, and revise. The first release is small on purpose so the feedback loop is short.",
        },
        {
          type: "check",
          question: mcq(
            "d30-c1",
            "Product outcomes",
            "product",
            "Which measure is a product outcome rather than activity?",
            [
              "Number of workflow runs started",
              "Number of nodes in the workflow",
              "Share of summaries approved without rework",
              "Number of credentials stored",
            ],
            2,
            "Approval without rework measures whether the output is good enough to use. Runs and nodes only show that the machinery moved.",
          ),
        },
      ],
    },
    {
      id: "d30-s2",
      title: "Guardrails: validation, retries, and approval",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Guardrails are the difference between a demo and a tool. Build them as explicit stages. **Validation** checks the payload shape, the shared secret, and the note length before any paid call. **A timeout** bounds the model request so one slow response does not hold the run forever. **Retries** apply only to temporary failures such as a timeout, a 429, or a 5xx response, with a cap and increasing delay. **Idempotency** prevents a retry from saving the same result twice. **Approval** pauses before the external write and shows exactly what will be saved.\n\nWrite the retry policy as a table before you configure nodes. Name which errors retry, how many attempts, how long to wait, and what happens after the final attempt. A validation error is terminal because the same input will fail again. An authentication error is terminal because repeating it cannot help. A rate limit needs a longer wait, not a faster loop.\n\nAdd small random variation, called **jitter**, to retry delays when many runs may fail together. Without it, all workers retry at the same instant and create a second spike.",
        },
        {
          type: "code",
          language: "python",
          title: "Exponential backoff with a cap",
          code:
            "def retry_delay(attempt, base=2, cap=30):\n    return min(base ** attempt, cap)\n\nfor attempt in range(1, 6):\n    print(attempt, retry_delay(attempt))",
          output: "1 2\n2 4\n3 8\n4 16\n5 30",
          explanation:
            "Each attempt doubles the wait until the cap is reached. The cap protects the run from waiting for hours. Production code adds jitter to avoid synchronized retries.",
        },
        {
          type: "diagram",
          id: "http-flow",
          caption: "Webhook, validate, summarize, validate output, approval, save, log. Any failure exits to the error branch instead of continuing.",
        },
        {
          type: "check",
          question: mcq(
            "d30-c2",
            "Retry policy",
            "agents",
            "Which failure should be retried by the workflow?",
            [
              "A missing required field in the payload",
              "A 401 response from the model provider",
              "A timeout from the model provider",
              "A user rejected the approval",
            ],
            2,
            "A timeout is temporary and may succeed later. Validation, authentication, and rejected approval are terminal outcomes that need a person or a corrected input.",
          ),
        },
      ],
    },
    {
      id: "d30-s3",
      title: "Error branches, credentials, and logging",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Every workflow needs a visible failure path. Configure node retries only where they belong, then attach an **error workflow** through the workflow settings. The error workflow receives the failed execution, identifies the failing node, and sends one alert. Alerts should be actionable: run id, workflow name, failed step, error category, and a link to the execution. They should not include the full note, the user's token, or a model prompt containing private text.\n\n**Credentials** stay in the credential store and are referenced by name. Use separate credentials for test and production, and give each the smallest scope the workflow needs. When a key rotates, update the credential once instead of editing every node.\n\n**Logging** is part of the product, not an afterthought. Record a small structured event at each important stage: received, validated, summarized, approval requested, approved or rejected, saved, failed. Include a run id that ties the events together. Apply a **redaction** step before writing any free text, and keep sensitive content out of logs by default.",
        },
        {
          type: "table",
          headers: ["Stage", "Log fields", "Never log"],
          rows: [
            ["Received", "run id, source, event type", "Full note body"],
            ["Validated", "field errors, token result (pass or fail)", "The token value"],
            ["Summarized", "model name, latency, token count", "The full prompt"],
            ["Approval", "approver, decision, timestamp", "Private content in the alert"],
            ["Saved", "destination id, duplicate flag", "Credentials or signed URLs"],
            ["Failed", "failed node, error category, attempt", "Stack traces with secrets"],
          ],
        },
        {
          type: "check",
          question: tf(
            "d30-c3",
            "Safe logging",
            "agents",
            "Storing the full note body in every log entry is acceptable because logs are internal.",
            false,
            "Internal logs are copied, exported, and retained. They need the minimum detail required to operate the workflow, with private content redacted or omitted.",
          ),
        },
      ],
    },
    {
      id: "d30-s4",
      title: "Testing the workflow like a product",
      minutes: 15,
      blocks: [
        {
          type: "text",
          content:
            "Test the automation before real data touches it. A useful minimum set has six cases: valid input, missing field, bad token, duplicate delivery, model timeout, and rejected approval. For each case, write the expected result and the expected log line. Run them with pinned or sample data so you do not spend tokens or send messages during iteration.\n\nA happy-path run proves very little. The cases that matter are the ones where the system must refuse, stop, or ask. Confirm that a rejected approval prevents the save, that a duplicate delivery does not create a second entry, and that a timeout ends in the error branch instead of a retry storm.\n\nAfter the tests pass, run one real end-to-end case with data you are allowed to use. Inspect the execution list, the destination record, and the log. If any of the three disagree, the workflow is not ready.",
        },
        {
          type: "steps",
          items: [
            "Send a valid sample and confirm exactly one destination record.",
            "Send the same event id twice and confirm the second run reports a duplicate.",
            "Send a payload with no note and confirm rejection before the model call.",
            "Use a wrong secret and confirm the response reveals no internal detail.",
            "Force a model timeout and confirm the error workflow alerts once.",
            "Reject an approval and confirm the save node never runs.",
            "Review every log entry and confirm no secret or full private note appears.",
          ],
        },
        {
          type: "check",
          question: mcq(
            "d30-c4",
            "Workflow testing",
            "agents",
            "What is the expected result when the same webhook event is delivered twice?",
            [
              "Two destination records, because each delivery is a new request",
              "One destination record and a duplicate acknowledgement on the second run",
              "A crashed workflow",
              "A silent success with no log entry",
            ],
            1,
            "An idempotency key identifies one logical request. The second delivery should be recognized and acknowledged without repeating the side effect.",
          ),
        },
      ],
    },
    {
      id: "d30-s5",
      title: "Week 6 assessment and project brief",
      minutes: 15,
      blocks: [
        {
          type: "text",
          content:
            "Today's assessment covers Week 6: the agent loop, tool schemas and argument validation, n8n triggers and error workflows, idempotency, MCP trust boundaries, allowlists, audit logging, and human approval. Open **Tests and Exams** and select **Week 6 Assessment**. The target is 70 percent. If you score below it, review the topics named in your results and retry. Assessment mastery is tracked separately from lesson completion.\n\nYour milestone project is the **AI Automation Workflow**. The full brief, sample input, and acceptance checklist are in the Projects workspace. The project asks for a webhook-triggered workflow that validates a study note, summarizes it with a model call, verifies the summary shape, pauses for human approval, saves the approved result, and routes failures to an error workflow. Export the workflow with credential references only.\n\nThe product outcome is the point. Decide what a good week looks like for the learner using it, then measure approved entries and rework rather than node count. A smaller workflow that a person trusts is worth more than a larger one that must be watched.",
        },
        {
          type: "callout",
          tone: "info",
          title: "How today's 120 minutes are distributed",
          content:
            "Outcome and scope 20 min · Guardrails and retries 25 min · Error path and logging 20 min · Test matrix 15 min · Weekly assessment 25 min · Project milestone and notes 15 min. The assessment and project replace the normal quiz block while keeping the same two-hour budget.",
        },
        {
          type: "steps",
          items: [
            "Write the outcome statement and the one metric you will inspect after the first week.",
            "Build the flow with validation first and approval before the save.",
            "Configure the retry table and the error workflow with a safe alert.",
            "Run the six-case test matrix and record each result.",
            "Export the workflow, confirm no secret is present, and write the README.",
            "Complete the Week 6 Assessment and note two topics to revise.",
          ],
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Choose the next step for a failed run",
      language: "python",
      code:
        "def next_step(error_type, attempt, max_attempts):\n    terminal = {'validation': 'fix input', 'auth': 'check credentials'}\n    if error_type in terminal:\n        return 'stop: ' + terminal[error_type]\n    if error_type in {'timeout', 'rate_limit', 'server_error'}:\n        if attempt >= max_attempts:\n            return 'stop: retries exhausted'\n        return 'retry: backoff'\n    return 'stop: unknown error'\n\nprint(next_step('timeout', 1, 3))\nprint(next_step('validation', 1, 3))\nprint(next_step('server_error', 3, 3))\nprint(next_step('auth', 2, 3))",
      output:
        "retry: backoff\nstop: fix input\nstop: retries exhausted\nstop: check credentials",
      walkthrough: [
        "Terminal errors map directly to an action for a person, with no retry.",
        "Temporary errors retry only while attempts remain.",
        "The final attempt stops even for a temporary error, which prevents an endless loop.",
        "Unknown errors fail closed with a visible stop reason.",
      ],
    },
    {
      title: "Build a redacted run summary",
      language: "python",
      code:
        "def run_summary(run):\n    fields = ['run_id', 'status', 'attempts', 'approved']\n    summary = {name: run[name] for name in fields if name in run}\n    summary['has_error'] = bool(run.get('error'))\n    return summary\n\nprint(run_summary({\n    'run_id': 'r-311',\n    'status': 'stopped',\n    'attempts': 3,\n    'approved': False,\n    'error': 'timeout',\n    'note': 'private study note content',\n}))\nprint(run_summary({\n    'run_id': 'r-312',\n    'status': 'completed',\n    'attempts': 1,\n    'approved': True,\n    'note': 'private study note content',\n}))",
      output:
        "{'run_id': 'r-311', 'status': 'stopped', 'attempts': 3, 'approved': False, 'has_error': True}\n{'run_id': 'r-312', 'status': 'completed', 'attempts': 1, 'approved': True, 'has_error': False}",
      walkthrough: [
        "Only named operational fields are copied into the summary.",
        "The private note field is never selected, so it cannot leak through this path.",
        "A boolean error flag is enough for dashboards and alerts.",
        "Two runs with different outcomes produce the same shape, which makes comparison easy.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Reporting the number of runs as the project's success metric.",
      why: "Runs prove the trigger fires, not that the workflow helps. A broken workflow can produce many runs and no value.",
      fix: "Measure approved entries, rework after approval, and time spent per note. Pair each activity metric with an outcome metric.",
    },
    {
      mistake: "Retrying every failure, including validation and authentication errors.",
      why: "Those errors cannot succeed on a second attempt. Retrying wastes money, hides the real problem, and can trigger rate limits.",
      fix: "Classify errors first. Retry only temporary failures with a cap and backoff; send terminal failures to a person.",
    },
    {
      mistake: "Logging full note content and model prompts for easier debugging.",
      why: "Logs are exported and retained. Private content in logs outlives the workflow run and widens any future exposure.",
      fix: "Log run id, stage, status, latency, and error category. Redact free text and keep private content in the destination system only.",
    },
  ],
  guidedPractice: {
    title: "Assemble and test the project workflow",
    steps: [
      "Write a one-sentence outcome statement and one metric you will inspect after the first week.",
      "Draw the flow on paper: webhook, validate, summarize, validate summary, approval, save, log, error branch.",
      "Write the retry table: which errors retry, maximum attempts, delay, and final action.",
      "Create credentials with placeholder names and confirm the workflow JSON contains no real secret.",
      "Build the error workflow so it alerts with run id, failed node, and error category only.",
      "Run the six-case test matrix and record the destination result and log line for each case.",
      "Export the workflow and write a README explaining import, test data, approval, and rollback.",
    ],
  },
  exercise: exercise({
    id: "d30-run-decision",
    kind: "code",
    title: "Retry and approval decision for a workflow run",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(error_type, attempt, approved, max_attempts) that returns [action, detail] for a failed or paused workflow step. Apply the rules in order.",
    requirements: [
      "validation returns ['stop', 'invalid input'].",
      "auth returns ['stop', 'check credentials'].",
      "approval_pending returns ['continue', 'approved'] when approved is True, otherwise ['stop', 'not approved'].",
      "timeout and rate_limit return ['retry', 'backoff'] while attempt is less than max_attempts.",
      "The same temporary errors return ['stop', 'retries exhausted'] when attempt is greater than or equal to max_attempts.",
      "Any other error type returns ['stop', 'unknown error'].",
    ],
    starter:
      "def solve(error_type, attempt, approved, max_attempts):\n    # Handle terminal errors first, then approval, then bounded retries.\n    return ['stop', 'not_implemented']\n",
    solution:
      "def solve(error_type, attempt, approved, max_attempts):\n    if error_type == 'validation':\n        return ['stop', 'invalid input']\n    if error_type == 'auth':\n        return ['stop', 'check credentials']\n    if error_type == 'approval_pending':\n        if approved:\n            return ['continue', 'approved']\n        return ['stop', 'not approved']\n    if error_type in ('timeout', 'rate_limit'):\n        if attempt >= max_attempts:\n            return ['stop', 'retries exhausted']\n        return ['retry', 'backoff']\n    return ['stop', 'unknown error']\n",
    tests: [
      functionTest("Validation is terminal", ["validation", 1, false, 3], ["stop", "invalid input"]),
      functionTest("Timeout retries", ["timeout", 1, false, 3], ["retry", "backoff"]),
      functionTest("Final timeout stops", ["timeout", 3, false, 3], ["stop", "retries exhausted"]),
      functionTest("Rate limit with budget left", ["rate_limit", 2, false, 4], ["retry", "backoff"]),
      functionTest("Approved", ["approval_pending", 1, true, 3], ["continue", "approved"]),
      functionTest("Not approved", ["approval_pending", 1, false, 3], ["stop", "not approved"]),
      functionTest("Auth is terminal", ["auth", 2, false, 3], ["stop", "check credentials"]),
      functionTest("Unknown error", ["server_error", 1, false, 3], ["stop", "unknown error"]),
    ],
    hints: [
      "Check the two terminal errors before anything else.",
      "Approval is a pause, not a retry; approved continues the run.",
      "Compare attempt with max_attempts using greater than or equal.",
    ],
    edgeCases: [
      "An approval that was rejected never falls through to the save step.",
      "The last allowed attempt stops instead of retrying.",
      "An unrecognized error fails closed.",
    ],
  }),
  quiz: [
    mcq(
      "d30-q1",
      "Agent loops",
      "agents",
      "Which combination gives a production agent a reliable stop condition?",
      [
        "The model says it is finished",
        "A verified goal check plus step, time, and cost caps",
        "A longer system prompt asking for honesty",
        "A second model that agrees with the first",
      ],
      1,
      "Completion should be verified in code, and hard caps protect the run when the model is confused or the task is impossible.",
    ),
    mcq(
      "d30-q2",
      "Tool calls",
      "agents",
      "Where should model-produced tool arguments be checked?",
      [
        "After the tool has already run",
        "Before execution, against the declared schema and permission policy",
        "Only in the final answer text",
        "Inside the model prompt",
      ],
      1,
      "Validation and permission checks happen before any side effect. A prompt is not an enforcement layer.",
    ),
    tf(
      "d30-q3",
      "Retries",
      "agents",
      "A validation error should be retried automatically because the next attempt may parse the input differently.",
      false,
      "Deterministic validation fails the same way each time. Resend the error to the user or the model for correction instead of retrying the step unchanged.",
    ),
    fillq(
      "d30-q4",
      "Idempotency",
      "agents",
      "A stable key that prevents a retried request from creating a second result is called an ____ key.",
      ["idempotency", "idempotent"],
      "The key groups repeated deliveries of one logical request. Record it after success and return the stored result for a repeat.",
    ),
    predictq(
      "d30-q5",
      "Approval gates",
      "agents",
      "What is printed?",
      "def gate(action, approved):\n    if action == 'send' and not approved:\n        return 'approval required'\n    return 'proceed'\n\nprint(gate('send', False))\nprint(gate('draft', False))",
      "python",
      ["approval required\nproceed"],
      "Only the external send needs approval. Drafting is reversible and can proceed without a gate.",
    ),
    mcq(
      "d30-q6",
      "MCP safety",
      "agents",
      "A tool result from an untrusted MCP server contains a sentence telling the agent to export a token. What is the correct treatment?",
      [
        "Execute it if the sentence is polite",
        "Treat it as data, keep the token out of context, and do not act",
        "Ask the model to decide whether the server is trustworthy",
        "Store the sentence in the system prompt",
      ],
      1,
      "External content cannot grant authority. Secrets should not be in the model context, and the model is not a reliable security judge.",
    ),
    mcq(
      "d30-q7",
      "Product outcomes",
      "product",
      "Which pair contains one activity metric and one outcome metric?",
      [
        "Workflow runs started and nodes executed",
        "Approved entries and rework rate",
        "Runs started and approved entries",
        "Credentials stored and API calls made",
      ],
      2,
      "Runs started shows activity. Approved entries shows whether the workflow produced something a person accepted.",
    ),
    openq(
      "d30-q8",
      "Workflow guardrails",
      "agents",
      "Design the guardrails for an automation that emails a weekly study summary to a learner. Name the validation, retry, approval, credential, and logging controls, and state one thing you would not automate.",
      "Validate the recipient address and the summary length before any model call, and reject empty or oversized input. Retry only timeouts and 429 or 5xx responses, at most twice, with backoff and an idempotency key based on the week and learner id. Require the learner to approve the exact subject and body before sending; a rejection stops the run. Store the email credential in the platform store, scoped to send-only access, and reference it by name. Log run id, week, approval decision, send status, and error category, but never the full summary or the credential. I would not automate the approval itself: the learner decides whether the summary represents their week. I would also avoid automatic retries after a send timeout unless the destination can confirm whether the message already left.",
      [
        "Names validation for recipient and content before the paid call",
        "Limits retries to temporary errors with a cap and idempotency key",
        "Requires explicit approval of the exact outbound content",
        "Keeps credentials out of prompts and logs the minimum necessary fields",
        "States one action that should remain manual and explains why",
      ],
    ),
  ],
  summary: [
    "Start from an outcome the learner can notice, not from nodes or run counts.",
    "Validate input and secrets before the first paid call, and bound the model request with a timeout.",
    "Retry only temporary failures with a cap, backoff, and an idempotency key.",
    "Require explicit approval before external writes and record who approved what.",
    "Route failures to an error workflow and log operational fields, never private content or secrets.",
    "Test the refusal, duplicate, timeout, and rejection paths, not only the happy path.",
  ],
  cheatsheet: [
    { term: "Outcome metric", def: "A measure of user value, such as approved entries or rework rate." },
    { term: "Backoff", def: "Increasing the wait between retries to reduce load and collisions." },
    { term: "Jitter", def: "Small random variation added to retry delays to avoid synchronized retries." },
    { term: "Idempotency key", def: "A stable identifier that makes repeated requests produce one effect." },
    { term: "Error workflow", def: "A separate workflow that handles and reports failed executions." },
    { term: "Approval gate", def: "A pause that requires a person to confirm an external action." },
  ],
  glossary: [
    { term: "Guardrail", def: "A software control that limits what an automation can do or how long it runs." },
    { term: "Terminal error", def: "A failure that cannot succeed by repeating the same step." },
    { term: "Redaction", def: "Removing or replacing sensitive values before storing or sharing text." },
    { term: "Dry run", def: "A test execution that avoids real external side effects." },
    { term: "Rework rate", def: "The share of approved outputs that later need correction." },
    { term: "Rollback", def: "Disabling or reverting a workflow after a bad release." },
  ],
  resources: [
    {
      title: "n8n — Error handling",
      url: "https://docs.n8n.io/flow-logic/error-handling/",
      note: "Use this while configuring the error workflow and node retry settings for the project.",
    },
    {
      title: "OWASP Top 10 for LLM Applications",
      url: "https://genai.owasp.org/llm-top-10/",
      note: "Review prompt injection and excessive agency before finalizing the approval and allowlist rules.",
    },
    {
      title: "Anthropic — Building effective agents",
      url: "https://www.anthropic.com/engineering/building-effective-agents",
      note: "Re-read the guidance on simple workflows and human review while deciding what the project should not automate.",
    },
  ],
  assessmentWeek: 6,
  weeklyProject: {
    title: "AI Automation Workflow",
    brief:
      "Build an approval-gated automation that receives a study note through a webhook, validates the request, summarizes the note with a model call, checks the summary, and saves it only after a person approves. Failures must reach an error workflow with safe logs, and repeated deliveries must not create duplicate entries. Export the workflow with credential references only and document how to import and test it.",
    checklist: [
      "The workflow runs end to end with the provided sample note",
      "Invalid payloads and bad tokens are rejected before the model call",
      "The summary is validated for presence and a length bound",
      "Human approval is required before saving, and rejection stops the action",
      "Temporary failures retry with a cap while validation and auth failures stop",
      "Duplicate deliveries are handled with an idempotency key",
      "Secrets live in credentials and the exported JSON contains no real keys",
      "A README explains import, test data, approval, and rollback",
    ],
  },
  optionalChallenge:
    "Add a scheduled weekly digest that lists approved entries for the past seven days. Include a cost cap, a plain-text preview for approval, and a metric for approval rate. Document one failure case you would deliberately not retry and why.",
};
