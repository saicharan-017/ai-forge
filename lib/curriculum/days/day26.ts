import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, multi, predictq, tf } from "../helpers";

export const day26: Lesson = {
  day: 26,
  week: 6,
  title: "Introduction to AI agents",
  subtitle: "Model the observe-plan-act loop, set goals and limits, and know when a plain workflow beats an agent.",
  domains: ["agents", "ai"],
  minutes: 120,
  objectives: [
    "Define an AI agent and distinguish it from a model call or a fixed workflow.",
    "Trace the observe, plan, act loop and explain what stops it.",
    "Describe the roles of goals, tools, and memory in an agent system.",
    "Compare reactive and planning behavior and choose the simpler design when possible.",
    "Identify common failure modes and the guardrail that limits each.",
  ],
  prerequisites: ["Day 19: calling an LLM API with messages", "Day 23: retrieval-augmented generation"],
  why: "An agent is the difference between a model that answers a question and a system that completes a task. Most production failures are not model failures; they are loop failures, permission failures, and unclear goals. Learning the structure before the framework lets you build systems you can test, bound, and explain.",
  analogy:
    "A junior research assistant with a checklist and a phone receives one goal: prepare a short brief on a competitor. They look at what they have, decide the next step, call someone, read the reply, and repeat. A good manager also gives them a deadline, a budget, a list of people they may call, and a rule that nothing goes to a client without review.",
  simpler:
    "An agent is a loop: look at the situation, choose the next step, take it, then look again. A normal program follows a path you wrote in advance. An agent chooses the path while it runs, so it needs a clear goal and hard limits.",
  telugu:
    "AI agent అంటే లక్ష్యాన్ని చేరుకోవడానికి observe, plan, act అనే చక్రంలో పని చేసే వ్యవస్థ. ఇది tools ఉపయోగించి ప్రతి అడుగు తర్వాత ఫలితాన్ని చూసి తదుపరి అడుగు ఎంచుకుంటుంది. మంచి agent కు స్పష్టమైన goal, step limit, మరియు approval rules ఉండాలి.",
  realProduct:
    "Coding assistants read files, run tests, and edit code before answering. Support tools read a ticket and draft a reply, but a person approves refunds or account changes. The loop creates the value; limits and approval gates create the safety.",
  sections: [
    {
      id: "d26-s1",
      title: "What makes a system an agent",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **AI agent** is a system where a language model chooses actions in a loop to reach a goal, using tools that read or change the world. Three properties separate it from a chat response: a **goal** describing a finished state, **tools** the model may call, and a **loop** that feeds each result back so the model can decide again.\n\nA single model call maps input to output. A **workflow** is a fixed sequence you designed, such as validate, summarize, save. An agent differs because the model selects the next step at runtime. That flexibility helps open-ended tasks and hurts when the procedure is already known.\n\nAn agent is not a smarter model. It is an architecture around a model. The model supplies judgment; your code supplies tools, limits, logging, and the definition of done.",
        },
        {
          type: "table",
          headers: ["System", "Who chooses the path", "Best for"],
          rows: [
            ["Single call", "Nobody; one request, one response", "Classification, extraction, a short answer"],
            ["Workflow", "You, in code or a workflow tool", "Repeated procedures with known steps"],
            ["Agent", "The model, step by step", "Open tasks where the next step depends on findings"],
          ],
        },
        {
          type: "diagram",
          id: "agent-loop",
          caption: "A goal enters the loop. The agent observes, plans, acts through a tool, and repeats until a stop condition is met.",
        },
        {
          type: "check",
          question: mcq(
            "d26-c1",
            "Agent definition",
            "agents",
            "Which system is an AI agent?",
            [
              "A prompt that rewrites one paragraph",
              "A script that always validates, summarizes, and saves",
              "A loop where a model chooses tool calls and sees each result",
              "A search box that returns database rows",
            ],
            2,
            "An agent has a goal, tools, and a loop where the model selects the next action. The script follows a path fixed in advance.",
          ),
        },
      ],
    },
    {
      id: "d26-s2",
      title: "The loop and its stop conditions",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Observe** collects the current state: the request, the previous tool result, and relevant memory. **Plan** chooses the next action and its arguments. **Act** executes it through a tool and records the result, which becomes the next observation.\n\nThe loop needs a **stop condition**. Reliable agents stop on success, a step limit, a time limit, or a cost limit, whichever comes first. A model that says it is done is a signal, not proof. Verify the finished state in code, such as checking that a file exists or a draft passed validation. Without a step cap, a confused model can repeat one action until the budget is gone. Write the loop yourself once before using a framework so you can see where the model decision ends and your control begins.",
        },
        {
          type: "code",
          language: "python",
          title: "A loop with a visible trace",
          code:
            "steps = ['search the notes', 'summarize the result', 'draft a reply']\nfor number, step in enumerate(steps, start=1):\n    print(f'step {number}: observe -> plan -> act: {step}')\nprint('stop: draft ready for human review')",
          output:
            "step 1: observe -> plan -> act: search the notes\nstep 2: observe -> plan -> act: summarize the result\nstep 3: observe -> plan -> act: draft a reply\nstop: draft ready for human review",
          explanation:
            "The trace makes each turn visible. In a real agent the list would not be fixed; the model would choose each step. The final print separates doing work from taking an external action.",
        },
        {
          type: "check",
          question: tf(
            "d26-c2",
            "Agent loop",
            "agents",
            "An agent should keep looping until the model says the goal is complete, even with no step limit.",
            false,
            "The model statement is not a reliable stop condition. Use a verified completion check plus hard caps on steps, time, and cost.",
          ),
        },
      ],
    },
    {
      id: "d26-s3",
      title: "Goals, tools, and memory",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **goal** should name an observable outcome, such as a reply that cites the refund policy or a summary under 150 words. Vague goals cause wandering, and a goal without scope expands the task.\n\n**Tools** are functions with names, descriptions, and typed inputs. A read tool fetches; a write tool changes. Start with the smallest set of read-only tools that can finish the task. Every extra tool increases the chance of a wrong call and the damage it can cause.\n\n**Memory** is information kept beyond the current request. **Short-term memory** is the conversation and recent results inside the context window. **Long-term memory** lives in a database or vector index and is retrieved when relevant. Memory is not free: stale context can mislead as easily as missing context.",
        },
        {
          type: "table",
          headers: ["Memory type", "Lives where", "Example"],
          rows: [
            ["Short-term", "Inside the current context window", "The request and the last three results"],
            ["Long-term", "External store such as a database", "Saved preferences or past decisions"],
            ["Procedural", "In the prompt or configuration", "Rules for formatting a reply"],
          ],
        },
        {
          type: "check",
          question: fillq(
            "d26-c3",
            "Agent components",
            "agents",
            "A function the agent is allowed to call is called a ____.",
            "tool",
            "Tools are the agent's only way to read or change the world. Describing and limiting them is central to agent safety.",
          ),
        },
      ],
    },
    {
      id: "d26-s4",
      title: "Planning, failure modes, and when not to use an agent",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **reactive** agent chooses the next action from the current observation without a multi-step plan. It is fast, cheap, and easy to test. A **planning** agent decomposes the goal first, executes the steps, and sometimes revises the plan. Planning helps when steps depend on each other, such as research before drafting, but it adds cost and a new failure mode: a confident plan can be wrong and the agent may follow it after the evidence changes.\n\nFailures repeat across products: looping on one action, calling a tool with malformed arguments, trusting a wrong result, forgetting the goal, overflowing context, or taking an unapproved action. Guardrails are ordinary software controls, not model instructions. A step cap limits looping, schema validation rejects bad arguments, a timeout stops a slow tool, an allowlist limits available tools, and approval gates pause external effects.\n\nMany tasks do not need an agent. If the steps are known, write a workflow. If one well-prompted call with a schema can do the job, use that call. If every run requires an irreversible action, keep a person in the loop.",
        },
        {
          type: "table",
          headers: ["Failure", "Symptom", "Guardrail"],
          rows: [
            ["Loop", "Same call repeats", "Step cap and repeated-state detection"],
            ["Bad arguments", "Tool raises a type error", "Schema validation before execution"],
            ["Goal drift", "Agent works on the wrong task", "Restate the goal and check success each turn"],
            ["Runaway cost", "Token use grows quickly", "Token and time budgets with early stop"],
            ["Unsafe side effect", "Email sent or record deleted", "Approval gate and least-privilege tools"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d26-c4",
            "Agent suitability",
            "agents",
            "Which task best fits an agent rather than a fixed workflow?",
            [
              "Renaming every file using one pattern",
              "Investigating a ticket across several sources, then drafting a reply",
              "Converting a CSV with known columns to JSON",
              "Sending the same reminder every Monday",
            ],
            1,
            "The support task needs the next step to depend on what each source returns. The others have a known sequence.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "A loop with a step budget",
      language: "python",
      code:
        "def run_agent(plan, max_steps):\n    log = []\n    for step in plan:\n        if len(log) >= max_steps:\n            log.append('stop: budget exhausted')\n            break\n        log.append('act: ' + step)\n    else:\n        log.append('stop: plan complete')\n    return log\n\nplan = ['search notes', 'summarize', 'draft reply']\nfor line in run_agent(plan, 2):\n    print(line)",
      output: "act: search notes\nact: summarize\nstop: budget exhausted",
      walkthrough: [
        "The plan lists steps, but the loop still enforces a maximum number of actions.",
        "When the budget is spent, the loop breaks and records an explicit stop reason.",
        "The for-else block runs only when no break happened, so a finished plan gets a different reason.",
      ],
    },
    {
      title: "Choosing the simplest architecture",
      language: "python",
      code:
        "def needs_agent(task):\n    if task['risk'] == 'high' and not task['human_review']:\n        return 'blocked: add approval'\n    if not task['tools_needed']:\n        return 'single prompt'\n    if task['steps_known'] and task['same_every_time']:\n        return 'workflow'\n    return 'agent with limits'\n\ntasks = [\n    {'name': 'weekly report', 'steps_known': True, 'same_every_time': True, 'tools_needed': True, 'risk': 'low', 'human_review': False},\n    {'name': 'summarize one note', 'steps_known': True, 'same_every_time': True, 'tools_needed': False, 'risk': 'low', 'human_review': False},\n    {'name': 'refund customer', 'steps_known': False, 'same_every_time': False, 'tools_needed': True, 'risk': 'high', 'human_review': False},\n    {'name': 'research competitor pricing', 'steps_known': False, 'same_every_time': False, 'tools_needed': True, 'risk': 'low', 'human_review': False},\n]\nfor task in tasks:\n    print(task['name'], '->', needs_agent(task))",
      output:
        "weekly report -> workflow\nsummarize one note -> single prompt\nrefund customer -> blocked: add approval\nresearch competitor pricing -> agent with limits",
      walkthrough: [
        "High-risk tasks without review are blocked before architecture is discussed.",
        "No tools means a single prompt is simpler than an agent or a workflow.",
        "A known repeated sequence becomes a workflow; only open-ended research stays an agent.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Writing an agent loop with no maximum number of steps.",
      why: "A confused model can repeat an action, and each repetition costs money and time.",
      fix: "Set a step limit, a timeout, and a cost budget. Stop and report the unfinished goal on exhaustion.",
    },
    {
      mistake: "Giving write, send, and delete tools to a task that only needs reading.",
      why: "Every extra tool widens the damage from one wrong decision.",
      fix: "Start read-only. Add each write tool only when required, with validation and approval.",
    },
    {
      mistake: "Treating the agent's plan or its claim of completion as proof.",
      why: "The model can believe it finished while the output is missing or malformed.",
      fix: "Verify the finished state in code and show evidence such as a saved id or a passing check.",
    },
  ],
  guidedPractice: {
    title: "Design one agent on paper",
    steps: [
      "Pick a repeated study task, such as turning notes into a weekly summary.",
      "Write one observable goal sentence and one sentence naming what is out of scope.",
      "List the read-only tools needed. Add a write tool only if the task truly requires one.",
      "Write the stop conditions: success check, maximum steps, timeout, and approval point.",
      "Implement a Python function returning the next action from a state dictionary, then test three states.",
    ],
  },
  exercise: exercise({
    id: "d26-next-action",
    kind: "code",
    title: "Deterministic agent step selector",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(state) that returns the next action as [action, target step, reason]. Use an empty string for target when no step applies.",
    requirements: [
      "If every step is done or the list is empty, return ['finish', '', 'goal_complete'].",
      "Otherwise, if steps_taken is at least max_steps, return ['stop', '', 'budget_exhausted'].",
      "Select the first step whose done value is False.",
      "If it needs context and context_ready is False, return ['retrieve', name, 'missing_context'].",
      "Otherwise return ['act', name, 'next_step'].",
    ],
    starter:
      "def solve(state):\n    steps = state['steps']\n    if all(step['done'] for step in steps):\n        return ['finish', '', 'goal_complete']\n    # Add the budget check, then choose the first unfinished step.\n    return ['stop', '', 'not_implemented']\n",
    solution:
      "def solve(state):\n    steps = state['steps']\n    if all(step['done'] for step in steps):\n        return ['finish', '', 'goal_complete']\n    if state['steps_taken'] >= state['max_steps']:\n        return ['stop', '', 'budget_exhausted']\n    for step in steps:\n        if not step['done']:\n            if step['needs_context'] and not state['context_ready']:\n                return ['retrieve', step['name'], 'missing_context']\n            return ['act', step['name'], 'next_step']\n    return ['finish', '', 'goal_complete']\n",
    tests: [
      functionTest(
        "Needs context first",
        [
          {
            goal: "summarize notes",
            steps: [
              { name: "collect sources", done: false, needs_context: true },
              { name: "write summary", done: false, needs_context: false },
            ],
            context_ready: false,
            steps_taken: 0,
            max_steps: 6,
          },
        ],
        ["retrieve", "collect sources", "missing_context"],
      ),
      functionTest(
        "Context available",
        [
          {
            goal: "summarize notes",
            steps: [
              { name: "collect sources", done: false, needs_context: true },
              { name: "write summary", done: false, needs_context: false },
            ],
            context_ready: true,
            steps_taken: 0,
            max_steps: 6,
          },
        ],
        ["act", "collect sources", "next_step"],
      ),
      functionTest(
        "Budget exhausted",
        [
          {
            goal: "summarize notes",
            steps: [{ name: "write summary", done: false, needs_context: false }],
            context_ready: true,
            steps_taken: 6,
            max_steps: 6,
          },
        ],
        ["stop", "", "budget_exhausted"],
      ),
      functionTest(
        "Empty plan is complete",
        [{ goal: "nothing to do", steps: [], context_ready: false, steps_taken: 0, max_steps: 3 }],
        ["finish", "", "goal_complete"],
      ),
    ],
    hints: [
      "all() over an empty list is True, so an empty plan already counts as finished.",
      "Check completion before the budget so a finished task is never reported as stopped.",
      "Only the first unfinished step matters; later steps are not considered yet.",
    ],
    edgeCases: [
      "An empty steps list finishes immediately.",
      "A finished plan wins over an exhausted budget.",
      "A later step needing context must not block an earlier step that does not.",
    ],
  }),
  quiz: [
    mcq(
      "d26-q1",
      "Agent definition",
      "agents",
      "What separates an agent from a single model call?",
      [
        "It always uses a larger model",
        "It loops while the model selects tool actions and observes results",
        "It stores every answer in a database",
        "It produces longer text",
      ],
      1,
      "The loop plus tool choice is the defining structure; model size and output length do not make an agent.",
    ),
    mcq(
      "d26-q2",
      "Agent limits",
      "agents",
      "Which stopping strategy is safest for a production agent?",
      [
        "Stop only when the model says it is done",
        "Stop after a fixed time with no other checks",
        "Verify the goal state and enforce step, time, and cost caps",
        "Run until the user closes the browser",
      ],
      2,
      "Your code should verify completion, while hard caps protect against loops and runaway cost.",
    ),
    tf(
      "d26-q3",
      "Planning",
      "agents",
      "Every agent must write a complete multi-step plan before its first action.",
      false,
      "Reactive agents choose one action at a time. Planning is optional and belongs only where dependencies require it.",
    ),
    predictq(
      "d26-q4",
      "Agent loop",
      "agents",
      "What is printed?",
      "plan = ['search', 'read', 'reply']\ndone = ['search']\nfor step in plan:\n    if step not in done:\n        print('act:', step)\n        break",
      "python",
      ["act: read"],
      "The loop skips the completed search step, prints the first unfinished step, then breaks.",
    ),
    fillq(
      "d26-q5",
      "Agent loop",
      "agents",
      "The three stages of the agent loop are observe, plan, and ____.",
      "act",
      "Observe gathers state, plan chooses a step, and act executes it. The result becomes the next observation.",
    ),
    mcq(
      "d26-q6",
      "Failure modes",
      "agents",
      "An agent keeps calling the same search tool with identical arguments. What should you add first?",
      [
        "A larger context window",
        "A repeated-state check and a hard step limit",
        "A second model to praise the first",
        "A longer system prompt",
      ],
      1,
      "Repetition is a loop failure. Detect the repeated state and stop, then inspect why the result was not accepted.",
    ),
    tf(
      "d26-q7",
      "Agent suitability",
      "agents",
      "For a task with a fixed sequence of steps, a deterministic workflow is usually safer than an agent.",
      true,
      "A fixed path is easier to test and cannot wander. Use an agent only where the next step depends on findings.",
    ),
    multi(
      "d26-q8",
      "Guardrails",
      "agents",
      "Which controls belong in a production agent? Select all that apply.",
      [
        "A maximum number of steps",
        "An allowlist of tools per user",
        "Approval before external side effects",
        "A prompt asking the model to never make mistakes",
      ],
      [0, 1, 2],
      "Step caps, allowlists, and approval gates are enforceable controls. A prompt request is not a guarantee.",
    ),
  ],
  summary: [
    "An agent is a model choosing actions in a loop with tools, a goal, and a stop condition.",
    "Observe, plan, act repeats until the goal is verified or a limit is reached.",
    "Goals must be observable; tools should start read-only; memory must be relevant.",
    "Reactive decisions are cheaper, while planning helps only with real dependencies.",
    "Step caps, validation, allowlists, timeouts, and approval gates are the core guardrails.",
  ],
  cheatsheet: [
    { term: "Agent loop", def: "Observe state, plan the next action, act through a tool, then observe the result." },
    { term: "Goal", def: "An observable finished state with clear scope." },
    { term: "Tool", def: "A named function with typed inputs that the agent may call." },
    { term: "Short-term memory", def: "Recent messages and tool results inside the context window." },
    { term: "Reactive agent", def: "Chooses one action from the current observation without a full plan." },
    { term: "Step cap", def: "A hard maximum on loop iterations that prevents runaway execution." },
  ],
  glossary: [
    { term: "AI agent", def: "A system where a model selects actions in a loop to reach a goal using tools." },
    { term: "Observation", def: "The current information available to the agent, including tool results." },
    { term: "Long-term memory", def: "Information stored outside the model context and retrieved when relevant." },
    { term: "Goal drift", def: "A failure where the agent works on a related but incorrect task." },
    { term: "Guardrail", def: "A software control that limits what an agent can do or how long it runs." },
  ],
  resources: [
    {
      title: "Anthropic — Building effective agents",
      url: "https://www.anthropic.com/engineering/building-effective-agents",
      note: "Read the workflow versus agent distinction and when not to use an agent.",
    },
    {
      title: "Hugging Face — Introducing smolagents",
      url: "https://huggingface.co/blog/smolagents",
      note: "Read the loop and code-agent explanation. Focus on structure, not the library API.",
    },
    {
      title: "LangChain — Agents",
      url: "https://python.langchain.com/docs/concepts/agents/",
      note: "Compare agent loops with fixed chains. No installation is required.",
    },
  ],
  optionalChallenge:
    "Extend solve(state) to return ['replan', '', 'blocked_step'] when the first unfinished step has failed three times. Add two tests and explain why replanning is safer than retrying forever.",
};
