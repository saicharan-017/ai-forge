import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, multi, predictq, tf } from "../helpers";

export const day28: Lesson = {
  day: 28,
  week: 6,
  title: "n8n automation",
  subtitle: "Connect triggers, nodes, and branches into a reliable automation with credentials, error paths, and idempotency.",
  domains: ["agents", "backend"],
  minutes: 120,
  objectives: [
    "Explain how a trigger starts an n8n workflow and how nodes pass data forward.",
    "Build branching logic with expressions and conditional nodes.",
    "Store secrets in credentials and design an error workflow.",
    "Apply idempotency, retry limits, and rate-limit handling to a webhook automation.",
    "Test an automation with valid, invalid, duplicate, and failing inputs.",
  ],
  prerequisites: ["Day 12: HTTP APIs and status codes", "Day 27: validated tool calls and side effects"],
  why: "Automation tools let you ship useful workflows without building a backend from scratch, but connecting apps multiplies failure: a webhook arrives twice, an API returns 429, a step times out after it already saved data. Engineers trusted with automation design for those cases. This day turns a demo workflow into an operable one.",
  analogy:
    "An automation is a relay race with handoff forms. The starting gun is a trigger. Each runner is a node that receives a baton, does one job, and passes it on. A good race has a written rule for a dropped baton: stop, record what happened, and let a person decide. If the same runner is asked to run twice with the same number, the finish line must not record the result twice.",
  simpler:
    "n8n runs a workflow: a trigger starts it, nodes process data in order, and branches choose a path. Credentials keep passwords out of the workflow. Error handling and idempotency make repeated runs safe.",
  telugu:
    "n8n లో trigger ఒక workflow ను ప్రారంభిస్తుంది. Nodes ఒకదాని తర్వాత ఒకటి data ను process చేస్తాయి, branches వేరే మార్గాలను ఎంచుకుంటాయి. Passwords ను credentials లో ఉంచాలి. ఒకటే request రెండుసార్లు వచ్చినా ఒకటే ఫలితం రావడానికి idempotency key ఉపయోగించాలి.",
  realProduct:
    "A study-notes product can receive a note through a webhook, summarize it with a model, ask a person to approve the summary, then save it to a study log. The same pattern appears in support tools, invoice processing, and content pipelines. The reliability work around retries, credentials, and duplicates is what keeps it trustworthy.",
  sections: [
    {
      id: "d28-s1",
      title: "Triggers and the shape of an automation",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "**n8n** is a workflow automation tool. A **workflow** is a set of **nodes** connected in order. Each node receives items, performs an operation, and outputs items for the next node. A **trigger node** is the first node; it decides when the workflow runs.\n\nCommon triggers include a **webhook** (an HTTP request from another system), a **schedule** (run every hour or every Monday), an app event (a new email or row), and a manual run for testing. A webhook gives you an HTTP endpoint with a URL and a method. When the workflow is active, that URL is reachable from the network, which makes authentication your responsibility.\n\nA reliable automation starts with a clear contract: what input arrives, which fields are required, what the workflow returns, and what happens when the input is wrong. Write that contract before you drag nodes onto the canvas.",
        },
        {
          type: "table",
          headers: ["Trigger", "Starts when", "Typical use"],
          rows: [
            ["Webhook", "An HTTP request reaches the URL", "Another app sends a note or event"],
            ["Schedule", "A time interval or cron expression fires", "Nightly digest or weekly report"],
            ["App trigger", "A connected service reports a change", "New row, message, or form response"],
            ["Manual", "A person clicks Execute", "Development and demos only"],
          ],
        },
        {
          type: "diagram",
          id: "http-flow",
          caption: "A webhook request enters n8n, the trigger accepts it, and the response returns to the caller while the workflow processes items.",
        },
        {
          type: "check",
          question: mcq(
            "d28-c1",
            "n8n triggers",
            "backend",
            "What is the job of a trigger node?",
            [
              "It stores credentials for the workflow",
              "It decides when the workflow starts",
              "It formats the final report",
              "It replaces the need for error handling",
            ],
            1,
            "A trigger is the entry point. Webhook, schedule, app event, and manual triggers decide when a run begins.",
          ),
        },
      ],
    },
    {
      id: "d28-s2",
      title: "Nodes, expressions, and branching",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Each node reads **items**, which are JSON objects. A **Set** node creates or renames fields. An **HTTP Request** node calls an API. An **IF** node sends items down a true or false output based on conditions. A **Switch** node supports several named outputs, and a **Merge** node combines branches again.\n\n**Expressions** read data from earlier nodes. In n8n, an expression is written inside double curly braces, such as `{{ $json.note }}`. The `$json` variable refers to the current item's JSON. Keep expressions small, and move complex transformations into a Code node so they can be tested.\n\nBranching is where automations become readable. Validate first, then branch: invalid input goes to a rejection path, valid input goes to the main path. A workflow that handles every case in one long chain is hard to debug when a run fails at step nine.",
        },
        {
          type: "code",
          language: "json",
          title: "A minimal workflow outline",
          code:
            '{\n  "name": "Study note summary",\n  "nodes": [\n    { "name": "Webhook", "type": "n8n-nodes-base.webhook" },\n    { "name": "Normalize", "type": "n8n-nodes-base.set" },\n    { "name": "Valid token", "type": "n8n-nodes-base.if" },\n    { "name": "Summarize", "type": "n8n-nodes-base.httpRequest" }\n  ],\n  "connections": {\n    "Webhook": { "main": [[{ "node": "Normalize", "type": "main", "index": 0 }]] },\n    "Normalize": { "main": [[{ "node": "Valid token", "type": "main", "index": 0 }]] },\n    "Valid token": { "main": [[{ "node": "Summarize", "type": "main", "index": 0 }], []] }\n  }\n}',
          explanation:
            "The connections object defines the path. The IF node has two output arrays: the true branch first and the false branch second. This is a teaching outline, not a complete importable file.",
        },
        {
          type: "check",
          question: mcq(
            "d28-c2",
            "Branching",
            "backend",
            "An IF node has two main outputs. What do they represent?",
            [
              "Success and failure of the whole workflow",
              "The true branch and the false branch of its condition",
              "Input and output data types",
              "Production and test environments",
            ],
            1,
            "The IF node routes each item according to its condition. Error handling is configured separately.",
          ),
        },
      ],
    },
    {
      id: "d28-s3",
      title: "Credentials, errors, and retries",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Credentials** are named secret records stored by n8n, encrypted with the instance encryption key. A node references a credential instead of containing the secret. Exported workflow JSON should contain references, never real keys. This matters because workflow files get shared, committed, and pasted into chat.\n\nErrors happen at two levels. **Node errors** occur when one step fails. You can allow a node to continue on fail, or retry it a limited number of times. **Workflow errors** occur when a run fails overall. An **Error Workflow** is a separate workflow with an Error Trigger node that receives execution details. Use it to send a safe alert and record which step failed. It should never dump the full private payload or a secret into a log.\n\nRetries need limits. A timeout may be worth one retry with a delay. A 401 will not fix itself, and retrying it creates noise. A 429 should honor the provider's retry delay. Retrying a step that already succeeded at the destination can duplicate the effect, which is why idempotency comes next.",
        },
        {
          type: "compare",
          leftTitle: "Fragile error handling",
          left: [
            "Retry every failure five times immediately",
            "Ignore failures with continue-on-fail everywhere",
            "Put API keys directly in HTTP node headers",
          ],
          rightTitle: "Operable error handling",
          right: [
            "Retry only temporary failures, with a cap and delay",
            "Route real failures to an error branch and alert",
            "Reference stored credentials by name",
          ],
        },
        {
          type: "code",
          language: "javascript",
          title: "Decide whether a failure should be retried",
          code:
            "function shouldRetry(status, attempt, maxAttempts) {\n  const temporary = status === 429 || status === 500 || status === 503;\n  return temporary && attempt < maxAttempts;\n}\n\nconsole.log(shouldRetry(429, 1, 3));\nconsole.log(shouldRetry(401, 1, 3));\nconsole.log(shouldRetry(500, 3, 3));",
          output: "true\nfalse\nfalse",
          explanation:
            "Rate limits and server errors are temporary. An authentication error is terminal, and the final attempt stops even for a temporary error.",
        },
        {
          type: "check",
          question: mcq(
            "d28-c3",
            "Credentials",
            "backend",
            "Where should a third-party API key live in an n8n workflow?",
            [
              "In the node's header field as plain text",
              "In the workflow JSON so it travels with exports",
              "In a stored credential referenced by the node",
              "In the workflow name",
            ],
            2,
            "Credentials keep secrets out of the workflow file. Exports carry a reference, and access is managed by the instance.",
          ),
        },
      ],
    },
    {
      id: "d28-s4",
      title: "Idempotency, rate limits, and testing",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "An **idempotency key** identifies one logical request. If the same request arrives twice, the system performs the effect once and returns the same result. This matters because networks retry, senders resend, and people click twice. Without a key, a timeout after a successful send can produce two emails.\n\nThe pattern has three parts. Build a stable key from the event type and a unique id, such as `note.created:n-104`. Look it up before the side effect. After success, record it with the result. If the key exists, return the stored outcome instead of running again. The key must come from the source event, not from the current time.\n\n**Rate limits** are provider caps on requests per minute or day. A 429 usually includes a retry delay; respect it, add a wait between batches, and cap concurrency. Do not retry in a tight loop, which makes the problem worse.\n\nTest with a small payload set: valid, missing field, bad token, duplicate, and a forced downstream failure. **Pinned data** freezes a node's output so later nodes can be tested without calling the real service. Check the execution list after each run; a successful run that silently took an error branch is still a failure for the task.",
        },
        {
          type: "table",
          headers: ["Test case", "Input", "Expected result"],
          rows: [
            ["Happy path", "Valid note and token", "Summary created and saved once"],
            ["Missing field", "No note body", "Rejected before the model call"],
            ["Bad token", "Wrong shared secret", "Rejected with no data leakage"],
            ["Duplicate", "Same event id twice", "One side effect, duplicate acknowledged"],
            ["Downstream failure", "API returns 500", "Error branch logs and alerts"],
          ],
        },
        {
          type: "check",
          question: tf(
            "d28-c4",
            "Idempotency",
            "backend",
            "If a sender retries because it did not receive a response, the second delivery can be ignored safely when the key already exists.",
            true,
            "The key represents one logical request. Recording it after success lets a duplicate return the stored result without repeating the action.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Validate a webhook payload before processing",
      language: "javascript",
      code:
        "function validate(payload) {\n  const errors = [];\n  if (!payload || typeof payload !== 'object') {\n    return ['payload must be an object'];\n  }\n  if (typeof payload.note !== 'string' || payload.note.trim() === '') {\n    errors.push('note is required');\n  }\n  if (typeof payload.destination !== 'string' || payload.destination.trim() === '') {\n    errors.push('destination is required');\n  }\n  return errors;\n}\n\nconsole.log(JSON.stringify(validate({ note: 'Learned about retries', destination: 'study-log' })));\nconsole.log(JSON.stringify(validate({ destination: 42 })));",
      output: '[]\n["note is required","destination is required"]',
      walkthrough: [
        "The function returns a list of problems instead of throwing, so the caller can shape the HTTP response.",
        "Each field is checked for both type and non-empty content.",
        "The second call fails both checks, and JSON.stringify makes the output easy to compare.",
      ],
    },
    {
      title: "Build and check an idempotency key",
      language: "javascript",
      code:
        "function keyFor(payload) {\n  const event = String(payload.event || 'unknown').trim().toLowerCase();\n  const id = String(payload.id || '').trim();\n  return `${event}:${id}`;\n}\n\nconst seen = new Set();\n\nfunction accept(payload) {\n  const key = keyFor(payload);\n  if (seen.has(key)) return 'duplicate ' + key;\n  seen.add(key);\n  return 'accepted ' + key;\n}\n\nconsole.log(accept({ event: 'note.created', id: 'n-104' }));\nconsole.log(accept({ event: 'note.created', id: 'n-104' }));\nconsole.log(accept({ event: 'NOTE.CREATED', id: 'n-105' }));",
      output:
        "accepted note.created:n-104\nduplicate note.created:n-104\naccepted note.created:n-105",
      walkthrough: [
        "The key combines event type and source id, so it stays stable across retries.",
        "Event names are trimmed and lowercased so case differences do not create two keys.",
        "The Set stores keys already processed; a second identical delivery is recognized.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Putting API keys directly into node parameters or exported workflow JSON.",
      why: "Workflow files are shared and committed. A key in the JSON is exposed to everyone who can read it.",
      fix: "Create a named credential, reference it from the node, and keep exports free of secrets.",
    },
    {
      mistake: "Retrying a timeout without checking whether the action already succeeded.",
      why: "The first attempt may have saved or sent successfully even though the response was lost.",
      fix: "Use an idempotency key stored outside the run, or ask the destination whether the operation completed.",
    },
    {
      mistake: "Leaving a test webhook active with no authentication.",
      why: "An active webhook is a public endpoint. Anyone who learns the URL can trigger work and consume tokens.",
      fix: "Require a shared secret or signature, keep workflows inactive when not testing, and disable unused webhooks.",
    },
  ],
  guidedPractice: {
    title: "Build a webhook workflow with validation and an error path",
    steps: [
      "Install n8n locally or open a hosted instance, then create an empty workflow.",
      "Add a Webhook trigger and send a sample body with event, id, token, and note fields.",
      "Add a Set node that trims fields and normalizes the event name to lowercase.",
      "Add an IF node that continues only when the token length is at least eight characters.",
      "Route the false branch to a Respond node with a 400 status and a short error message.",
      "Create an error workflow that logs the run id and failed node, then send the same payload twice to confirm deduplication.",
    ],
  },
  exercise: exercise({
    id: "d28-webhook-idempotency",
    kind: "code",
    title: "Webhook validator with idempotency",
    language: "javascript",
    difficulty: 2,
    brief:
      "Write solve(payload, seenKeys) that validates a webhook payload and returns ['accepted', key], ['duplicate', key], or ['rejected', reason]. Follow the required check order.",
    requirements: [
      "event, id, and token must be non-empty strings; check them in that order and return ['rejected', 'missing field: NAME'].",
      "event must be exactly note.created or note.updated, otherwise ['rejected', 'invalid event'].",
      "After trimming, id must be at least 3 characters and contain only letters, digits, underscore, or hyphen.",
      "After trimming, token must be at least 8 characters; otherwise ['rejected', 'invalid token'].",
      "Build the key as event + ':' + id using trimmed values.",
      "If seenKeys includes the key, return ['duplicate', key]; otherwise ['accepted', key].",
    ],
    starter:
      "function solve(payload, seenKeys) {\n  if (!payload || typeof payload !== 'object') {\n    return ['rejected', 'missing field: event'];\n  }\n  // Validate fields in order, then check the idempotency key.\n  return ['rejected', 'not implemented'];\n}\n",
    solution:
      "function solve(payload, seenKeys) {\n  if (!payload || typeof payload !== 'object') {\n    return ['rejected', 'missing field: event'];\n  }\n  for (const field of ['event', 'id', 'token']) {\n    if (typeof payload[field] !== 'string' || payload[field].trim() === '') {\n      return ['rejected', 'missing field: ' + field];\n    }\n  }\n  const event = payload.event.trim();\n  const id = payload.id.trim();\n  const token = payload.token.trim();\n  if (!['note.created', 'note.updated'].includes(event)) {\n    return ['rejected', 'invalid event'];\n  }\n  if (id.length < 3 || !/^[A-Za-z0-9_-]+$/.test(id)) {\n    return ['rejected', 'invalid id'];\n  }\n  if (token.length < 8) {\n    return ['rejected', 'invalid token'];\n  }\n  const key = event + ':' + id;\n  if (seenKeys.includes(key)) {\n    return ['duplicate', key];\n  }\n  return ['accepted', key];\n}\n",
    tests: [
      functionTest(
        "Valid new event",
        [{ event: "note.created", id: "abc123", token: "study-secret-1" }, []],
        ["accepted", "note.created:abc123"],
      ),
      functionTest(
        "Duplicate delivery",
        [{ event: "note.updated", id: "note-9", token: "study-secret-1" }, ["note.updated:note-9"]],
        ["duplicate", "note.updated:note-9"],
      ),
      functionTest(
        "Missing event",
        [{ id: "abc123", token: "study-secret-1" }, []],
        ["rejected", "missing field: event"],
      ),
      functionTest(
        "Missing token",
        [{ event: "note.created", id: "abc123" }, []],
        ["rejected", "missing field: token"],
      ),
      functionTest(
        "Unknown event",
        [{ event: "note.deleted", id: "abc123", token: "study-secret-1" }, []],
        ["rejected", "invalid event"],
      ),
      functionTest(
        "Short id",
        [{ event: "note.created", id: "ab", token: "study-secret-1" }, []],
        ["rejected", "invalid id"],
      ),
      functionTest(
        "Short token",
        [{ event: "note.created", id: "abc123", token: "short" }, []],
        ["rejected", "invalid token"],
      ),
    ],
    hints: [
      "Check all three fields for presence before validating their content.",
      "Trim values once and reuse them for validation and the key.",
      "seenKeys is an array of strings in the tests; includes is enough for a small store.",
    ],
    edgeCases: [
      "A whitespace-only field counts as missing.",
      "The key uses trimmed values, so padded ids still deduplicate.",
      "A duplicate is checked only after the payload passes validation.",
    ],
  }),
  quiz: [
    mcq(
      "d28-q1",
      "n8n triggers",
      "backend",
      "Which node starts a workflow when an external system sends an HTTP request?",
      ["Schedule trigger", "Error trigger", "Webhook trigger", "Merge node"],
      2,
      "The webhook trigger exposes an HTTP endpoint. Schedule triggers use time, and Error triggers react to failures.",
    ),
    mcq(
      "d28-q2",
      "Credentials",
      "backend",
      "What belongs in an exported n8n workflow file?",
      [
        "The real API key so the import works anywhere",
        "A reference to a credential stored in n8n",
        "The user's password in a comment",
        "A screenshot of the key",
      ],
      1,
      "Exports contain credential references, not secrets. Each environment supplies its own stored values.",
    ),
    tf(
      "d28-q3",
      "Idempotency",
      "backend",
      "Retrying a webhook that already completed its side effect is always safe.",
      false,
      "Without an idempotency key or a destination check, a retry can send or save twice.",
    ),
    fillq(
      "d28-q4",
      "Idempotency",
      "backend",
      "A value that identifies one logical request so repeats can be recognized is an ____ key.",
      ["idempotency", "idempotent"],
      "The key stays stable across retries. Record it after success and return the stored result for a repeat.",
    ),
    predictq(
      "d28-q5",
      "Idempotency",
      "backend",
      "What is printed?",
      "const seen = new Set();\nfunction check(key) {\n  if (seen.has(key)) return 'duplicate';\n  seen.add(key);\n  return 'new';\n}\nconsole.log(check('a:1'));\nconsole.log(check('a:1'));",
      "javascript",
      ["new\nduplicate"],
      "The first call adds the key. The second finds it and reports a duplicate instead of running again.",
    ),
    mcq(
      "d28-q6",
      "Webhook security",
      "backend",
      "What is the first protection to add to a public webhook endpoint?",
      [
        "A longer workflow name",
        "A shared secret or signature check before processing",
        "More nodes in the workflow",
        "A second trigger",
      ],
      1,
      "Authentication proves the request came from a trusted sender. A public URL alone is not a secret.",
    ),
    tf(
      "d28-q7",
      "Error workflows",
      "backend",
      "An error workflow should log enough to diagnose the failure without storing secrets or the full private payload.",
      true,
      "Diagnosis needs the run id, failed node, and an error category. Private content belongs outside logs.",
    ),
    multi(
      "d28-q8",
      "Reliability",
      "backend",
      "Which practices prevent duplicate side effects? Select all that apply.",
      [
        "Record an idempotency key after a successful action",
        "Check the key before running the action",
        "Retry immediately and indefinitely on any error",
        "Ask the destination whether the operation already completed",
      ],
      [0, 1, 3],
      "Keys, checks, and destination lookups reduce duplicates. Unlimited immediate retries increase them.",
    ),
  ],
  summary: [
    "A trigger starts a workflow; nodes transform items and pass them along connections.",
    "Expressions read earlier data, and IF or Switch nodes route items into branches.",
    "Secrets belong in credentials; exports should never contain real keys.",
    "Error workflows and limited retries make failures visible without endless repetition.",
    "Idempotency keys and rate-limit awareness keep repeated deliveries safe.",
    "Test the happy path plus invalid, duplicate, and downstream-failure cases.",
  ],
  cheatsheet: [
    { term: "Trigger node", def: "The first node that decides when a workflow runs." },
    { term: "Webhook", def: "An HTTP endpoint that starts a workflow when called." },
    { term: "Expression", def: "A value computed from earlier node data, written in double curly braces." },
    { term: "Credential", def: "A stored secret referenced by nodes instead of embedded in them." },
    { term: "Error workflow", def: "A separate workflow that handles failures from another workflow." },
    { term: "Idempotency key", def: "A stable identifier that lets repeated requests produce one effect." },
  ],
  glossary: [
    { term: "Node", def: "One step in a workflow that receives and outputs items." },
    { term: "Branch", def: "A conditional path selected by an IF or Switch node." },
    { term: "Pinned data", def: "Frozen node output used to test later steps without calling the service again." },
    { term: "Rate limit", def: "A provider cap on request frequency, often returning status 429." },
    { term: "Execution", def: "One complete run of a workflow with its inputs and node results." },
  ],
  resources: [
    {
      title: "n8n documentation",
      url: "https://docs.n8n.io/",
      note: "Use the core nodes and flow logic sections. Start with webhook, IF, and error handling.",
    },
    {
      title: "n8n — Webhook node",
      url: "https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/",
      note: "Read the authentication options and the difference between test and production URLs.",
    },
    {
      title: "n8n — Error handling",
      url: "https://docs.n8n.io/flow-logic/error-handling/",
      note: "Read how error workflows and node retry settings work, and which failures should not be retried.",
    },
  ],
  optionalChallenge:
    "Add a retry-delay function that returns a wait in seconds for a 429 response, doubling from 2 up to a cap of 30 and never waiting after the final attempt. Add tests for attempt 1, attempt 3, and a non-retryable status.",
};
