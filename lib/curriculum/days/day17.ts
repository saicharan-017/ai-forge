import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day17: Lesson = {
  day: 17,
  week: 4,
  title: "Large language models",
  subtitle: "See how text becomes tokens, how a model predicts the next one, and why confident answers can still be wrong.",
  domains: ["ai"],
  minutes: 120,
  objectives: [
    "Explain tokenization and estimate token counts with a character heuristic.",
    "Describe next-token prediction and how sampling settings change output.",
    "Explain context windows and budget input and output tokens.",
    "Diagnose common causes of hallucination and state model limits honestly.",
    "Compare models using quality, latency, cost, context, and privacy trade-offs.",
  ],
  prerequisites: ["Day 16: training, inference, features, labels, and evaluation", "Python strings, loops, and functions"],
  why: "A language model is the engine inside most AI products you will build. Tokens determine cost and limits, sampling settings determine consistency, and context determines what the model can know. Understanding these mechanics prevents expensive guesses and lets you design reliable prompts and interfaces.",
  analogy:
    "Imagine a very well-read writer who never sees the whole page at once. They see a window of text and predict the most plausible next word, then the next, building a paragraph one piece at a time. They are excellent at sounding coherent, but they do not automatically check facts. A small window, a rushed prediction, or a misleading opening sentence can send the whole paragraph in the wrong direction.",
  simpler:
    "A large language model turns text into pieces called tokens and repeatedly predicts the next token. It does not look up guaranteed facts. The context window is how much text it can consider at once, and temperature controls how adventurous the next-token choice is.",
  telugu:
    "LLM అంటే next token ను predict చేయడానికి train చేసిన model. పదం లేదా పదభాగాన్ని token అంటారు. Context window లో ఎంత text ఇవ్వగలమో ఆ పరిమితి ఉంటుంది. Temperature పెంచితే output వైవిధ్యంగా ఉంటుంది, కానీ అది నిజం అవుతుందని హామీ లేదు.",
  realProduct:
    "A chat product streams tokens to the screen so the user sees progress before the full answer exists. The backend estimates token usage to enforce a request limit, reserves room for the reply, and measures cost per conversation. None of that requires training a model, but all of it requires understanding tokens.",
  sections: [
    {
      id: "d17-s1",
      title: "Tokens: the units a model actually reads",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A language model does not read characters or whole words. A **tokenizer** splits text into **tokens**, often subword pieces. A common word may be one token, while a rare word, name, or long number may split into several.\n\nToken counts matter because providers bill per token, the **context window** is measured in tokens, and generation speed depends on output length. A rough English heuristic is **about four characters per token**, but code, URLs, numbers, and non-Latin scripts vary. Use the provider's tokenizer or reported usage for exact billing.",
        },
        {
          type: "diagram",
          id: "ai-model",
          caption: "Text is tokenized, the model processes the sequence, and output tokens are generated one at a time.",
        },
        {
          type: "code",
          language: "python",
          title: "A rough token estimate",
          code:
            'def approx_tokens(text):\n    return (len(text) + 3) // 4\n\nsamples = [\n    "Hello",\n    "Hello, world!",\n    "def add(a, b): return a + b",\n]\n\nfor text in samples:\n    print(len(text), approx_tokens(text), text)',
          output: "5 2 Hello\n13 4 Hello, world!\n27 7 def add(a, b): return a + b",
          explanation:
            "The formula rounds the character count up after dividing by four. It is a planning estimate, not an exact count. A real tokenizer may return a different number for the same text.",
        },
        {
          type: "check",
          question: mcq(
            "d17-c1",
            "Tokenization",
            "ai",
            "Why can two texts with the same number of characters have different token counts?",
            [
              "Tokens are always exactly four characters",
              "Tokenizers split words and symbols differently depending on the text",
              "Longer words are free",
              "The model counts only punctuation",
            ],
            1,
            "Tokenization depends on the vocabulary and the specific pieces in the text. Rare words, code, and numbers can split differently.",
          ),
        },
      ],
    },
    {
      id: "d17-s2",
      title: "Next-token prediction and sampling",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A language model is trained to predict a probability for each possible next token given the previous tokens. Training repeats this task across a large corpus and adjusts billions of parameters, capturing statistical patterns rather than storing one answer per question.\n\nAt generation time a **sampling** rule picks one token, appends it, and repeats. **Temperature** scales the distribution: low values favor the most likely token and produce stable output; high values flatten it and add variety and risk. **Top-p** keeps the smallest set of tokens whose probabilities reach p, then samples within that set. **Top-k** keeps only the k most likely tokens. This is why the same prompt can produce different answers.",
        },
        {
          type: "code",
          language: "python",
          title: "A probability distribution with a cumulative view",
          code:
            'candidates = [("cat", 0.45), ("dog", 0.30), ("mat", 0.15), ("log", 0.10)]\n\ncumulative = 0.0\nfor token, probability in candidates:\n    cumulative += probability\n    print(f"{token}: p={probability:.2f} cumulative={cumulative:.2f}")',
          output: "cat: p=0.45 cumulative=0.45\ndog: p=0.30 cumulative=0.75\nmat: p=0.15 cumulative=0.90\nlog: p=0.10 cumulative=1.00",
          explanation:
            "With top-p 0.80, the model would keep cat and dog, then renormalize their probabilities. A sampling rule then picks one of those two tokens.",
        },
        {
          type: "check",
          question: tf(
            "d17-c2",
            "Next-token prediction",
            "ai",
            "A language model looks up a stored sentence for each question it receives.",
            false,
            "It generates tokens from learned probability patterns. It does not retrieve one guaranteed stored answer, which is why output varies and can be wrong.",
          ),
        },
      ],
    },
    {
      id: "d17-s3",
      title: "Context windows and token budgets",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "The **context window** is the maximum number of tokens a model can consider in one request. It includes the system prompt, conversation history, retrieved documents, tool results, and the output being generated. It is a capacity limit, not a guarantee that every token will be used well.\n\nA request has a **budget**. If 7,000 input tokens plus 1,000 reserved output tokens fill an 8,000-token window, one more document may be rejected or truncated. Truncation is dangerous when it removes rules: if the system prompt is cut first, constraints disappear. Protect the system prompt and current request, drop or summarize older history, and track the budget explicitly.",
        },
        {
          type: "code",
          language: "python",
          title: "Reserving room for the answer",
          code:
            'CONTEXT_WINDOW = 8192\nprompt_tokens = 1200\nmax_output_tokens = 800\n\nremaining = CONTEXT_WINDOW - prompt_tokens - max_output_tokens\nprint(f"Prompt: {prompt_tokens}")\nprint(f"Reserved for output: {max_output_tokens}")\nprint(f"Remaining slack: {remaining}")',
          output: "Prompt: 1200\nReserved for output: 800\nRemaining slack: 6192",
          explanation:
            "The budget subtracts both the input and the reserved output. Leaving slack protects the request when history or formatting adds tokens.",
        },
        {
          type: "check",
          question: fillq(
            "d17-c3",
            "Context window",
            "ai",
            "The maximum number of tokens a model can process in one request is called the ______ window.",
            ["context", "context window"],
            "The context window bounds input plus output tokens for a single request.",
          ),
        },
      ],
    },
    {
      id: "d17-s4",
      title: "Hallucination, capabilities, and limits",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A **hallucination** is output that sounds fluent and confident but is not supported by facts or by the provided context: a fabricated citation, a nonexistent API method, a wrong date, or an invented number. The model is optimized for plausible continuation, not verified truth.\n\nCommon causes include missing knowledge, a vague request, pressure to answer without evidence, distracting context, and outdated training data. Lowering temperature reduces randomness but does not make a false statement true. The reliable fixes are structural: provide source text, require citations, allow an explicit insufficient-evidence answer, validate structured output, and test on known questions.\n\nModels are strong at summarizing provided text, transforming formats, drafting, explaining, and classifying with clear examples. They are weaker at guaranteed arithmetic, current events, private data, exact citations, and long plans without checks. Treat every output as a draft.",
        },
        {
          type: "table",
          headers: ["Task", "Good fit?", "What to verify"],
          rows: [
            ["Summarize a provided document", "Yes", "That claims trace back to the document"],
            ["Rewrite text for a tone", "Yes", "That meaning and constraints are preserved"],
            ["Answer questions about private data", "Only with retrieval", "That sources are supplied and cited"],
            ["Guarantee a legal or medical fact", "No", "Human expert review and authoritative sources"],
            ["Do exact arithmetic at scale", "Use a calculator", "That a deterministic tool produced the number"],
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Confidence is style, not evidence",
          content:
            "A model can write a false statement in the same calm tone as a true one. The interface must not translate fluent language into certainty. Show sources, allow correction, and never present generated output as verified fact without a check.",
        },
        {
          type: "reveal",
          label: "A quick hallucination test",
          content:
            "Ask for a specific citation, then check whether the source exists and supports the claim. If it cannot be verified, the output is not grounded, even when the formatting looks perfect.",
        },
      ],
    },
    {
      id: "d17-s5",
      title: "Choosing a model for a product",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Model choice is a product decision. Start with your task and a small evaluation set of real examples, then compare candidates on quality, latency, cost per request, context capacity, and privacy or deployment constraints.\n\n**Latency** has two useful measures: time to first token and total time. Streaming improves perceived speed. **Cost** is input tokens times the input price plus output tokens times the output price, usually quoted per million tokens. A model that costs twice as much may still be cheaper per successful task if it needs fewer retries.\n\nCheck rate limits, structured output, tool calling, data retention, and regional availability. Keep the provider behind a small interface so you can switch models. The best default is the smallest model that passes your evaluation, with a larger model as a fallback for hard cases.",
        },
        {
          type: "code",
          language: "python",
          title: "Comparing illustrative costs",
          code:
            'def cost(input_tokens, output_tokens, input_price, output_price):\n    return (input_tokens / 1_000_000) * input_price + (output_tokens / 1_000_000) * output_price\n\nprint(round(cost(1200, 800, 0.50, 1.50), 4))\nprint(round(cost(1200, 800, 3.00, 9.00), 4))',
          output: "0.0018\n0.0108",
          explanation:
            "Prices here are invented for arithmetic practice. Always read the current provider pricing page. The same token counts cost six times more with the second set of prices.",
        },
        {
          type: "check",
          question: mcq(
            "d17-c4",
            "Model selection",
            "ai",
            "What is the best way to choose between two language models for your product?",
            [
              "Pick the one with the largest parameter count",
              "Evaluate both on a small set of your real tasks for quality, latency, and cost",
              "Use the model that produces the longest answers",
              "Choose randomly and change later without measuring",
            ],
            1,
            "Your task is the only reliable benchmark. Quality, latency, and cost on real examples decide fitness better than generic rankings.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Estimate a prompt budget",
      language: "python",
      code:
        'def estimate_tokens(text):\n    return (len(text) + 3) // 4\n\nsystem = "You are a concise study coach."\nuser = "Create a four-week plan for learning Python."\nreserved_for_output = 300\ncontext_window = 4096\n\ninput_tokens = estimate_tokens(system) + estimate_tokens(user)\navailable = context_window - input_tokens - reserved_for_output\nprint(f"Input tokens: {input_tokens}")\nprint(f"Available for output: {available}")',
      output: "Input tokens: 19\nAvailable for output: 3777",
      walkthrough: [
        "The system text is 30 characters, estimated as 8 tokens.",
        "The user text is 43 characters, estimated as 11 tokens.",
        "Input is 19 tokens, so 4096 - 19 - 300 leaves 3777 tokens for the reply and slack.",
        "The values are estimates. A production system would use the provider's tokenizer before enforcing a hard limit.",
      ],
    },
    {
      title: "Keep the most recent messages that fit",
      language: "python",
      code:
        'def message_tokens(content):\n    return (len(content) + 3) // 4 + 4\n\ndef keep_recent(messages, limit):\n    kept = []\n    used = 0\n    for message in reversed(messages):\n        cost = message_tokens(message["content"])\n        if used + cost <= limit:\n            kept.append(message)\n            used += cost\n    return list(reversed(kept))\n\nmessages = [\n    {"role": "system", "content": "You are a tutor."},\n    {"role": "user", "content": "Explain tokens."},\n    {"role": "assistant", "content": "Tokens are text pieces."},\n]\nfor message in keep_recent(messages, 20):\n    print(message["role"], message["content"])',
      output: "user Explain tokens.\nassistant Tokens are text pieces.",
      walkthrough: [
        "Each message costs an estimate for its content plus four tokens of formatting overhead.",
        "The assistant message costs 10 tokens, the user message costs 8, and the system message costs 8.",
        "Walking backward keeps the assistant and user messages at 18 total, then the system message would exceed 20.",
        "Reversing the kept list restores chronological order, so the conversation still reads correctly.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Treating a token estimate as an exact bill.",
      why: "Different models use different tokenizers. Code, names, and non-Latin text can vary substantially from the four-character heuristic.",
      fix: "Use the provider's tokenizer or reported usage for billing, and keep a safety margin for limits.",
    },
    {
      mistake: "Raising temperature to make answers more correct.",
      why: "Temperature changes randomness, not factual grounding. Higher values can increase invention and inconsistency.",
      fix: "Lower temperature for extraction and structured tasks, and add context, citations, and validation for correctness.",
    },
    {
      mistake: "Truncating the oldest text without checking what it contained.",
      why: "The oldest text may include the system rules, safety constraints, or the user's main request.",
      fix: "Protect the system prompt and current request, summarize old history, and drop low-value context deliberately.",
    },
  ],
  guidedPractice: {
    title: "Budget a real prompt before sending it",
    steps: [
      "Write a system prompt, a user request, and two short reference notes.",
      "Estimate the tokens for each with the four-character heuristic.",
      "Add a 200-token reserve for the output and compare the total with a 4,096-token window.",
      "Remove or summarize one note until the budget fits with at least 300 tokens of slack.",
      "Rewrite one message so it uses fewer tokens without losing its meaning.",
      "Record the estimated input, reserved output, and remaining slack in a small table.",
    ],
  },
  exercise: exercise({
    id: "d17-context-truncation",
    kind: "code",
    title: "Function: keep the newest context within budget",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(contents, limit) that keeps the most recent messages whose estimated token cost fits within limit and returns them in chronological order.",
    requirements: [
      "Estimate each message as ceil(len(content) / 4) plus 4 tokens of formatting overhead.",
      "Walk from the newest message to the oldest so recent context is preserved first.",
      "Skip a message that would exceed the limit and continue checking older messages.",
      "Return the kept messages in their original chronological order.",
      "Return an empty list when nothing fits or the input is empty.",
    ],
    starter:
      'def solve(contents, limit):\n    kept = []\n    used = 0\n    # Walk backward, add messages that fit, then restore order\n    return list(reversed(kept))\n',
    solution:
      'def solve(contents, limit):\n    kept = []\n    used = 0\n    for content in reversed(contents):\n        cost = (len(content) + 3) // 4 + 4\n        if used + cost <= limit:\n            kept.append(content)\n            used += cost\n    return list(reversed(kept))\n',
    tests: [
      functionTest(
        "Only the newest fits",
        [["You are a tutor.", "Explain tokens."], 10],
        ["Explain tokens."],
      ),
      functionTest(
        "Both messages fit exactly",
        [["You are a tutor.", "Explain tokens."], 16],
        ["You are a tutor.", "Explain tokens."],
      ),
      functionTest("Nothing fits", [["You are a tutor.", "Explain tokens."], 7], []),
      functionTest("Empty context", [[], 100], []),
      functionTest(
        "Skip one and keep an older short message",
        [["A", "B", "C"], 10],
        ["B", "C"],
        true,
      ),
    ],
    hints: [
      "ceil(len(content) / 4) can be written as (len(content) + 3) // 4.",
      "reversed(contents) gives an iterator, so append into a new list.",
      "After the backward pass, reverse the kept list to restore chronological order.",
    ],
    edgeCases: [
      "A single message costing more than the limit must be skipped.",
      "A gap can occur: a short older message may fit after a newer one is skipped.",
      "The limit includes the four-token overhead for every kept message.",
    ],
  }),
  quiz: [
    mcq(
      "d17-q1",
      "Tokenization",
      "ai",
      "What is a token in a language model?",
      [
        "A complete sentence",
        "A piece of text, often shorter than a word",
        "A database row",
        "A network request header",
      ],
      1,
      "Tokenizers split text into subword pieces. Common words may be one token, while rare words can become several.",
    ),
    mcq(
      "d17-q2",
      "Context window",
      "ai",
      "The context window limits which quantity?",
      [
        "The number of users who can sign in",
        "The total input and output tokens considered in one request",
        "The number of API keys a project can store",
        "The size of the database",
      ],
      1,
      "The context window is the token capacity for a single request, including instructions, history, context, and generated output.",
    ),
    tf(
      "d17-q3",
      "Temperature",
      "ai",
      "Setting temperature to zero guarantees that every generated statement is factually correct.",
      false,
      "Temperature reduces randomness but does not add knowledge or verification. A confident false statement can still be produced.",
    ),
    mcq(
      "d17-q4",
      "Hallucination",
      "ai",
      "Which condition most directly invites hallucination?",
      [
        "Providing the source text and requiring citations",
        "Asking for a fact the model has no knowledge of and giving it no context",
        "Using a low temperature",
        "Setting a short output limit",
      ],
      1,
      "Without knowledge or supplied evidence, the model may produce a plausible but unsupported answer. Grounding and abstention paths reduce this risk.",
    ),
    fillq(
      "d17-q5",
      "Sampling",
      "ai",
      "The setting that keeps the smallest set of tokens whose probabilities add up to a threshold is top-____.",
      "p",
      "Top-p, also called nucleus sampling, restricts sampling to the smallest cumulative probability mass.",
    ),
    predictq(
      "d17-q6",
      "Token estimation",
      "ai",
      "What number does this print?",
      'text = "abcdefgh"\nprint((len(text) + 3) // 4)',
      "python",
      ["2"],
      "The text has 8 characters. (8 + 3) // 4 is 11 // 4, which equals 2. The heuristic rounds up.",
    ),
    mcq(
      "d17-q7",
      "Model selection",
      "ai",
      "A smaller model passes your evaluation set and is cheaper and faster than a larger model. What is the most reasonable choice?",
      [
        "Always use the largest model for safety",
        "Use the smaller model by default and keep a fallback for hard cases",
        "Use both on every request and show two answers",
        "Ignore the evaluation because larger is always better",
      ],
      1,
      "The smallest model that passes the evaluation is usually the best default. A fallback covers cases where quality drops.",
    ),
    mcq(
      "d17-q8",
      "Generation",
      "ai",
      "Why can the same prompt produce different answers on two runs?",
      [
        "The model trains again on every request",
        "Sampling picks among probable next tokens, and settings such as temperature affect that choice",
        "The context window changes size randomly",
        "Tokens are deleted after each run",
      ],
      1,
      "Generation samples from a probability distribution. Randomness and sampling settings can change the chosen token sequence.",
    ),
  ],
  summary: [
    "Models read tokens, not characters; the four-character heuristic is only a planning estimate.",
    "Generation is repeated next-token prediction with sampling, not retrieval of one fixed answer.",
    "Temperature and top-p change randomness; they do not make output true.",
    "The context window bounds input plus output, so budget tokens and protect critical instructions.",
    "Hallucination is reduced by grounding, citations, abstention, validation, and evaluation.",
    "Choose models on your own task using quality, latency, cost, context, and privacy.",
  ],
  cheatsheet: [
    { term: "Token", def: "A piece of text produced by a tokenizer, often a word or part of a word." },
    { term: "Next-token prediction", def: "The training and generation task of predicting the most plausible next token." },
    { term: "Context window", def: "The maximum input plus output tokens for one request." },
    { term: "Temperature", def: "A setting that scales the next-token distribution, trading consistency for variety." },
    { term: "Top-p", def: "Sampling from the smallest set of tokens whose cumulative probability reaches p." },
    { term: "Hallucination", def: "Fluent output that is not supported by facts or the provided context." },
  ],
  glossary: [
    { term: "Tokenizer", def: "The component that converts text into tokens and back." },
    { term: "Probability distribution", def: "A set of non-negative values over possible next tokens that sum to one." },
    { term: "Greedy decoding", def: "Always choosing the single most likely next token." },
    { term: "Streaming", def: "Sending generated tokens to the client as they are produced." },
    { term: "Grounding", def: "Supplying source material so an answer can be checked against evidence." },
    { term: "Latency", def: "The time between a request and a useful response, including time to first token." },
  ],
  resources: [
    {
      title: "OpenAI — Tokenizer",
      url: "https://platform.openai.com/tokenizer",
      note: "Paste English, code, and a non-Latin sentence to see how token counts differ from the character heuristic.",
    },
    {
      title: "Anthropic — Models overview",
      url: "https://docs.anthropic.com/en/docs/about-claude/models/overview",
      note: "Compare context windows and pricing structure. Prices change, so read the current table rather than memorizing numbers.",
    },
    {
      title: "Hugging Face — Large Language Models",
      url: "https://huggingface.co/learn/llm-course/chapter1/1",
      note: "Read the introduction to how language models process text and predict the next token.",
    },
  ],
  optionalChallenge:
    "Take one English paragraph and one Telugu paragraph of similar meaning. Estimate tokens with the four-character rule, then check both with a real tokenizer. Write a short note explaining the difference and what it means for cost.",
};
