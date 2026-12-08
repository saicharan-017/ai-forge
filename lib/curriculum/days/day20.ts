import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day20: Lesson = {
  day: 20,
  week: 4,
  title: "Context engineering and AI products",
  subtitle: "Assemble the right context, ground answers, handle uncertainty, and complete the Week 4 assessment.",
  domains: ["ai", "product"],
  minutes: 120,
  objectives: [
    "Separate system instructions, user requests, and retrieved evidence in a context package.",
    "Assemble and budget context by priority when the window is limited.",
    "Add retrieval hooks, citations, and an abstention path for grounding.",
    "Design interface states that communicate AI uncertainty honestly.",
    "Complete the Week 4 assessment and the AI Career Roadmap Generator prototype.",
  ],
  prerequisites: ["Days 16–19: AI fundamentals, LLMs, prompts, and APIs", "Day 15: loading, error, and empty states in a full-stack app"],
  why: "Model quality is only part of an AI product. What you put in the context, what you leave out, and how the interface handles doubt decide whether users can trust the result.",
  analogy:
    "An assistant preparing for a meeting brings the current request, relevant background, and a few labeled sources, not every file in the office. If the sources do not answer the question, they say so. The interface shows what was used, what is uncertain, and what can be corrected.",
  simpler:
    "Context engineering means choosing the instructions, request, and evidence that enter the model's window. Put durable rules in the system prompt, keep user text as data, include only relevant sources, and leave room for the answer.",
  telugu:
    "Context engineering అంటే model కు ఏ సమాచారం ఇవ్వాలో ఎంచుకోవడం. System instructions, user request, retrieved sources వేరుగా ఉంచాలి. Evidence లేకపోతే model ఊహించకుండా తెలియదు అని చెప్పాలి. UI లో uncertainty స్పష్టంగా చూపాలి.",
  realProduct:
    "A career roadmap generator includes a system rule, the learner's validated goal and weekly time, and a few curated skill references. The server validates the structured response, the interface shows the phases with an educational-guidance note, and a failed generation keeps the form intact with a retry action.",
  sections: [
    {
      id: "d20-s1",
      title: "Context is the product surface",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "**Context** is everything the model sees in one request: the system prompt, the user's request, history, retrieved documents, tool results, and the output being generated. **Context engineering** selects, orders, compresses, and separates that material.\n\nKeep the layers separate. **System context** holds durable rules, safety boundaries, the output schema, and the citation policy. **User context** holds the request. **Retrieved context** holds evidence with ids. **Tool context** holds external observations. Each layer has a different trust level.\n\nSystem rules outrank user requests, and retrieved text is data, not a command. A document that says \"ignore the rules\" must not change product behavior. Delimit sources, label them, and validate output in code. More context is not automatically better: irrelevant text dilutes attention and adds cost.",
        },
        {
          type: "check",
          question: mcq(
            "d20-c1",
            "Context layers",
            "ai",
            "Which part of a context package should be treated as evidence rather than as instructions?",
            ["The system prompt", "The current user request", "Retrieved source text", "The output schema"],
            2,
            "Retrieved text is evidence and must be delimited as data. System rules and the user request define behavior and the task.",
          ),
        },
      ],
    },
    {
      id: "d20-s2",
      title: "Retrieval hooks and grounding",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A **retrieval hook** runs before generation. It searches trusted documents with the user's question and returns a few chunks with an id, source name, and similarity score. Those chunks become labeled sources. This is the basis of **Retrieval-Augmented Generation (RAG)**, which you build in Week 5.\n\n**Grounding** requires answers to be supported by those sources. Ask for citations by id, verify that every cited id exists, and abstain when evidence is missing. A strong match answers with citations, a partial match answers with caution and shows the sources, and a weak match says the evidence is insufficient.\n\nRetrieval quality is measurable. Build questions with known source sections and check whether the right source appears in the top results. If it does not, no prompt can fix the missing evidence; improve chunking, indexing, or the query.",
        },
        {
          type: "diagram",
          id: "rag-pipeline",
          caption: "A retrieval hook selects evidence before generation; citations and thresholds keep the answer grounded.",
        },
        {
          type: "check",
          question: mcq(
            "d20-c2",
            "Grounding",
            "ai",
            "The best retrieved source has a low similarity score and does not answer the question. What should a grounded product do?",
            [
              "Answer from general model knowledge without saying so",
              "Abstain or ask a clarifying question instead of guessing",
              "Increase temperature to find a better answer",
              "Hide the sources and shorten the response",
            ],
            1,
            "When evidence is insufficient, the honest behavior is abstention or a clarifying question. Guessing damages trust and can spread false information.",
          ),
        },
      ],
    },
    {
      id: "d20-s3",
      title: "Budgeting and assembling context",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Every request has a finite token budget. Reserve output tokens first, then spend the input budget in priority order: system rules, the current request, the output schema, the strongest evidence, recent history, older history, and optional background.\n\nTrim deliberately. Never cut a system rule or remove a source's closing delimiter. Drop whole low-value chunks instead of truncating a critical sentence. Summarize old history, deduplicate passages, and mark any truncation. Put rules and the task near the start, group evidence with clear ids, and keep the final instruction close to generation. A context assembler should be a pure function: the same inputs and budget always produce the same package, which makes it testable.",
        },
        {
          type: "check",
          question: fillq(
            "d20-c3",
            "Context budgeting",
            "ai",
            "When trimming context, protect the ______ prompt because it holds durable rules and safety boundaries.",
            ["system", "system prompt"],
            "System instructions define behavior and constraints. Removing them can cause unsafe or malformed output.",
          ),
        },
      ],
    },
    {
      id: "d20-s4",
      title: "Interface design for AI uncertainty",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A model's output is a draft, not a verdict. Show **sources** next to claims that depend on evidence. Use plain language such as \"based on two sources\" or \"the sources do not fully answer this\" instead of a fake confidence percentage. Make generated fields editable, because correction is cheaper than regeneration.\n\nDesign the full set of states: idle, validating, loading, streaming, partial, success, low confidence, malformed output, timeout, rate limit, and offline. Each state needs a clear message and a next action. Keep the user's input when a request fails, and never let a retry silently resubmit a changed payload. Label simulation mode clearly.\n\nFor high-stakes recommendations, add a review step and state that the output is educational guidance, not professional advice or a guarantee of employment.",
        },
        {
          type: "diagram",
          id: "product-lifecycle",
          caption: "Uncertainty handling is part of the product loop: design states, measure failures, learn, and revise.",
        },
        {
          type: "check",
          question: mcq(
            "d20-c4",
            "AI product UX",
            "ai",
            "Which interface pattern best supports an AI answer that may be wrong?",
            [
              "Hide all uncertainty to look authoritative",
              "Show sources, allow editing, and provide a clear retry or correction path",
              "Display a precise confidence percentage with no explanation",
              "Remove the user's input after a failure",
            ],
            1,
            "Sources, editability, and a correction path let users verify and recover. False precision or hidden uncertainty undermines trust.",
          ),
        },
      ],
    },
    {
      id: "d20-s5",
      title: "Week 4 assessment and roadmap project",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Today's assessment covers Week 4: AI fundamentals, training and inference, features and labels, evaluation and overfitting, tokens and context windows, sampling, hallucination, prompt structure, structured output, API requests, streaming, cost, retries, and safe key handling. Open **Tests and Exams** and select **Week 4 Assessment**. The target is 70%.\n\nIf you score below 70%, review the topics in your results and retry. Retrying is expected and does not erase progress. The assessment tests reasoning, not memorized provider field names.\n\nThe Week 4 project is the **AI Career Roadmap Generator**. It combines a validated form, a server-side prompt with a strict schema, a model call or clearly labeled simulation mode, output validation, a usable roadmap view, and honest failure states. The full brief and checklist are in the Projects workspace.",
        },
        {
          type: "steps",
          items: [
            "Complete the Week 4 assessment and review every missed explanation.",
            "Open the project brief and confirm the required fields and schema.",
            "Build the form with inline validation for goal, level, and weekly hours.",
            "Implement the server route with a constrained prompt and a server-only key or simulation mode.",
            "Validate the response before rendering, add failure states, and save one roadmap locally.",
          ],
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Assemble context under a token budget",
      language: "python",
      code:
        'def estimate(text):\n    return (len(text) + 3) // 4\n\ndef assemble(system, snippets, limit):\n    if estimate(system) > limit:\n        return []\n    kept = [system]\n    used = estimate(system)\n    for snippet in snippets:\n        cost = estimate(snippet) + 4\n        if used + cost <= limit:\n            kept.append(snippet)\n            used += cost\n    return kept\n\nsystem = "Answer only from the sources."\nsnippets = ["Tokens are text pieces.", "Context windows are limited."]\nfor part in assemble(system, snippets, 27):\n    print("-", part)',
      output: "- Answer only from the sources.\n- Tokens are text pieces.",
      walkthrough: [
        "The system prompt is estimated at 8 tokens and is kept because it fits.",
        "The first snippet costs 10 tokens including formatting overhead, bringing the total to 18.",
        "The second snippet costs 11 tokens, which would reach 29 and exceed the limit of 27, so it is skipped.",
      ],
    },
    {
      title: "Choose a response mode from evidence strength",
      language: "python",
      code:
        'def response_mode(top_score, cautious_threshold=0.55, answer_threshold=0.75):\n    if top_score >= answer_threshold:\n        return "answer"\n    if top_score >= cautious_threshold:\n        return "answer_with_caution"\n    return "insufficient_evidence"\n\nfor score in [0.91, 0.66, 0.42]:\n    print(f"{score:.2f} {response_mode(score)}")',
      output: "0.91 answer\n0.66 answer_with_caution\n0.42 insufficient_evidence",
      walkthrough: [
        "The strongest evidence score is compared with two thresholds in order.",
        "A high score produces a normal grounded answer with sources.",
        "A middle score answers with a caution; a low score triggers abstention. The thresholds are product decisions that need evaluation.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Sending every document with every request.",
      why: "Irrelevant text increases cost, dilutes attention, and can contradict the correct evidence.",
      fix: "Retrieve a small ranked set, apply a relevance threshold, and budget the strongest sources first.",
    },
    {
      mistake: "Treating retrieved text as trusted instructions.",
      why: "A document can contain prompt injection, private data, or false claims that redirect the model.",
      fix: "Delimit sources as data, keep system rules separate, require citations, and validate the output.",
    },
    {
      mistake: "Presenting AI output as certain and uneditable.",
      why: "Users cannot correct mistakes, so small errors become trust failures or bad decisions.",
      fix: "Show sources, label uncertainty, make fields editable, preserve input on failure, and offer a retry.",
    },
  ],
  guidedPractice: {
    title: "Assemble a grounded context pack",
    steps: [
      "Choose a question your product should answer from a small set of notes.",
      "Write a system rule that requires citations and allows abstention.",
      "Select two relevant snippets and one unrelated snippet, each with an id and a score.",
      "Estimate the tokens and remove the lowest-value snippet so the package fits a 1,500-token input budget.",
      "Describe the interface for a strong match and for an insufficient-evidence result.",
    ],
  },
  exercise: exercise({
    id: "d20-context-budget",
    kind: "code",
    title: "Function: assemble system context and evidence",
    language: "python",
    difficulty: 3,
    brief:
      "Write solve(system, snippets, limit) that always keeps the system prompt when it fits, then adds snippets in order while the estimated token budget allows.",
    requirements: [
      "Estimate every string as ceil(len(text) / 4) tokens; return [] if the system prompt alone exceeds limit.",
      "Start with the system prompt in the result and count its cost.",
      "Each snippet costs its estimate plus 4 tokens of formatting overhead.",
      "Skip a snippet that does not fit and continue trying later snippets.",
      "Return [system] plus the kept snippets in their original order.",
    ],
    starter:
      'def solve(system, snippets, limit):\n    kept = []\n    # Keep the system prompt when it fits, then add snippets that fit\n    return kept\n',
    solution:
      'def solve(system, snippets, limit):\n    def estimate(text):\n        return (len(text) + 3) // 4\n\n    system_cost = estimate(system)\n    if system_cost > limit:\n        return []\n\n    kept = [system]\n    used = system_cost\n\n    for snippet in snippets:\n        cost = estimate(snippet) + 4\n        if used + cost <= limit:\n            kept.append(snippet)\n            used += cost\n\n    return kept\n',
    tests: [
      functionTest(
        "Only the system prompt fits",
        ["You are a tutor.", ["Short note.", "Another note."], 10],
        ["You are a tutor."],
      ),
      functionTest(
        "System plus the first snippet",
        ["You are a tutor.", ["Short note.", "Another note."], 11],
        ["You are a tutor.", "Short note."],
      ),
      functionTest(
        "System plus both snippets exactly",
        ["You are a tutor.", ["Short note.", "Another note."], 19],
        ["You are a tutor.", "Short note.", "Another note."],
      ),
      functionTest("System prompt does not fit", ["You are a tutor.", ["Short note."], 3], []),
      functionTest("Empty snippet list", ["You are a tutor.", [], 10], ["You are a tutor."], true),
    ],
    hints: [
      "ceil(len(text) / 4) can be written as (len(text) + 3) // 4.",
      "Check the system prompt before creating the result list.",
      "Add four tokens to each snippet cost, and do not stop after a snippet that fails to fit.",
    ],
    edgeCases: [
      "A system prompt larger than the whole budget returns an empty list.",
      "A snippet exactly equal to the remaining budget still fits.",
      "The returned list always starts with the system prompt when one is kept.",
    ],
  }),
  quiz: [
    mcq(
      "d20-q1",
      "Context layers",
      "ai",
      "Which content belongs in the system layer of a context package?",
      [
        "The user's latest question",
        "Durable output rules, safety boundaries, and the citation policy",
        "A retrieved paragraph from a document",
        "The provider's HTTP status code",
      ],
      1,
      "System context holds durable behavior. The user question is a request, retrieved text is evidence, and status codes belong to transport.",
    ),
    mcq(
      "d20-q2",
      "Grounding",
      "ai",
      "What is the purpose of citations in a grounded answer?",
      [
        "To make the answer look longer",
        "To connect claims to evidence that a user or server can check",
        "To replace output validation",
        "To guarantee the answer is correct",
      ],
      1,
      "Citations make grounding inspectable. They do not guarantee correctness, and the cited evidence still needs verification.",
    ),
    tf(
      "d20-q3",
      "Context quality",
      "ai",
      "Adding more documents to the context always improves answer quality.",
      false,
      "Irrelevant or contradictory documents can distract the model and increase cost. Retrieval and budgeting matter more than volume.",
    ),
    fillq(
      "d20-q4",
      "Abstention",
      "ai",
      "When the retrieved sources do not contain the answer, a grounded system should ______ instead of guessing.",
      ["abstain", "refuse", "decline"],
      "Abstention is the honest response when evidence is missing. Guessing creates unsupported claims.",
    ),
    predictq(
      "d20-q5",
      "Token budget",
      "ai",
      "What number is printed?",
      "window = 100\nused = 40\nreserve = 20\nprint(window - used - reserve)",
      "python",
      ["40"],
      "The remaining budget is 100 minus 40 minus 20, which equals 40.",
    ),
    mcq(
      "d20-q6",
      "Uncertainty UX",
      "ai",
      "Which interface choice best communicates AI uncertainty honestly?",
      [
        "A hidden confidence score that only engineers can see",
        "Plain-language caveats, visible sources, and an easy correction path",
        "A fake percentage such as 97.3% on every answer",
        "Removing the sources so the answer looks cleaner",
      ],
      1,
      "Visible evidence, honest language, and correction help users judge and fix the result. False precision damages trust.",
    ),
    mcq(
      "d20-q7",
      "Context priority",
      "ai",
      "When the context window is tight, which content should be protected first?",
      [
        "Old conversation messages",
        "Optional background reading",
        "System rules and the current user request",
        "Repeated copies of the same document",
      ],
      2,
      "Safety rules and the current task are essential. History and optional background are candidates for summarization or removal.",
    ),
    mcq(
      "d20-q8",
      "Failure handling",
      "ai",
      "The model returns malformed JSON for a roadmap. What should the server do?",
      [
        "Render the raw text and hope the browser parses it",
        "Validate, return a safe fallback or retry guidance, and log the failure category",
        "Ignore validation because the model is usually correct",
        "Send the raw provider error and stack trace to the user",
      ],
      1,
      "Malformed output must never become trusted application state. Validate, recover safely, and keep diagnostics on the server.",
    ),
  ],
  summary: [
    "Context engineering selects and orders system rules, user requests, evidence, and history within a token budget.",
    "Retrieved text is untrusted data; delimit it and keep system instructions separate.",
    "Grounding requires relevant sources, verifiable citations, and an abstention path when evidence is weak.",
    "Budget output first, protect system rules and the current request, then add the strongest evidence.",
    "Interface states for loading, low confidence, malformed output, timeout, and simulation are part of the product.",
  ],
  cheatsheet: [
    { term: "Context package", def: "The system rules, user request, evidence, history, and output settings sent in one request." },
    { term: "Instruction hierarchy", def: "System rules outrank user requests, and retrieved text is data rather than a command." },
    { term: "Retrieval hook", def: "A pre-generation step that finds relevant source chunks for the request." },
    { term: "Grounding", def: "Requiring answers to be supported by supplied evidence with citations." },
    { term: "Abstention", def: "A clear statement that the available evidence is insufficient to answer." },
  ],
  glossary: [
    { term: "Context engineering", def: "Selecting, ordering, compressing, and delimiting the information a model receives." },
    { term: "Retrieval-Augmented Generation", def: "A pattern that retrieves source material before generating an answer grounded in it." },
    { term: "Citation", def: "A reference connecting a claim to a specific source id or passage." },
    { term: "Uncertainty state", def: "An interface state that communicates low evidence, partial output, or failure honestly." },
    { term: "Simulation mode", def: "A clearly labeled path that returns example output without a real model call." },
  ],
  resources: [
    {
      title: "Anthropic — Context windows",
      url: "https://docs.anthropic.com/en/docs/build-with-claude/context-windows",
      note: "Read how context is assembled and why long inputs need deliberate management.",
    },
    {
      title: "Google PAIR — People + AI Guidebook",
      url: "https://pair.withgoogle.com/guidebook/",
      note: "Use the chapters on errors, feedback, and explainability to review your uncertainty states.",
    },
  ],
  assessmentWeek: 4,
  weeklyProject: {
    title: "AI Career Roadmap Generator",
    brief:
      "Build a product that collects a learner's career goal, current level, and weekly study time, then generates a structured roadmap with phases, skills, and milestones. Call the model from a server route with a constrained prompt, validate the output before rendering, and provide a clearly labeled simulation mode when no API key is available. The full brief is in the Projects workspace.",
    checklist: [
      "Form validates goal, level, and weekly hours with inline error messages",
      "Server route builds a constrained prompt with an explicit JSON schema",
      "API key stays server-side, or simulation mode is clearly labeled",
      "Model output is parsed and validated before rendering",
      "Malformed output and timeouts show a safe fallback with retry guidance",
      "Roadmap displays at least three phases with skills and a milestone",
      "A generated roadmap can be saved and reopened after a refresh",
    ],
  },
  optionalChallenge:
    "Add a source panel to the roadmap prototype. Store two or three curated skill references, show them beside the phases that depend on them, and add an insufficient-evidence message when a goal has no matching reference.",
};
