import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day19: Lesson = {
  day: 19,
  week: 4,
  title: "LLM APIs",
  subtitle: "Send requests safely, stream responses, control cost, and retry failures without making things worse.",
  domains: ["ai", "backend"],
  minutes: 120,
  objectives: [
    "Describe a chat request and response, including message roles and usage fields.",
    "Explain streaming and where it improves perceived latency.",
    "Estimate request cost from input and output token counts.",
    "Apply timeouts, retries, and exponential backoff to transient failures.",
    "Keep API keys server-side and isolate provider code behind an adapter.",
  ],
  prerequisites: ["Day 18: prompts, structured output, and validation", "Day 12: HTTP APIs, status codes, and error handling"],
  why: "Production AI products do not call a model from a browser with a secret key. They send controlled requests from a server, handle slow and failed responses, measure token cost, and normalize provider differences.",
  analogy:
    "Calling a model API is like ordering from a supplier. You send a precise order, wait for delivery, and pay by weight. Sometimes the supplier is slow, rate-limits you, or returns a damaged box, so you need a timeout, a reorder policy, a budget, and a receiving check. You never hand your account password to every customer.",
  simpler:
    "An LLM API is an HTTPS request from your server to a provider. You send messages and settings, then receive text plus token usage. Keep the key on the server, set a timeout, retry only temporary failures, and validate the result.",
  telugu:
    "LLM API అంటే server నుండి model కు request పంపడం. messages లో system, user, assistant roles ఉంటాయి. API key ఎప్పుడూ server-side environment variable లో ఉంచాలి. Timeout, retry, backoff తో transient errors ను handle చేయాలి.",
  realProduct:
    "A Next.js route authenticates the user, validates the request body, calls the provider from the server, streams tokens to the browser, and records token usage. The browser never sees the key. If the provider returns 503, the route retries once with a delay and then shows a clear error state.",
  sections: [
    {
      id: "d19-s1",
      title: "Request and response shape",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Most chat APIs accept an HTTPS `POST` with a JSON body. The body names a **model**, a list of **messages**, and settings such as `max_tokens` and `temperature`. Authentication uses a header such as `Authorization: Bearer <key>`, added on the server.\n\nMessages have a **role** and **content**. A `system` message carries durable product instructions. A `user` message carries the current request. An `assistant` message carries a previous model reply, which is how a conversation is replayed. Providers use slightly different names, but the idea is shared.\n\nThe response contains the generated text and usually a **usage** object with input and output token counts. It also includes a **finish reason**: a natural stop, a length limit, or a tool call. A response cut off by the token limit is not a complete answer even if it looks finished.",
        },
        {
          type: "diagram",
          id: "http-flow",
          caption: "The browser calls your server; your server calls the provider and returns a validated result.",
        },
        {
          type: "code",
          language: "json",
          title: "A request body (illustrative, no key)",
          code:
            '{\n  "model": "example-model",\n  "messages": [\n    { "role": "system", "content": "You are a concise study coach." },\n    { "role": "user", "content": "List three study habits." }\n  ],\n  "max_tokens": 200,\n  "temperature": 0.2\n}',
          explanation:
            "The model name and all settings travel in the body. The API key travels in a header and is never part of the JSON body or the client bundle.",
        },
        {
          type: "check",
          question: mcq(
            "d19-c1",
            "Message roles",
            "ai",
            "Which message role should carry durable product instructions such as output rules and safety boundaries?",
            ["user", "assistant", "system", "tool"],
            2,
            "The system role holds durable behavior. User messages carry requests, and assistant messages replay previous model replies.",
          ),
        },
      ],
    },
    {
      id: "d19-s2",
      title: "Streaming and perceived latency",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A non-streaming request waits for the full answer. **Streaming** sends tokens or chunks as they are generated, often over **Server-Sent Events (SSE)** or a provider SDK stream. Total generation time may be the same, but the user sees progress sooner, so **time to first token** dominates perceived latency.\n\nStreaming adds complexity. You must handle partial text, connection interruptions, and errors that arrive after output is visible. If the product requires validated JSON, a streamed partial object is not safe to render as final data. Buffer the complete response before parsing, or parse incrementally and validate at the end.\n\nNever stream raw provider errors, stack traces, or internal identifiers to the browser. Send a user-safe message and log the diagnostic on the server. If the stream fails midway, keep the partial text visible, label it, and offer a retry.",
        },
        {
          type: "table",
          headers: ["Mode", "User experience", "Best for", "Main risk"],
          rows: [
            ["Non-streaming", "Wait, then full answer", "Structured output and short replies", "Perceived slowness"],
            ["Streaming", "Text appears progressively", "Chat and long explanations", "Partial or interrupted output"],
            ["Buffered stream", "Spinner, then validated result", "JSON generation with progress", "More server memory and complexity"],
          ],
        },
      ],
    },
    {
      id: "d19-s3",
      title: "Tokens, usage, and cost",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Providers bill by token, usually with different prices for input and output. The response usage object reports the counts for that request. Store the usage, not just the text, so you can explain cost later.\n\nA simple estimate is `input_tokens × input_price + output_tokens × output_price`, with prices quoted per million tokens. Output is often more expensive than input. Long system prompts and retrieved documents are charged on every request, so a large context can dominate cost even when the answer is short.\n\nRetries also cost money because each retry is a new request. Caching identical requests helps only when the result is safe to reuse. Set per-user rate limits and a monthly spending cap. Track cost per successful task, not per request, because a cheap model that needs three attempts may cost more overall.",
        },
        {
          type: "code",
          language: "javascript",
          title: "Estimate the cost of one request",
          code:
            'function cost(inputTokens, outputTokens, inputPrice, outputPrice) {\n  return (inputTokens / 1_000_000) * inputPrice + (outputTokens / 1_000_000) * outputPrice;\n}\n\nconst total = cost(1500, 500, 0.50, 1.50);\nconsole.log(total.toFixed(4));',
          output: "0.0015",
          explanation:
            "Prices here are illustrative, not current provider rates. The same formula works with any per-million prices once you read them from the provider's pricing page.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Budget per product action",
          content:
            "Decide the maximum tokens a single action may consume, then enforce it with input limits and max_tokens. A career roadmap does not need a 32,000-token response, and a classifier does not need a long essay.",
        },
        {
          type: "check",
          question: mcq(
            "d19-c2",
            "API cost",
            "ai",
            "Why can automatic retries increase the bill?",
            [
              "Retries are always free",
              "Each retry sends another request and consumes tokens again",
              "Retries reduce the context window",
              "The provider charges only for the final success",
            ],
            1,
            "A retry is a new model call. Failed or partial attempts can still consume input and output tokens, so retry policy affects cost.",
          ),
        },
      ],
    },
    {
      id: "d19-s4",
      title: "Timeouts, retries, and backoff",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Networks fail and providers rate-limit. Classify the failure before reacting. A `400` usually means your request is malformed; retrying unchanged will fail again. A `401` or `403` means authentication or permission is wrong; fix credentials. A `404` means the endpoint or model name is wrong. A `408`, `429`, `500`, `502`, `503`, or `504` may be temporary. Only those deserve a retry.\n\nUse a **timeout** so a stalled request cannot hold a server worker forever. In JavaScript, `AbortController` cancels a fetch after a deadline. In Python, pass a timeout to the HTTP client.\n\nUse **exponential backoff** with a cap and random **jitter**: wait about 500 ms, then 1 s, then 2 s, adding a small random amount so many clients do not retry in lockstep. Limit the number of attempts, respect a `Retry-After` header when present, and never retry indefinitely. For operations with side effects, retrying can duplicate work, so require an idempotency key or confirm that the operation is safe to repeat.",
        },
        {
          type: "table",
          headers: ["Status", "Meaning", "Retry?", "Action"],
          rows: [
            ["400", "Bad request", "No", "Fix the payload or validation"],
            ["401 / 403", "Auth or permission", "No", "Check the server key and access"],
            ["408", "Request timeout", "Yes", "Retry with backoff"],
            ["429", "Rate limited", "Yes", "Respect Retry-After and slow down"],
            ["500 / 502 / 503 / 504", "Provider or gateway failure", "Yes, limited", "Retry with backoff, then fail clearly"],
          ],
        },
        {
          type: "code",
          language: "javascript",
          title: "An exponential backoff schedule",
          code:
            'function retryDelay(attempt, base = 500, cap = 4000) {\n  return Math.min(base * 2 ** (attempt - 1), cap);\n}\n\nfor (let attempt = 1; attempt <= 4; attempt += 1) {\n  console.log(attempt, retryDelay(attempt));\n}',
          output: "1 500\n2 1000\n3 2000\n4 4000",
          explanation:
            "The delay doubles per attempt and stops growing at the cap. Production code also adds jitter and checks the failure type before calling this function.",
        },
        {
          type: "check",
          question: fillq(
            "d19-c3",
            "Retry policy",
            "ai",
            "Waiting longer after each failed attempt is called exponential ______.",
            ["backoff", "back-off"],
            "Exponential backoff reduces pressure on a struggling service and gives it time to recover.",
          ),
        },
      ],
    },
    {
      id: "d19-s5",
      title: "Server-side keys and provider abstraction",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "An API key is a password with a bill attached. It belongs in a server-side environment variable or secret manager, never in client JavaScript, a public repository, a screenshot, or a prompt. In Next.js, a variable prefixed with `NEXT_PUBLIC_` is shipped to the browser, so provider keys must not use that prefix. Add `.env*` to `.gitignore` and provide a `.env.example` with empty placeholders.\n\nPut the provider behind a small internal interface. The rest of the app should call something like `generateReply({ system, user })` and receive a normalized object with text, usage, and finish reason. The adapter maps provider-specific errors into categories such as `rate_limited`, `timeout`, or `invalid_request`. This keeps validation and UI code stable when you change models.\n\nProtect the endpoint as well. Authenticate the user, validate input length, rate-limit per account, cap `max_tokens`, and log request metadata without logging secrets or full private prompts. A key that is exposed should be revoked immediately, not just deleted from the latest commit.",
        },
        {
          type: "code",
          language: "javascript",
          title: "Normalize a provider response",
          code:
            'function normalizeResponse(response) {\n  const choice = response.choices?.[0];\n  return {\n    text: choice?.message?.content ?? "",\n    finishReason: choice?.finish_reason ?? "unknown",\n    inputTokens: response.usage?.prompt_tokens ?? 0,\n    outputTokens: response.usage?.completion_tokens ?? 0,\n  };\n}\n\nconst normalized = normalizeResponse({\n  choices: [{ message: { content: "Study daily." }, finish_reason: "stop" }],\n  usage: { prompt_tokens: 40, completion_tokens: 12 },\n});\nconsole.log(JSON.stringify(normalized));',
          output:
            '{"text":"Study daily.","finishReason":"stop","inputTokens":40,"outputTokens":12}',
          explanation:
            "The adapter hides provider field names behind a stable internal shape. The rest of the app never reads choices or prompt_tokens directly.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "A browser key is a public key",
          content:
            "Minification is not security. Anyone can open developer tools and read a key shipped to the client. All provider calls must originate from a server you control.",
        },
        {
          type: "check",
          question: mcq(
            "d19-c4",
            "Secret handling",
            "backend",
            "Where should a paid LLM API key live in a Next.js application?",
            [
              "In a client component so the browser can call the model directly",
              "In a server-side environment variable used by a route handler",
              "In a public README for easy setup",
              "In the Git commit message",
            ],
            1,
            "Server-side environment variables keep the key out of the browser bundle. Client-side values can be inspected by anyone.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Build a request payload without a network call",
      language: "javascript",
      code:
        'function buildRequest({ model, system, user, maxTokens = 500, temperature = 0.2 }) {\n  return {\n    model,\n    messages: [\n      { role: "system", content: system },\n      { role: "user", content: user },\n    ],\n    max_tokens: maxTokens,\n    temperature,\n  };\n}\n\nconst request = buildRequest({\n  model: "example-model",\n  system: "You are a concise study coach.",\n  user: "List three study habits.",\n  maxTokens: 200,\n});\n\nconsole.log(JSON.stringify(request));',
      output:
        '{"model":"example-model","messages":[{"role":"system","content":"You are a concise study coach."},{"role":"user","content":"List three study habits."}],"max_tokens":200,"temperature":0.2}',
      walkthrough: [
        "The function accepts an options object so callers cannot mix up positional arguments.",
        "Defaults fill maxTokens and temperature when the caller omits them.",
        "The messages array always places the system instruction before the user request.",
        "JSON.stringify makes the payload visible without sending it anywhere, which is useful for tests and debugging.",
      ],
    },
    {
      title: "A retry decision and backoff schedule",
      language: "javascript",
      code:
        'const RETRYABLE = new Set([408, 429, 500, 502, 503, 504]);\n\nfunction retryDelay(status, attempt) {\n  if (!RETRYABLE.has(status)) return -1;\n  if (attempt >= 4) return -1;\n  return Math.min(500 * 2 ** (attempt - 1), 4000);\n}\n\nfor (const status of [500, 429, 400, 503]) {\n  console.log(status, retryDelay(status, 2));\n}',
      output: "500 1000\n429 1000\n400 -1\n503 1000",
      walkthrough: [
        "The set lists only failures that may be temporary.",
        "A 400 is not retryable, so the function returns -1 immediately.",
        "Attempt 2 waits twice the base delay: 500 times 2 to the power 1 equals 1000 ms.",
        "The cap prevents the delay from growing without bound if the attempt count is increased later.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Calling the provider directly from browser JavaScript.",
      why: "The API key ships to every visitor and can be copied from developer tools, leading to abuse and unexpected charges.",
      fix: "Call the provider from a server route, keep the key in a server-only environment variable, and rate-limit the route.",
    },
    {
      mistake: "Retrying every failed request.",
      why: "Malformed requests, bad keys, and missing permissions will fail again, wasting time and sometimes tokens.",
      fix: "Retry only timeout, rate-limit, and server-side statuses with a capped exponential backoff. Fix client and auth errors.",
    },
    {
      mistake: "Ignoring the finish reason and rendering a truncated answer.",
      why: "A response stopped by the token limit may end mid-sentence or omit required fields.",
      fix: "Check the finish reason and output length, then retry with a larger limit or show a clear incomplete-result state.",
    },
  ],
  guidedPractice: {
    title: "Design a safe model route",
    steps: [
      "Write the JSON body your server would send for a three-message conversation.",
      "List five settings or fields you must validate before making the call.",
      "Write a timeout value and the failure statuses you will retry.",
      "Compute the backoff delays for attempts one through four.",
      "Describe where the key lives and one rule that keeps it out of the browser.",
      "Write the user-facing messages for a timeout and for a rate-limit failure.",
    ],
  },
  exercise: exercise({
    id: "d19-retry-decision",
    kind: "code",
    title: "Function: retry and backoff decision",
    language: "javascript",
    difficulty: 2,
    brief:
      "Write solve(status, attempt) that returns a backoff delay in milliseconds for a retryable failure, or -1 when the request should not be retried.",
    requirements: [
      "Retry only statuses 408, 429, 500, 502, 503, and 504.",
      "Allow retries for attempts 1, 2, and 3; return -1 at attempt 4 or later.",
      "Use a base delay of 500 ms that doubles per attempt: 500 * 2 ** (attempt - 1).",
      "Cap the delay at 4000 ms.",
      "Return -1 for non-retryable statuses, including success responses.",
    ],
    starter:
      'function solve(status, attempt) {\n  // Return a delay in milliseconds, or -1 when no retry should happen\n  return -1;\n}\n',
    solution:
      'function solve(status, attempt) {\n  const retryable = new Set([408, 429, 500, 502, 503, 504]);\n  if (!retryable.has(status)) return -1;\n  if (attempt >= 4) return -1;\n  return Math.min(500 * 2 ** (attempt - 1), 4000);\n}\n',
    tests: [
      functionTest("First server failure", [500, 1], 500),
      functionTest("Second rate limit", [429, 2], 1000),
      functionTest("Third gateway failure", [503, 3], 2000),
      functionTest("Retry budget exhausted", [503, 4], -1),
      functionTest("Client error", [400, 1], -1),
      functionTest("Success needs no retry", [200, 1], -1, true),
    ],
    hints: [
      "A Set makes membership checks readable and avoids a long if chain.",
      "Check the status before the attempt count so a 400 never retries.",
      "Math.min keeps the delay from exceeding the cap.",
    ],
    edgeCases: [
      "Attempt 4 must not produce another delay.",
      "A 401 or 400 must return -1 even on the first attempt.",
      "The delay is a number in milliseconds, not a string.",
    ],
  }),
  quiz: [
    mcq(
      "d19-q1",
      "Message roles",
      "ai",
      "Which message carries the current request from the person using the product?",
      ["system", "user", "assistant", "usage"],
      1,
      "The user role carries the current request. Assistant messages replay earlier model replies, and system messages hold durable instructions.",
    ),
    mcq(
      "d19-q2",
      "API response",
      "ai",
      "Which response field tells you how many output tokens were billed?",
      ["finish_reason", "the model name", "usage completion tokens", "the request header"],
      2,
      "The usage object reports token counts. Field names vary by provider, so normalize them in an adapter.",
    ),
    tf(
      "d19-q3",
      "API keys",
      "backend",
      "Minifying browser JavaScript makes an API key safe to ship to users.",
      false,
      "Minification changes formatting, not secrecy. Anyone can inspect network traffic and bundled code, so provider keys must stay on the server.",
    ),
    fillq(
      "d19-q4",
      "Rate limits",
      "ai",
      "HTTP status 429 usually means the client is being rate ______.",
      ["limited", "limit"],
      "429 means too many requests. Slow down, respect Retry-After when provided, and retry with backoff.",
    ),
    predictq(
      "d19-q5",
      "Backoff",
      "ai",
      "What number is printed?",
      "function delay(attempt) {\n  return 500 * 2 ** (attempt - 1);\n}\nconsole.log(delay(3));",
      "javascript",
      ["2000"],
      "Attempt 3 gives 500 times 2 to the power 2, which is 500 times 4, or 2000.",
    ),
    mcq(
      "d19-q6",
      "Retry policy",
      "ai",
      "Which failure should not be retried without changing the request?",
      ["503 Service Unavailable", "429 Too Many Requests", "400 Bad Request", "504 Gateway Timeout"],
      2,
      "A 400 means the request itself is invalid. Retrying the same payload will fail again until the request is fixed.",
    ),
    mcq(
      "d19-q7",
      "Streaming",
      "ai",
      "What is the main user benefit of streaming?",
      [
        "It guarantees the answer is correct",
        "It reduces time to first visible output",
        "It eliminates token cost",
        "It removes the need for a timeout",
      ],
      1,
      "Streaming shows text as it is generated, improving perceived speed. It does not improve factual accuracy or remove cost.",
    ),
    mcq(
      "d19-q8",
      "Provider abstraction",
      "backend",
      "Why put provider calls behind a small internal adapter?",
      [
        "To hide all errors from the user",
        "To normalize request and response differences and make provider changes easier",
        "To avoid validating output",
        "To store the API key in the browser",
      ],
      1,
      "An adapter centralizes provider-specific shapes and errors. The rest of the app depends on a stable internal interface.",
    ),
  ],
  summary: [
    "A chat request contains a model, messages with roles, and generation settings; the response includes text, a finish reason, and token usage.",
    "Streaming improves perceived latency but adds partial-output and interruption handling.",
    "Cost is input tokens times input price plus output tokens times output price; retries consume more tokens.",
    "Retry only temporary failures with a timeout, capped exponential backoff, jitter, and a limited attempt count.",
    "Keep API keys in server-side environment variables and normalize provider responses behind an adapter.",
  ],
  cheatsheet: [
    { term: "messages", def: "An ordered list of role and content pairs sent to a chat model." },
    { term: "system role", def: "Durable instructions that define product behavior and boundaries." },
    { term: "finish_reason", def: "Why generation stopped, such as a natural stop or a token limit." },
    { term: "SSE", def: "Server-Sent Events, a common transport for streaming model output." },
    { term: "exponential backoff", def: "Increasing the wait between retries, usually with a cap and jitter." },
    { term: "adapter", def: "A small module that translates one provider's API into a stable internal shape." },
  ],
  glossary: [
    { term: "Bearer token", def: "A credential sent in an authorization header to identify the API caller." },
    { term: "Usage", def: "Provider-reported counts of input and output tokens for a request." },
    { term: "Timeout", def: "A deadline after which a request is cancelled instead of waiting forever." },
    { term: "Jitter", def: "A small random variation added to retry delays so clients do not retry together." },
    { term: "Idempotency", def: "The property that repeating an operation has the same effect as doing it once." },
    { term: "Rate limit", def: "A cap on how many requests or tokens a client may use in a time window." },
  ],
  resources: [
    {
      title: "OpenAI — Chat Completions API reference",
      url: "https://platform.openai.com/docs/api-reference/chat",
      note: "Read the request body and response object sections. Note the message roles, usage fields, and finish reasons.",
    },
    {
      title: "Anthropic — Messages API",
      url: "https://docs.anthropic.com/en/api/messages",
      note: "Compare the message shape and response fields with the OpenAI reference. The differences are why an adapter helps.",
    },
    {
      title: "MDN — AbortController",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/AbortController",
      note: "Use the timeout example to cancel a fetch request that exceeds your deadline.",
    },
  ],
  optionalChallenge:
    "Write a fake provider adapter that can return success, a 429, or a malformed response on demand. Test your retry decision and normalization logic without any network call.",
};
