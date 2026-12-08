import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, multi, predictq, tf } from "../helpers";

export const day27: Lesson = {
  day: 27,
  week: 6,
  title: "Function calling and tools",
  subtitle: "Describe tools with schemas, validate arguments before execution, and return safe results to the model.",
  domains: ["agents", "ai"],
  minutes: 120,
  objectives: [
    "Explain the function calling cycle between a model, your application, and a tool.",
    "Write a JSON Schema that describes a tool's inputs and required fields.",
    "Validate model-produced arguments before any code executes.",
    "Return structured results and errors so the model can recover safely.",
    "Apply least privilege, sandboxing, and approval rules to side-effecting tools.",
  ],
  prerequisites: ["Day 26: the agent loop and tool concept", "Day 19: chat message formats and API calls"],
  why: "Function calling is how a model moves from talking to doing. The model proposes a tool name and arguments; your code decides whether the proposal is valid, permitted, and safe. Almost every serious agent incident traces back to this boundary: an argument was trusted, a tool was too broad, or an error leaked private data. Owning this layer is the core engineering skill of agent work.",
  analogy:
    "A restaurant kitchen has order slips with a fixed form: table number, dish code, quantity, and notes. The waiter may suggest a dish, but the kitchen checks the form before cooking. If the dish code is unknown or the quantity is blank, the slip goes back. A tool schema is the order form; your dispatcher is the kitchen.",
  simpler:
    "A model cannot run code by itself. It produces a structured request: a tool name plus JSON arguments. Your program checks the request against a schema, runs the matching function in a safe place, and sends the result back.",
  telugu:
    "Function calling లో model నేరుగా code run చేయదు; అది tool పేరు మరియు arguments మాత్రమే ఇస్తుంది. మన application ఆ arguments ను schema తో check చేసి, safe environment లో tool ను run చేస్తుంది. ఫలితాన్ని తిరిగి model కు పంపుతుంది.",
  realProduct:
    "Assistant products expose tools such as search_documents, get_order, and draft_reply. Read tools often run automatically, while refund or send tools pause for approval. Reliability depends less on the model's wording and more on the schema, validation, and permission checks around each tool.",
  sections: [
    {
      id: "d27-s1",
      title: "Why models need tools",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A language model predicts text from its training data and the current context. It cannot read your database, check today's order, or send an email unless your application gives it a way. A **tool** is that way: a function your code owns, described to the model with a name, a purpose, and typed inputs.\n\n**Function calling** is the cycle that connects them. The model receives a list of tools and the conversation. Instead of answering in prose, it may emit a **tool call**: a name plus arguments encoded as JSON. Your application validates the call, executes the matching function, and sends a **tool result** back as a new message. The model then continues with another call or a final answer.\n\nThe model never executes anything. It proposes; your code disposes. This separation is the entire safety story of tool use, and it is why validation is not optional.",
        },
        {
          type: "table",
          headers: ["Need", "Model alone", "Model with a tool"],
          rows: [
            ["Current data", "May invent or use stale knowledge", "Reads the record through an API"],
            ["Precise calculation", "Approximates arithmetic in text", "Calls a calculator function"],
            ["External action", "Cannot act", "Calls a narrow send or save function"],
            ["Auditability", "Only text remains", "Each call and result can be logged"],
          ],
        },
        {
          type: "diagram",
          id: "agent-loop",
          caption: "A tool call fits inside the loop: the model proposes, your application validates and executes, and the result returns as an observation.",
        },
        {
          type: "check",
          question: mcq(
            "d27-c1",
            "Function calling",
            "agents",
            "Who executes a tool call produced by a model?",
            [
              "The model, inside its context window",
              "The tool provider automatically",
              "Your application, after validating the request",
              "The user, by copying the JSON",
            ],
            2,
            "The model only emits a structured proposal. Your application validates the name and arguments, executes the function, and returns the result.",
          ),
        },
      ],
    },
    {
      id: "d27-s2",
      title: "Describing tools with JSON Schema",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**JSON Schema** is a standard way to describe the shape of JSON data. A tool definition uses it to tell the model which arguments are allowed. The key keywords are `type` (object, string, number, boolean, array), `properties` (allowed fields and their types), `required` (fields that must be present), `enum` (a fixed set of values), and `additionalProperties` (whether unknown fields are allowed).\n\nThe `description` matters as much as the types. Write it for a careful colleague: what the tool does, when to use it, and what it returns. Vague descriptions cause wrong tool choices even when the schema is correct.\n\nKeep tools narrow. `get_order(order_id)` is safer than `run_query(sql)`, because the narrow tool has one purpose and a small input space. A broad tool turns every model mistake into a system-wide risk.",
        },
        {
          type: "code",
          language: "json",
          title: "A read-only tool definition",
          code:
            '{\n  "name": "get_study_note",\n  "description": "Read one study note by id. Use this before summarizing.",\n  "parameters": {\n    "type": "object",\n    "properties": {\n      "note_id": { "type": "string", "description": "Identifier such as note-42" }\n    },\n    "required": ["note_id"],\n    "additionalProperties": false\n  }\n}',
          explanation:
            "The input is one object with one required string. additionalProperties is false, so a call with extra fields can be rejected. The description tells the model when the tool is appropriate.",
        },
        {
          type: "check",
          question: fillq(
            "d27-c2",
            "JSON Schema",
            "agents",
            "In JSON Schema, the keyword that lists mandatory properties is ____.",
            "required",
            "required holds an array of property names that must be present. Type checks alone do not catch missing fields.",
          ),
        },
      ],
    },
    {
      id: "d27-s3",
      title: "Validating arguments and executing safely",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Model output is untrusted input. Valid JSON is not valid arguments: a model can produce a string where a number is required, omit a required field, or add a field that changes behavior. Validate in this order: the tool name exists, the arguments are an object, required fields are present, each value has the right type, and no unexpected fields remain. Enums and length limits come next.\n\nType checks have traps. In Python, `isinstance(True, int)` is True, so a boolean passes a naive number check. Reject booleans explicitly when a number is required. In JavaScript, `typeof null` is `object`, so check for null separately.\n\nA **sandbox** is an isolated place to run the tool. It limits damage when a tool or dependency misbehaves: a short timeout, a memory limit, no network unless required, a temporary filesystem, and no host secrets in the environment. The sandbox does not replace validation; it limits the blast radius after validation passes.",
        },
        {
          type: "code",
          language: "python",
          title: "Checking a number without accepting booleans",
          code:
            "def is_number(value):\n    return isinstance(value, (int, float)) and not isinstance(value, bool)\n\nprint(is_number(3))\nprint(is_number(3.5))\nprint(is_number(True))\nprint(is_number('3'))",
          output: "True\nTrue\nFalse\nFalse",
          explanation:
            "The first isinstance call accepts integers and floats. The second condition rejects booleans. Strings are rejected because they are not numbers.",
        },
        {
          type: "compare",
          leftTitle: "Unsafe execution",
          left: [
            "Pass arguments straight into the function",
            "Allow any tool name the model invents",
            "Run with full credentials and no timeout",
          ],
          rightTitle: "Safe execution",
          right: [
            "Validate required fields, types, and extras",
            "Use a fixed registry of approved tools",
            "Run isolated with scoped credentials and a timeout",
          ],
        },
        {
          type: "check",
          question: mcq(
            "d27-c3",
            "Argument validation",
            "agents",
            "A tool requires a number named count. The model sends count as true. What should happen?",
            [
              "Execute because true converts to 1",
              "Reject the call with an invalid type error",
              "Ask the user to retype the request",
              "Delete the boolean and continue",
            ],
            1,
            "Booleans are not numbers for this purpose. Reject the argument so the model can correct it.",
          ),
        },
      ],
    },
    {
      id: "d27-s4",
      title: "Results, errors, permissions, and approval",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "After execution, the tool result goes back in the expected message format with the same identifier as the call. With several calls in flight, that identifier is the only reliable way to connect a result to its request.\n\nReturn a small, stable structure: a success flag, the useful value, and a short error code when something fails. Do not return stack traces, SQL errors with table names, or raw secrets. Log the detail on your server and send the model a sanitized category such as `timeout` or `invalid argument: note_id`. Separate **retryable** failures from **terminal** ones: a timeout may be worth one retry, while a validation error goes back to the model and an authentication failure needs an operator.\n\nTools inherit the permissions you give them, so design those permissions deliberately. **Least privilege** means each tool can do only what its task needs. Use per-user authorization, not one powerful service account; when a user asks to read their own notes, the tool should run with that user's access so the database enforces ownership. Add **human approval** before irreversible or externally visible actions: sending, refunding, deleting, changing permissions, or spending money. Show the exact action and destination, then record the approver and decision. Approval is how automation earns trust.",
        },
        {
          type: "table",
          headers: ["Tool kind", "Example", "Default control"],
          rows: [
            ["Read public data", "Search documentation", "Allow with rate limits"],
            ["Read private data", "Fetch a user's note", "Allow with per-user authorization"],
            ["Create a draft", "Write a summary", "Allow; do not publish"],
            ["External side effect", "Send email, refund", "Require human approval"],
            ["Destructive", "Delete account, rotate keys", "Explicit confirmation and audit log"],
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "The model is not the permission system",
          content:
            "Instructions such as never delete files can be ignored or overridden by injected text. Permissions belong in code: the tool either exists for this caller or it does not, and the approval either happened or it did not.",
        },
        {
          type: "check",
          question: tf(
            "d27-c4",
            "Tool errors",
            "agents",
            "Sending the full internal stack trace back to the model is a good default because it helps the model recover.",
            false,
            "Stack traces can expose paths, secrets, and internal structure. Log details server-side and return a short, sanitized error category.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Validate arguments against a schema subset",
      language: "python",
      code:
        "def type_ok(expected, value):\n    if expected == 'string':\n        return isinstance(value, str)\n    if expected == 'number':\n        return isinstance(value, (int, float)) and not isinstance(value, bool)\n    if expected == 'boolean':\n        return isinstance(value, bool)\n    return False\n\ndef validate(schema, value):\n    errors = []\n    if not isinstance(value, dict):\n        return ['expected an object']\n    for name in schema.get('required', []):\n        if name not in value:\n            errors.append('missing: ' + name)\n    for name, spec in schema.get('properties', {}).items():\n        if name in value and not type_ok(spec['type'], value[name]):\n            errors.append('wrong type: ' + name)\n    return errors\n\nschema = {\n    'type': 'object',\n    'required': ['city'],\n    'properties': {'city': {'type': 'string'}, 'days': {'type': 'number'}},\n}\nprint(validate(schema, {'city': 'Pune'}))\nprint(validate(schema, {'days': 'three'}))\nprint(validate(schema, {'city': 'Pune', 'days': True}))",
      output: "[]\n['missing: city', 'wrong type: days']\n['wrong type: days']",
      walkthrough: [
        "The function first checks that the whole argument value is an object.",
        "Required fields are checked before types, so a missing field is reported once.",
        "Each present field is compared with its declared type, and booleans fail number fields.",
      ],
    },
    {
      title: "Dispatch calls with a registry and error handling",
      language: "python",
      code:
        "def dispatch(tool_calls, registry):\n    results = []\n    for call in tool_calls:\n        name = call.get('name')\n        if name not in registry:\n            results.append({'name': name, 'ok': False, 'error': 'unknown tool'})\n            continue\n        try:\n            value = registry[name](**call.get('arguments', {}))\n            results.append({'name': name, 'ok': True, 'value': value})\n        except TypeError:\n            results.append({'name': name, 'ok': False, 'error': 'invalid arguments'})\n    return results\n\ndef add(a, b):\n    return a + b\n\ndef word_count(text):\n    return len(text.split())\n\ncalls = [\n    {'name': 'add', 'arguments': {'a': 2, 'b': 3}},\n    {'name': 'word_count', 'arguments': {'text': 'tools need schemas'}},\n    {'name': 'add', 'arguments': {'a': 2}},\n    {'name': 'delete_all', 'arguments': {}},\n]\nfor item in dispatch(calls, {'add': add, 'word_count': word_count}):\n    print(item)",
      output:
        "{'name': 'add', 'ok': True, 'value': 5}\n{'name': 'word_count', 'ok': True, 'value': 3}\n{'name': 'add', 'ok': False, 'error': 'invalid arguments'}\n{'name': 'delete_all', 'ok': False, 'error': 'unknown tool'}",
      walkthrough: [
        "The registry is the allowlist: a name that is not present cannot run.",
        "Valid calls execute and return their value in a consistent record.",
        "A missing argument becomes a safe error record, and an unknown delete_all call is rejected.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Passing model-produced arguments directly into a function with **kwargs.",
      why: "Unexpected fields, wrong types, and missing values become runtime errors or unintended behavior.",
      fix: "Validate against a schema first, allow only declared fields, and pass explicit named arguments.",
    },
    {
      mistake: "Returning raw exceptions or database errors to the model.",
      why: "Error text can contain secrets, internal paths, and schema details.",
      fix: "Log details on the server and return a short category such as timeout, invalid argument, or not found.",
    },
    {
      mistake: "Exposing one tool that can run any query or any shell command.",
      why: "A single mistake or injected instruction gains the full power of that tool.",
      fix: "Split the capability into small tools with fixed queries, typed inputs, and scoped credentials.",
    },
  ],
  guidedPractice: {
    title: "Build a validated read-only tool",
    steps: [
      "Choose one read-only fact your study app could fetch, such as a note by id.",
      "Write a JSON Schema with one required string field and additionalProperties set to false.",
      "Implement the function in Python with a clear docstring and no side effects.",
      "Write a validator that reports missing fields and wrong types separately.",
      "Create a registry dictionary mapping the tool name to the function, then call it with one valid and three invalid argument sets.",
    ],
  },
  exercise: exercise({
    id: "d27-tool-dispatch",
    kind: "code",
    title: "Validate and dispatch a tool call",
    language: "python",
    difficulty: 3,
    brief:
      "Write solve(tool, args) that validates a tool call against a fixed registry and returns either ['ok', value] or ['error', reason]. Follow the required check order exactly.",
    requirements: [
      "Tools add_numbers and word_count are allowed. send_email and delete_record require approval.",
      "If the tool is restricted, return ['error', 'approval required'].",
      "If the tool is unknown, return ['error', 'unknown tool'].",
      "Missing required fields return ['error', 'missing argument: NAME'] in schema order.",
      "Wrong types return ['error', 'invalid type: NAME']; booleans are not numbers.",
      "Unexpected fields return ['error', 'unexpected argument: NAME'].",
      "On success return ['ok', value], summing a and b or counting words in text.",
    ],
    starter:
      "SCHEMAS = {\n    'add_numbers': {'required': ['a', 'b'], 'properties': {'a': 'number', 'b': 'number'}},\n    'word_count': {'required': ['text'], 'properties': {'text': 'string'}},\n}\nRESTRICTED = {'send_email', 'delete_record'}\n\ndef solve(tool, args):\n    # Validate in the required order, then dispatch.\n    return ['error', 'not_implemented']\n",
    solution:
      "SCHEMAS = {\n    'add_numbers': {'required': ['a', 'b'], 'properties': {'a': 'number', 'b': 'number'}},\n    'word_count': {'required': ['text'], 'properties': {'text': 'string'}},\n}\nRESTRICTED = {'send_email', 'delete_record'}\n\ndef type_ok(expected, value):\n    if expected == 'number':\n        return isinstance(value, (int, float)) and not isinstance(value, bool)\n    if expected == 'string':\n        return isinstance(value, str)\n    return False\n\ndef solve(tool, args):\n    if tool in RESTRICTED:\n        return ['error', 'approval required']\n    if tool not in SCHEMAS:\n        return ['error', 'unknown tool']\n    schema = SCHEMAS[tool]\n    for name in schema['required']:\n        if name not in args:\n            return ['error', 'missing argument: ' + name]\n    for name, spec in schema['properties'].items():\n        if name in args and not type_ok(spec, args[name]):\n            return ['error', 'invalid type: ' + name]\n    for name in args:\n        if name not in schema['properties']:\n            return ['error', 'unexpected argument: ' + name]\n    if tool == 'add_numbers':\n        return ['ok', args['a'] + args['b']]\n    return ['ok', len(args['text'].split())]\n",
    tests: [
      functionTest("Valid addition", ["add_numbers", { a: 2, b: 3 }], ["ok", 5]),
      functionTest("Missing argument", ["add_numbers", { a: 2 }], ["error", "missing argument: b"]),
      functionTest("Boolean is not a number", ["add_numbers", { a: 2, b: true }], ["error", "invalid type: b"]),
      functionTest("Word count", ["word_count", { text: "agents use tools daily" }], ["ok", 4]),
      functionTest("Unexpected field", ["word_count", { text: "hi", extra: 1 }], ["error", "unexpected argument: extra"]),
      functionTest("Restricted tool", ["send_email", { to: "learner@example.com" }], ["error", "approval required"]),
      functionTest("Unknown tool", ["launch_rockets", {}], ["error", "unknown tool"]),
    ],
    hints: [
      "Check restricted tools before unknown tools so a gated tool gets the approval message.",
      "Iterate schema properties in declared order when checking types.",
      "For extra fields, stop at the first supplied name not in properties.",
    ],
    edgeCases: [
      "True must fail a number check even though Python treats it as an integer.",
      "A restricted tool is rejected even if its arguments look valid.",
      "The first unexpected key is reported.",
    ],
  }),
  quiz: [
    mcq(
      "d27-q1",
      "Function calling",
      "agents",
      "A model emits a tool call with a name and JSON arguments. What should your application do first?",
      [
        "Execute the tool immediately to save time",
        "Validate the tool name and arguments against the declared schema",
        "Send the call back to the model for praise",
        "Store the raw JSON in the user's profile",
      ],
      1,
      "Validation happens before execution. A model proposal is untrusted input even when the JSON is syntactically valid.",
    ),
    mcq(
      "d27-q2",
      "Tool results",
      "agents",
      "Why does a tool result include the identifier of the call it answers?",
      [
        "To make the JSON longer",
        "So the model can match each result to the correct request",
        "To authorize the next call automatically",
        "To hide the result from logs",
      ],
      1,
      "With parallel or repeated calls, the identifier is the only reliable link between a result and its request.",
    ),
    tf(
      "d27-q3",
      "Argument validation",
      "agents",
      "Valid JSON guarantees that tool arguments are safe to execute.",
      false,
      "Syntax validity says nothing about required fields, types, ranges, or permission. Validation is separate.",
    ),
    fillq(
      "d27-q4",
      "JSON Schema",
      "agents",
      "A tool's input shape is described by a JSON ____.",
      "schema",
      "The schema lists types, required fields, and allowed values so the model and your validator share one contract.",
    ),
    predictq(
      "d27-q5",
      "Type checking",
      "agents",
      "What is printed?",
      "def is_number(value):\n    return isinstance(value, (int, float)) and not isinstance(value, bool)\n\nprint(is_number(3))\nprint(is_number(True))",
      "python",
      ["True\nFalse"],
      "Python counts booleans as integers, so the second condition rejects True while accepting real numbers.",
    ),
    mcq(
      "d27-q6",
      "Tool errors",
      "agents",
      "A tool raises an unexpected database exception. What is the safest response?",
      [
        "Return the full exception text to the model",
        "Crash the whole agent run",
        "Log the detail server-side and return a short error category",
        "Retry forever until it succeeds",
      ],
      2,
      "The model needs a usable category, not internal details. Engineers need the detail, so it goes to server logs.",
    ),
    tf(
      "d27-q7",
      "Permissions",
      "agents",
      "Sending an email or deleting a record should normally require an explicit approval step.",
      true,
      "Externally visible and destructive actions are hardest to undo. Approval keeps a person responsible for the final decision.",
    ),
    multi(
      "d27-q8",
      "Tool safety",
      "agents",
      "Which controls reduce the risk of tool execution? Select all that apply.",
      [
        "A fixed registry of allowed tools",
        "Schema validation before execution",
        "A timeout around each call",
        "Passing raw model text into a shell command",
      ],
      [0, 1, 2],
      "A registry limits which tools exist, validation limits inputs, and timeouts limit runaway calls.",
    ),
  ],
  summary: [
    "Function calling is a cycle: the model proposes, your code validates and executes, and the result returns.",
    "JSON Schema describes types, required fields, allowed values, and extra-field policy.",
    "Validate tool name, required fields, types, ranges, and unexpected arguments before execution.",
    "Return stable, sanitized results and error categories, keeping technical detail in server logs.",
    "Use least privilege, scoped credentials, sandboxes, and approval gates for side effects.",
  ],
  cheatsheet: [
    { term: "Tool call", def: "A model-proposed name plus JSON arguments for one function." },
    { term: "JSON Schema", def: "A standard description of allowed JSON structure and types." },
    { term: "required", def: "Schema keyword listing properties that must be present." },
    { term: "additionalProperties", def: "Schema keyword controlling whether unknown fields are accepted." },
    { term: "Sandbox", def: "An isolated environment with limited time, memory, files, and network." },
    { term: "Least privilege", def: "Giving each tool only the access its task requires." },
  ],
  glossary: [
    { term: "Function calling", def: "The cycle in which a model requests a tool and receives its result." },
    { term: "Dispatcher", def: "Code that maps a validated tool name to its implementation and runs it." },
    { term: "Tool result", def: "The structured output of a tool call returned to the model." },
    { term: "Enum", def: "A schema constraint limiting a value to a fixed set." },
    { term: "Human approval", def: "A pause that requires a person to confirm an action before it runs." },
  ],
  resources: [
    {
      title: "OpenAI — Function calling",
      url: "https://platform.openai.com/docs/guides/function-calling",
      note: "Read the request and response examples. Focus on how tool calls and results appear in messages.",
    },
    {
      title: "JSON Schema — Getting started",
      url: "https://json-schema.org/learn/getting-started-step-by-step",
      note: "Work through the basic object example. Stop before advanced composition keywords.",
    },
    {
      title: "Anthropic — Tool use",
      url: "https://docs.anthropic.com/en/docs/build-with-claude/tool-use",
      note: "Read the overview and best practices for tool descriptions, then compare the message shape.",
    },
  ],
  optionalChallenge:
    "Extend solve with an enum field called mode that accepts only short and detailed, plus a 500-character limit for text. Add tests for a wrong enum value and an overlong string.",
};
