import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day35: Lesson = {
  day: 35,
  week: 7,
  title: "Product iteration and weekly assessment",
  subtitle: "Use feedback, experiments, and decision logs to improve a product safely and ship small changes with confidence.",
  domains: ["product"],
  minutes: 120,
  objectives: [
    "Explain how feedback loops combine interviews, analytics, and product judgment.",
    "Design a small experiment with a clear hypothesis, metric, and decision rule.",
    "Use a decision log to record what changed, why, and what evidence was used.",
    "Complete the Week 7 assessment and define an improvement plan for the capstone project.",
  ],
  prerequisites: [
    "Days 31-34: product thinking, planning, UI/UX, and metrics",
    "Basic Python comparisons and functions (Days 3 and 5)",
  ],
  why: "The first version of a product is a starting point, not the finish line. Product iteration is how teams learn from real use and make the product better without guessing. For AI products, iteration must be careful because a prompt or UI change can improve one case and break another. A clear feedback loop, small experiments, and decision records help you improve quality while staying honest about trade-offs.",
  analogy:
    "Iterating on a product is like adjusting a recipe after serving it to real diners. You taste it yourself, but you also watch what people actually finish, ask where it was confusing, and change one thing at a time. If you change every ingredient at once, you do not know what helped.",
  simpler:
    "Build a small version, watch how people use it, learn what is confusing or valuable, then make one small improvement. Write down what you changed and why.",
  telugu:
    "Product iteration అంటే users నుండి feedback తీసుకుని product ని చిన్న చిన్న మార్పులతో మెరుగుపరచడం. Interviews, analytics, experiments ఉపయోగించి ఏ change నిజంగా useful인지 తెలుసుకుంటాం. ప్రతి నిర్ణయాన్ని decision log లో రాస్తే తరువాత ఎందుకు ఆ change చేసామో స్పష్టంగా ఉంటుంది.",
  realProduct:
    "An AI Career Roadmap Generator may produce plans that are too generic. By reviewing feedback and metrics, the team might learn that users abandon the form at the weekly-hours field. A small iteration could improve the label and example, then measure whether completion rate improves without increasing generation failures.",
  sections: [
    {
      id: "d35-s1",
      title: "Feedback loops and interviews",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **feedback loop** is a cycle of building, observing, learning, and deciding what to do next. Feedback can come from several sources: user interviews, support messages, usability tests, analytics, and direct observation.\n\nA **user interview** is a structured conversation to understand a person's context, goals, and pain points. Good interview questions ask about real past behavior, not just hypothetical opinions. \"Tell me how you planned your learning last week\" usually gives better evidence than \"Would you use this feature?\"\n\nFeedback should be interpreted carefully. One loud comment is not the same as a pattern. Combine qualitative feedback (what people say and struggle with) with quantitative signals (what people actually do).",
        },
        {
          type: "diagram",
          id: "product-lifecycle",
          caption: "Iteration is a cycle: build, observe, learn, and decide the next small improvement.",
        },
        {
          type: "compare",
          leftTitle: "Weak interview question",
          left: [
            "Would you like an AI roadmap app?",
            "Do you think this feature is cool?",
            "Would you pay for this someday?",
          ],
          rightTitle: "Stronger interview question",
          right: [
            "How did you decide what to learn last time?",
            "Where did you get stuck during this task?",
            "What did you do when the plan did not fit your schedule?",
          ],
        },
        {
          type: "callout",
          tone: "tip",
          title: "Look for patterns",
          content:
            "When reviewing feedback, group similar comments together. A pattern across several users is usually more useful than a single dramatic opinion.",
        },
        {
          type: "check",
          question: mcq(
            "d35-c1",
            "User interviews",
            "product",
            "Which interview question is most likely to produce useful evidence?",
            [
              "Would you definitely use this app every day?",
              "Can you walk me through how you chose what to study last week?",
              "Is this the best design you have ever seen?",
              "Do you promise to recommend this product?",
            ],
            1,
            "It asks about real past behavior. The other questions invite guesses, praise, or promises that may not match actual behavior.",
          ),
        },
      ],
    },
    {
      id: "d35-s2",
      title: "Experiments and analytics review",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **experiment** is a controlled way to test whether a change improves a specific outcome. A simple experiment starts with a **hypothesis**: a clear statement of what you expect to happen and why. For example: \"Adding an example next to weekly hours will increase form completion because users will understand the field.\"\n\nAn experiment also needs a **decision rule**. A decision rule says what result will make you keep, change, or stop the idea. Without a decision rule, teams can cherry-pick the result they like.\n\nAn **analytics review** looks at product metrics after a change. Review more than one metric. A change that increases completions but also increases cost or errors may not be a real improvement.",
        },
        {
          type: "table",
          headers: ["Experiment part", "Example"],
          rows: [
            ["Hypothesis", "Adding an example to the hours field will increase form completion."],
            ["Change", "Show 'Example: 6 hours per week' under the input."],
            ["Primary metric", "Form completion rate."],
            ["Guardrail metric", "Generation success rate and cost per successful roadmap."],
            ["Decision rule", "Keep change if completion improves and guardrails do not get worse."],
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Change one thing at a time",
          content:
            "If you change the prompt, form layout, and model at once, you cannot tell which change caused the result. Small isolated changes make learning clearer.",
        },
        {
          type: "check",
          question: tf(
            "d35-c2",
            "Experiments",
            "product",
            "A good experiment should define what metric will be used to decide the outcome before making the change.",
            true,
            "A decision rule chosen in advance reduces bias and makes the experiment easier to interpret.",
          ),
        },
      ],
    },
    {
      id: "d35-s3",
      title: "Decision logs and shipping small changes",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A **decision log** is a short record of important product decisions. It usually includes the date, decision, context, options considered, evidence, and expected follow-up. Decision logs are useful because teams forget why choices were made.\n\n**Shipping small changes** means releasing improvements in small, safe steps. Small changes are easier to test, review, and roll back. They also make it easier to connect an outcome to a specific change.\n\nFor AI products, a small change might be a prompt adjustment, a stricter output schema, a clearer error message, or a better input label. Even small changes should be checked against a known set of examples before release.",
        },
        {
          type: "code",
          language: "json",
          title: "A simple decision log entry",
          code: `{
  "date": "2026-12-05",
  "decision": "Add an example under weekly hours input",
  "context": "Users hesitated on the hours field during usability tests",
  "evidence": ["3 of 4 test users paused at the field", "Form completion rate was lower than form starts"],
  "options_considered": ["Add example text", "Remove the field", "Use a slider"],
  "expected_impact": "Higher form completion with no change to generation success",
  "follow_up": "Review completion rate and generation success after release"
}`,
          output: "A decision record that explains why a small change was made.",
          explanation:
            "The log captures evidence and alternatives, not just the final choice. The follow-up makes the decision accountable to observed results.",
        },
        {
          type: "check",
          question: fillq(
            "d35-c3",
            "Decision logs",
            "product",
            "A record that captures what was decided, why, and what evidence was used is called a decision ____.",
            ["log", "Log"],
            "A decision log preserves context so future changes can be made with better understanding.",
          ),
        },
      ],
    },
    {
      id: "d35-s4",
      title: "Week 7 assessment and capstone improvement brief",
      minutes: 35,
      blocks: [
        {
          type: "text",
          content:
            "This final section is your Week 7 assessment brief. The assessment checks whether you can think like a product-minded AI engineer: define a problem, plan requirements, design a usable interface, choose meaningful metrics, and propose a safe iteration.\n\nUse the **AI Career Roadmap Generator — Capstone** as your reference product. Your task is not to add random features. Your task is to identify one improvement that would make the product clearer, more reliable, or more useful, then plan how you would test that improvement.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Assessment format",
          content:
            "Complete the Week 7 assessment in the Tests and Exams area. It includes concept questions from Days 31-35 and one practical product-improvement task. The target score is 70%. If you score below target, review the weak areas and retry. Your previous progress remains saved.",
        },
        {
          type: "steps",
          items: [
            "Review your Day 31-34 notes: problem framing, PRDs, UI states, and metrics.",
            "Choose one real friction point in the AI Career Roadmap Generator flow.",
            "Write a problem statement, one user story, and three acceptance criteria for the improvement.",
            "Define one primary metric and one guardrail metric.",
            "Write a short decision log entry for the change you would ship first.",
            "Open Tests and Exams and complete the Week 7 Assessment.",
          ],
        },
        {
          type: "callout",
          tone: "success",
          title: "What good work looks like",
          content:
            "A strong submission is specific and modest. It names a real user problem, proposes a small change, explains how to measure it, and includes a failure or guardrail case. It does not claim unrealistic outcomes.",
        },
        {
          type: "check",
          question: mcq(
            "d35-c4",
            "Iteration planning",
            "product",
            "Which improvement plan is strongest?",
            [
              "Add many new features and hope users like them.",
              "Improve the unclear hours field, measure form completion, and watch generation success as a guardrail.",
              "Change the prompt, UI, model, and pricing at once.",
              "Remove all metrics because they are confusing.",
            ],
            1,
            "It targets a specific problem, uses a primary metric, and includes a guardrail. The other options are unfocused or risky.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "A small experiment plan",
      language: "text",
      code: `Problem: Users start the roadmap form but do not complete it.

Hypothesis: Adding an example under "Weekly study hours" will increase form completion.

Change: Add helper text "Example: 6 hours".

Primary metric: Form completion rate.
Guardrail metrics: Generation success rate, cost per successful roadmap.

Decision rule:
- Keep if completion rate improves and guardrails stay stable.
- Revisit if completion improves but generation failures increase.
- Roll back if completion does not improve.`,
      output: "A small, testable iteration plan.",
      walkthrough: [
        "The problem is based on an observable drop-off.",
        "The hypothesis explains why the change might help.",
        "The primary metric matches the problem.",
        "Guardrails prevent a local improvement from causing hidden damage.",
      ],
    },
    {
      title: "Choosing a variant with code",
      language: "python",
      code: `def choose_variant(baseline_success, variant_success):
    if variant_success > baseline_success:
        return "ship_variant"
    if variant_success < baseline_success:
        return "keep_baseline"
    return "collect_more_data"

print(choose_variant(0.62, 0.71))
print(choose_variant(0.62, 0.55))
print(choose_variant(0.62, 0.62))`,
      output: "ship_variant\nkeep_baseline\ncollect_more_data",
      walkthrough: [
        "The function compares two outcomes using a simple decision rule.",
        "A better variant is shipped.",
        "A worse variant is rejected.",
        "A tie means the evidence is not strong enough, so more data or another metric is needed.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Changing many things at once and declaring victory when a metric moves.",
      why: "You cannot tell which change caused the result, and other metrics may have worsened.",
      fix: "Ship small changes, define one primary metric, and track guardrail metrics.",
    },
    {
      mistake: "Treating one user comment as a complete roadmap.",
      why: "Individual feedback can be useful but may not represent a pattern.",
      fix: "Combine interviews, behavior data, and repeated feedback before making major decisions.",
    },
    {
      mistake: "Making product decisions without recording the reason.",
      why: "Teams lose context and may repeat old mistakes or undo good changes later.",
      fix: "Write a short decision log entry with context, evidence, options, and follow-up.",
    },
  ],
  guidedPractice: {
    title: "Plan one capstone iteration",
    steps: [
      "Pick one friction point in the AI Career Roadmap Generator (for example unclear input, weak empty state, or generic output).",
      "Write a hypothesis for one small improvement.",
      "Define a primary metric and one guardrail metric.",
      "Draft three acceptance criteria for the change.",
      "Write a decision log entry with evidence and follow-up.",
      "List what you would check before shipping the change.",
    ],
  },
  exercise: exercise({
    id: "d35-experiment-decision",
    kind: "code",
    title: "Decide whether to ship a change",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(baseline, variant) that compares two experiment results. Each input is a dictionary with success_rate and cost_per_success_usd. Return \"ship\" if variant success_rate is higher and variant cost_per_success_usd is not higher than baseline. Return \"rollback\" if variant success_rate is lower or variant cost_per_success_usd is higher. Otherwise return \"investigate\".",
    requirements: [
      "Compare success_rate first for improvement or regression.",
      "Do not ship if cost per success is worse (higher) than baseline.",
      "Return one of: ship, rollback, investigate.",
      "Use the exact strings shown in the brief.",
    ],
    starter: `def solve(baseline, variant):
    # Compare success_rate and cost_per_success_usd
    return "investigate"
`,
    solution: `def solve(baseline, variant):
    baseline_success = baseline["success_rate"]
    variant_success = variant["success_rate"]
    baseline_cost = baseline["cost_per_success_usd"]
    variant_cost = variant["cost_per_success_usd"]

    if variant_success < baseline_success or variant_cost > baseline_cost:
        return "rollback"
    if variant_success > baseline_success and variant_cost <= baseline_cost:
        return "ship"
    return "investigate"
`,
    tests: [
      functionTest(
        "Ships better and not more expensive",
        [
          { "success_rate": 0.6, "cost_per_success_usd": 1.2 },
          { "success_rate": 0.72, "cost_per_success_usd": 1.1 },
        ],
        "ship",
      ),
      functionTest(
        "Rolls back worse success",
        [
          { "success_rate": 0.6, "cost_per_success_usd": 1.2 },
          { "success_rate": 0.55, "cost_per_success_usd": 1.0 },
        ],
        "rollback",
      ),
      functionTest(
        "Investigates equal outcome",
        [
          { "success_rate": 0.6, "cost_per_success_usd": 1.2 },
          { "success_rate": 0.6, "cost_per_success_usd": 1.2 },
        ],
        "investigate",
      ),
      functionTest(
        "Rolls back higher cost",
        [
          { "success_rate": 0.7, "cost_per_success_usd": 1.2 },
          { "success_rate": 0.7, "cost_per_success_usd": 1.5 },
        ],
        "rollback",
        true,
      ),
    ],
    hints: [
      "Read the four values from the two dictionaries first.",
      "Check rollback conditions before shipping.",
      "If there is no clear improvement, return investigate.",
    ],
    edgeCases: [
      "Higher cost per success should roll back even if success rate is not worse.",
      "Equal metrics should return investigate.",
      "A small improvement in success with equal cost is enough to ship by this rule.",
    ],
  }),
  quiz: [
    mcq(
      "d35-q1",
      "Feedback loops",
      "product",
      "What is a feedback loop in product development?",
      [
        "A way to avoid user input",
        "A cycle of building, observing, learning, and deciding next steps",
        "A database backup process",
        "A design color palette",
      ],
      1,
      "A feedback loop uses evidence from use and observation to guide the next product decision.",
    ),
    tf(
      "d35-q2",
      "User interviews",
      "product",
      "Questions about real past behavior are often more useful than hypothetical questions about future use.",
      true,
      "Past behavior gives more concrete evidence. Hypothetical promises can be unreliable.",
    ),
    fillq(
      "d35-q3",
      "Experiments",
      "product",
      "A clear statement of what you expect a change to improve is called a ____.",
      ["hypothesis", "Hypothesis"],
      "A hypothesis states the expected effect of a change and gives the experiment a clear purpose.",
    ),
    mcq(
      "d35-q4",
      "Experiments",
      "product",
      "Why use a guardrail metric?",
      [
        "To make the experiment look complex",
        "To ensure an improvement in one area does not harm another important area",
        "To avoid measuring the main metric",
        "To replace user feedback",
      ],
      1,
      "Guardrails protect important qualities such as cost, reliability, or error rate while you optimize a primary metric.",
    ),
    predictq(
      "d35-q5",
      "Decision rule",
      "product",
      "What is the output?",
      "baseline = 0.5\nvariant = 0.5\nprint('ship' if variant > baseline else 'investigate')",
      "python",
      ["investigate"],
      "The variant is not better than baseline, so the condition is false and the code prints investigate.",
      1,
    ),
    mcq(
      "d35-q6",
      "Decision logs",
      "product",
      "What should a decision log include?",
      [
        "Only the final answer",
        "Context, decision, evidence, and follow-up",
        "A list of every file in the project",
        "Only positive feedback",
      ],
      1,
      "A good decision log captures why the decision was made and how it will be evaluated later.",
    ),
    tf(
      "d35-q7",
      "Shipping changes",
      "product",
      "Shipping small changes makes it easier to understand impact and roll back safely.",
      true,
      "Small changes reduce risk and make cause-and-effect easier to observe.",
    ),
    mcq(
      "d35-q8",
      "Week 7 assessment",
      "product",
      "Which capstone improvement is best scoped for a small iteration?",
      [
        "Rebuild the whole product as a mobile, desktop, and VR platform.",
        "Add clearer helper text to the hours field and measure form completion.",
        "Add ten new AI models without evaluation.",
        "Remove error handling to make the code shorter.",
      ],
      1,
      "It is a small, testable change with a clear metric and low risk. The other options are too broad or harmful.",
    ),
  ],
  summary: [
    "Feedback loops combine user interviews, analytics, and observation to guide product decisions.",
    "Experiments need a hypothesis, a primary metric, guardrails, and a decision rule.",
    "Decision logs preserve the reason for a change and make follow-up possible.",
    "Small, safe changes are easier to test, learn from, and roll back.",
    "Week 7 assessment focuses on improving the capstone with clear product reasoning.",
  ],
  cheatsheet: [
    { term: "Feedback loop", def: "Build, observe, learn, and decide the next change." },
    { term: "Hypothesis", def: "A clear statement of what change should improve and why." },
    { term: "Guardrail metric", def: "A metric watched to prevent harm while improving another metric." },
    { term: "Decision log", def: "A record of what was decided, why, and what to review later." },
    { term: "Iteration", def: "Improving a product through small, evidence-based changes." },
    { term: "Rollback", def: "Reversing a change when it causes regressions or poor results." },
  ],
  glossary: [
    { term: "Qualitative feedback", def: "Descriptive feedback from words, observations, or interviews." },
    { term: "Quantitative feedback", def: "Numeric feedback from metrics, counts, or rates." },
    { term: "Primary metric", def: "The main metric used to judge whether a change succeeded." },
    { term: "Experiment", def: "A controlled test of a product change against a decision rule." },
    { term: "Follow-up", def: "A planned check after a decision to see whether it had the expected effect." },
  ],
  resources: [
    {
      title: "Nielsen Norman Group — User Interviews",
      url: "https://www.nngroup.com/articles/user-interviews/",
      note: "Practical guidance on asking about real behavior and avoiding leading questions.",
    },
    {
      title: "Atlassian — Product requirements and iteration practices",
      url: "https://www.atlassian.com/agile/product-management",
      note: "Use as a high-level reference for planning and iterative product work. Focus on small, testable changes.",
    },
    {
      title: "Google PAIR Guidebook — Test and iterate",
      url: "https://pair.withgoogle.com/guidebook/",
      note: "Relevant for AI product iteration: evaluate changes, watch for failures, and improve based on evidence.",
    },
  ],
  assessmentWeek: 7,
  weeklyProject: {
    title: "AI Career Roadmap Generator — Capstone",
    brief:
      "Improve the AI Career Roadmap Generator with one focused product iteration. Use Week 7 skills to identify a real user problem, define the scope, plan acceptance criteria, review the UI states, and choose metrics that show whether the improvement helped. The full capstone brief and checklist are in the Projects workspace.",
    checklist: [
      "Names one specific user segment and problem to improve",
      "Includes a user story with at least three acceptance criteria",
      "Designs or updates loading, empty, error, and success states where relevant",
      "Defines one primary metric and one guardrail metric",
      "Includes a small experiment or before/after evaluation plan",
      "Records a decision log entry with evidence and follow-up",
      "Keeps the change narrow and testable",
    ],
  },
  optionalChallenge:
    "Run a mock usability test on your roadmap generator with one person. Record three observations, turn one into a small change, and write a decision log entry for it.",
};
