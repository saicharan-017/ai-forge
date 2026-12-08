import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day31: Lesson = {
  day: 31,
  week: 7,
  title: "Product thinking for AI builders",
  subtitle: "Learn to define real user problems, test assumptions, and choose a narrow product worth building.",
  domains: ["product"],
  minutes: 120,
  objectives: [
    "Distinguish a user problem from a proposed solution and explain why the difference matters.",
    "Describe a target user segment and a job to be done using concrete evidence and assumptions.",
    "Prioritize product ideas using impact and effort instead of personal preference alone.",
    "Define a narrow, useful AI product scope with clear assumptions and success signals.",
  ],
  prerequisites: [
    "Week 6: understanding of AI agents, tools, and workflow constraints",
    "Basic comfort reading and writing simple Python functions (Days 1-5)",
  ],
  why: "AI tools make building fast, but speed does not guarantee usefulness. Product thinking helps you decide what problem is worth solving, for whom, and what evidence would show the solution actually helps. Without this, teams often build impressive demos that nobody needs. For an AI product engineer, good product judgment prevents wasted effort and makes technical choices easier to defend.",
  analogy:
    "Building a product is like planning a meal for real guests instead of cooking whatever ingredients look exciting. A solution-first approach starts with a fancy recipe and hopes someone likes it. A problem-first approach asks who is coming, what they need, what they cannot eat, and how much time you have. The meal can still be creative, but it is useful because it fits the people and the situation.",
  simpler:
    "Start with the person's problem, not your idea. Find out who has the problem, what they are trying to get done, and what would prove your idea helps. Then build the smallest version that can be useful.",
  telugu:
    "Product thinking అంటే ముందుగా user సమస్యను అర్థం చేసుకోవడం. మన idea మాత్రమే కాదు, ఏ user కు ఏ problem ఉందో, వారు ఏమి సాధించాలనుకుంటున్నారో స్పష్టంగా తెలుసుకోవాలి. చిన్నగా ప్రారంభించి, నిజమైన evidence తో నిర్ణయాలు తీసుకుంటే మంచి AI product తయారవుతుంది.",
  realProduct:
    "A product like Google Maps did not start as \"use GPS and maps.\" It addressed a practical job: help someone get from one place to another with confidence. Features such as traffic rerouting matter because they reduce uncertainty during that job. An AI career roadmap product has the same challenge: the value is not generating text, but helping a learner choose a realistic next step.",
  sections: [
    {
      id: "d31-s1",
      title: "Problems, solutions, and jobs to be done",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **problem** is a difficulty a person experiences while trying to achieve something. A **solution** is one possible way to reduce that difficulty. Beginners often mix these up. \"Build an AI chatbot\" is a solution. \"Students do not know which skill to learn next for a target role\" is closer to a problem.\n\nA useful way to frame problems is **Jobs to Be Done** (JTBD). A job to be done describes what a person is trying to accomplish in a situation. It is not the same as a feature request. For example, a learner's job might be: \"When I have one hour to study, help me pick the next useful task so I do not waste time deciding.\"\n\nA **user segment** is a specific group of users who share similar context and needs. \"Everyone\" is too broad. A better segment is \"final-year students with limited coding experience preparing for entry-level software roles.\" Narrow segments make it easier to understand the problem and test whether your product helps.",
        },
        {
          type: "diagram",
          id: "product-lifecycle",
          caption: "Product work moves from understanding a need to building, learning, and improving.",
        },
        {
          type: "compare",
          leftTitle: "Solution-first",
          left: [
            "Starts with a feature or technology",
            "Assumes users want it",
            "Hard to measure real value",
            "Example: \"Let's add an AI agent\"",
          ],
          rightTitle: "Problem-first",
          right: [
            "Starts with a user struggle and context",
            "States assumptions and looks for evidence",
            "Defines a useful outcome",
            "Example: \"Learners abandon planning because options feel overwhelming\"",
          ],
        },
        {
          type: "callout",
          tone: "tip",
          title: "A simple problem statement",
          content:
            "Try this format: For [user segment], who need to [job], the current difficulty is [problem], which causes [impact]. Keep it specific and avoid naming your solution in the first sentence.",
        },
        {
          type: "check",
          question: mcq(
            "d31-c1",
            "Problem framing",
            "product",
            "Which statement is a problem statement rather than a solution?",
            [
              "Build a mobile app with chat and notifications.",
              "Use a large language model to generate weekly plans.",
              "New learners spend too long choosing what to study next and often stop before starting.",
              "Add a dashboard with five charts.",
            ],
            2,
            "Option C describes the user's difficulty and its effect. The other options describe features or technologies.",
          ),
        },
      ],
    },
    {
      id: "d31-s2",
      title: "Assumptions, evidence, and scope",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "An **assumption** is something you believe is true but have not proven. Every product starts with assumptions. Common assumptions include: users have this problem, users care enough to solve it, users can use the product, and the product can deliver the promised outcome.\n\n**Evidence** is information that supports or weakens an assumption. Evidence can come from interviews, support messages, observation, existing behavior, small experiments, or usage data. Evidence does not need to be perfect, but you should label its strength honestly. A quote from one person is weaker evidence than a pattern seen across several people.\n\n**Scope** is the boundary of what you will build now. Good scope protects focus. For AI products, scope should also include what the system will not do. For example, a roadmap generator might produce a draft plan but not claim to guarantee a job outcome.",
        },
        {
          type: "table",
          headers: ["Assumption", "Risk if wrong", "Lightweight evidence"],
          rows: [
            ["Learners are confused about next steps", "Product solves a minor issue", "Interview 5 learners and look for repeated planning pain"],
            ["Users will trust a generated roadmap", "Low adoption", "Test a sample roadmap and ask whether it feels clear and realistic"],
            ["A weekly plan is enough to start", "Users still feel stuck", "Offer a one-week plan and see whether users can begin a task"],
            ["AI output can be structured reliably", "Broken user experience", "Run sample prompts and validate output format"],
          ],
        },
        {
          type: "callout",
          tone: "warning",
          title: "Be careful with fake certainty",
          content:
            "Do not invent numbers to make an assumption look strong. If you have not measured something, say so. A clear assumption with unknown evidence is more honest than a confident claim with no support.",
        },
        {
          type: "steps",
          items: [
            "Write the user segment and the job to be done.",
            "List the top three assumptions that must be true for the product to help.",
            "For each assumption, write what evidence would increase confidence.",
            "Choose one assumption to test before building the full product.",
            "Cut features that do not help test that assumption.",
          ],
        },
        {
          type: "check",
          question: tf(
            "d31-c2",
            "Assumptions and evidence",
            "product",
            "An assumption becomes evidence just because the team strongly believes it.",
            false,
            "Belief is not evidence. Evidence is observed information such as user behavior, interview patterns, or test results that supports or challenges the assumption.",
          ),
        },
      ],
    },
    {
      id: "d31-s3",
      title: "Prioritization with impact and effort",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "When you have many ideas, you need a way to choose. **Prioritization** means deciding what to do now, later, or not at all. A simple method is **impact versus effort**.\n\n**Impact** is how much a feature is expected to improve the user outcome or product goal. **Effort** is the time and complexity needed to build and maintain it. A good early choice is often high impact and low or medium effort. Low-impact, high-effort ideas can wait.\n\nPrioritization is not only about speed. For AI features, also consider risk: can the model fail in a confusing way, leak data, or produce unreliable output? A feature with moderate impact but high uncertainty may need a smaller experiment before full build.",
        },
        {
          type: "code",
          language: "python",
          title: "A tiny impact/effort score",
          code:
            "features = [\n    {\"name\": \"Goal form\", \"impact\": 5, \"effort\": 2},\n    {\"name\": \"Social feed\", \"impact\": 2, \"effort\": 5},\n    {\"name\": \"Save roadmap\", \"impact\": 4, \"effort\": 2},\n]\n\nfor item in features:\n    score = item[\"impact\"] - item[\"effort\"]\n    print(item[\"name\"], score)",
          output: "Goal form 3\nSocial feed -3\nSave roadmap 2",
          explanation:
            "This is a simple scoring model, not a perfect decision maker. It helps make trade-offs visible. Teams should still discuss user value, risk, and dependencies.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Scores support judgment",
          content:
            "A score can help you compare options, but it cannot replace product judgment. If two items score similarly, choose the one that better tests your most important assumption or unblocks learning.",
        },
        {
          type: "check",
          question: predictq(
            "d31-c3",
            "Impact and effort",
            "product",
            "What does this code print?",
            "impact = 4\neffort = 1\nprint(impact - effort)",
            "python",
            ["3"],
            "The score subtracts effort from impact: 4 - 1 equals 3.",
            1,
          ),
        },
      ],
    },
    {
      id: "d31-s4",
      title: "Defining a narrow useful AI product",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **narrow product** solves one clear problem for one clear user segment. Narrow does not mean unambitious. It means the first version is small enough to build, test, and improve.\n\nFor an AI career roadmap generator, a narrow useful version might: collect a goal, current skill level, and weekly time; generate a draft roadmap; and let the user save it. It does not need social features, mobile apps, or many AI personas on day one.\n\nA good product definition includes a **success signal**. A success signal is an observable sign that the product helped. For example: the user completes the form, generates a roadmap, saves it, and marks one milestone as started. This is not proof of career success, but it is evidence that the product was usable and valuable enough to try.",
        },
        {
          type: "realWorld",
          content:
            "When teams build AI products, a common failure is starting with model choice instead of user outcome. A smaller model with a clear form, good validation, and a save button can be more useful than a complex agent that produces impressive but unstructured output.",
        },
        {
          type: "mistake",
          mistake: "Defining the product as \"an AI platform for everyone.\"",
          why: "The audience, problem, and success criteria become unclear, so every feature seems possible and nothing is easy to test.",
          fix: "Name one user segment, one job, one core workflow, and one success signal for the first version.",
        },
        {
          type: "check",
          question: fillq(
            "d31-c4",
            "Product scope",
            "product",
            "A version of a product that is small enough to build and learn from is often called a minimum viable ____.",
            ["product", "Product"],
            "MVP stands for minimum viable product. It is the smallest version that can test whether the product idea delivers useful value.",
            1,
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Turning a vague idea into a problem statement",
      language: "json",
      code: `{
  "idea": "Build an AI career coach app",
  "user_segment": "Final-year students with limited project experience",
  "job_to_be_done": "Choose a realistic next learning step for a target role",
  "problem": "They see too many learning options and cannot tell which one fits their time and current level",
  "impact": "They delay starting and practice inconsistently",
  "first_scope": "Generate one 4-week roadmap based on goal, level, and weekly hours"
}`,
      output:
        "A narrow problem statement that can guide a small first release.",
      walkthrough: [
        "The idea is kept, but it is no longer the starting point; the user and problem come first.",
        "The segment is specific enough to interview and design for.",
        "The job to be done explains what the user wants to accomplish, not which feature to build.",
        "The first scope is small and testable, which makes implementation and evaluation realistic.",
      ],
    },
    {
      title: "Scoring features with impact and effort",
      language: "python",
      code: `def prioritize(features):
    ranked = []
    for item in features:
        score = item["impact"] - item["effort"]
        ranked.append({"name": item["name"], "score": score})
    return sorted(ranked, key=lambda x: x["score"], reverse=True)

features = [
    {"name": "Goal input form", "impact": 5, "effort": 2},
    {"name": "Roadmap generator", "impact": 5, "effort": 3},
    {"name": "Animated avatar", "impact": 1, "effort": 4},
]

print(prioritize(features))`,
      output:
        "[{'name': 'Goal input form', 'score': 3}, {'name': 'Roadmap generator', 'score': 2}, {'name': 'Animated avatar', 'score': -3}]",
      walkthrough: [
        "Each feature gets a simple score based on impact minus effort.",
        "The function returns a sorted list so the highest-value option appears first.",
        "The animated avatar scores poorly because it costs effort without strong user value.",
        "The result is a decision aid; a team would still consider risk and dependencies.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Starting with a technology choice such as \"we should use an agent\" before defining the user problem.",
      why: "Technology is a means, not the outcome. You may build a complex system that does not solve a real need.",
      fix: "Write the problem, user segment, and success signal first. Then choose the simplest technology that can support that outcome.",
    },
    {
      mistake: "Treating every user request as equally important.",
      why: "A long feature list hides trade-offs and makes the first release unfocused.",
      fix: "Compare requests by impact, effort, and risk. Pick the smallest set that tests the core assumption.",
    },
    {
      mistake: "Using vague success criteria like \"users will love it.\"",
      why: "You cannot observe or test vague feelings directly, so the team cannot learn whether the product works.",
      fix: "Define observable signals such as completed setup, saved roadmap, or a returned user session.",
    },
  ],
  guidedPractice: {
    title: "Define a narrow AI product",
    steps: [
      "Choose one target user segment for an AI learning or career product.",
      "Write one problem statement in the format: For [segment], who need to [job], the current difficulty is [problem].",
      "List three assumptions behind your idea and mark which one is riskiest.",
      "Write one piece of evidence you could collect this week without building the full product.",
      "List five possible features and score each from 1 to 5 for impact and 1 to 5 for effort.",
      "Select the top two features for a first version and write one success signal.",
    ],
  },
  exercise: exercise({
    id: "d31-feature-prioritization",
    kind: "code",
    title: "Prioritize product features",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(features) that takes a list of feature dictionaries and returns them sorted by priority. Each result item must include name and score, where score is impact minus effort. Sort by score descending; if scores tie, keep the original order.",
    requirements: [
      "Do not mutate the input list order in a way that breaks ties unexpectedly.",
      "Each input item has name, impact, and effort keys.",
      "Return a list of dictionaries with name and score keys.",
      "Use score = impact - effort.",
    ],
    starter: `def solve(features):
    # Build a ranked list of {"name": ..., "score": ...}
    ranked = []
    return ranked
`,
    solution: `def solve(features):
    ranked = []
    for index, item in enumerate(features):
        score = item["impact"] - item["effort"]
        ranked.append({"name": item["name"], "score": score, "_index": index})
    ranked.sort(key=lambda x: (-x["score"], x["_index"]))
    return [{"name": item["name"], "score": item["score"]} for item in ranked]
`,
    tests: [
      functionTest(
        "Ranks by impact minus effort",
        [[
          { "name": "Goal form", "impact": 5, "effort": 2 },
          { "name": "Social feed", "impact": 2, "effort": 5 },
          { "name": "Save roadmap", "impact": 4, "effort": 2 },
        ]],
        [
          { "name": "Goal form", "score": 3 },
          { "name": "Save roadmap", "score": 2 },
          { "name": "Social feed", "score": -3 },
        ],
      ),
      functionTest(
        "Keeps original order on tie",
        [[
          { "name": "Profile", "impact": 3, "effort": 1 },
          { "name": "Reminders", "impact": 4, "effort": 2 },
          { "name": "Export", "impact": 2, "effort": 0 },
        ]],
        [
          { "name": "Profile", "score": 2 },
          { "name": "Reminders", "score": 2 },
          { "name": "Export", "score": 2 },
        ],
      ),
      functionTest(
        "Handles empty list",
        [[]],
        [],
      ),
    ],
    hints: [
      "Loop through features and compute impact - effort for each one.",
      "When sorting, use a key that puts higher scores first.",
      "For ties, include the original index as a second sort key.",
    ],
    edgeCases: [
      "An empty feature list should return an empty list.",
      "Features with equal scores must keep their original order.",
      "Negative scores are possible when effort is larger than impact.",
    ],
  }),
  quiz: [
    mcq(
      "d31-q1",
      "Problem framing",
      "product",
      "Which option best describes a user problem?",
      [
        "Add a chatbot to the homepage.",
        "Users cannot quickly decide what to study next with limited time.",
        "Use vector search for recommendations.",
        "Create a settings page with toggles.",
      ],
      1,
      "A problem describes the user's difficulty. The other options are solution ideas or implementation choices.",
    ),
    tf(
      "d31-q2",
      "Jobs to be done",
      "product",
      "A job to be done focuses on what the user is trying to accomplish in a situation.",
      true,
      "Jobs to Be Done frames the user's goal and context, which helps teams avoid jumping straight to features.",
    ),
    mcq(
      "d31-q3",
      "Assumptions",
      "product",
      "What is an assumption in product planning?",
      [
        "A fact proven by production metrics",
        "A belief that still needs evidence",
        "A legal requirement",
        "A deployed feature",
      ],
      1,
      "Assumptions are beliefs that may be reasonable but are not yet proven. They should be tested with evidence.",
    ),
    fillq(
      "d31-q4",
      "Prioritization",
      "product",
      "A simple prioritization score can be calculated as impact minus ____.",
      ["effort", "Effort"],
      "Impact minus effort is a basic way to compare options. It highlights work that may deliver value without unnecessary complexity.",
    ),
    predictq(
      "d31-q5",
      "Impact and effort scoring",
      "product",
      "What is the output?",
      "features = [{\"name\": \"Save\", \"impact\": 4, \"effort\": 2}]\nprint(features[0][\"impact\"] - features[0][\"effort\"])",
      "python",
      ["2"],
      "The score is impact minus effort: 4 - 2 equals 2.",
      1,
    ),
    mcq(
      "d31-q6",
      "Scope",
      "product",
      "Why is a narrow first version useful?",
      [
        "It guarantees the product will never need changes.",
        "It makes the product easier to build, test, and learn from.",
        "It removes the need to talk to users.",
        "It means no future features are allowed.",
      ],
      1,
      "A narrow scope reduces complexity and helps teams learn from a real, testable version. It does not freeze the product forever.",
    ),
    tf(
      "d31-q7",
      "Evidence",
      "product",
      "If you have no measured data yet, you should invent plausible numbers so the plan looks convincing.",
      false,
      "Invented numbers create false confidence. It is better to label assumptions clearly and describe what evidence is still needed.",
    ),
    mcq(
      "d31-q8",
      "AI product definition",
      "product",
      "Which first version is the narrowest useful scope for an AI career roadmap generator?",
      [
        "A global social network for careers with AI chat, video, and hiring.",
        "A form that collects goal, level, and time, then generates and saves one draft roadmap.",
        "An autonomous agent that manages a user's whole career without review.",
        "A marketplace with payments, mentors, and live classes.",
      ],
      1,
      "Option B focuses on one clear workflow and can be tested quickly. The others add large scope and risk before the core value is proven.",
    ),
  ],
  summary: [
    "A problem describes the user's difficulty; a solution is one possible response to it.",
    "Jobs to be done and user segments make product decisions specific and testable.",
    "Assumptions should be written down and checked with honest evidence.",
    "Impact and effort scoring helps prioritize, but it does not replace judgment.",
    "A narrow first version makes it easier to learn whether an AI product is useful.",
  ],
  cheatsheet: [
    { term: "User problem", def: "The difficulty a user faces while trying to achieve a goal." },
    { term: "Job to be done", def: "What a user is trying to accomplish in a specific situation." },
    { term: "Assumption", def: "A belief that needs evidence before being treated as fact." },
    { term: "Evidence", def: "Observed information that supports or weakens an assumption." },
    { term: "Impact", def: "How much a feature is expected to improve the user outcome." },
    { term: "Scope", def: "The boundary of what the current version will and will not include." },
  ],
  glossary: [
    { term: "User segment", def: "A specific group of users with similar needs or context." },
    { term: "Prioritization", def: "Deciding what work should be done now, later, or not at all." },
    { term: "Success signal", def: "An observable sign that a product is helping users." },
    { term: "MVP", def: "Minimum viable product: the smallest version that can test a product idea." },
    { term: "Risk", def: "The chance that an assumption is wrong or a feature causes harm or failure." },
  ],
  resources: [
    {
      title: "Atlassian — Writing user stories and product requirements",
      url: "https://www.atlassian.com/agile/project-management/user-stories",
      note: "Read for the problem-first framing around user needs. It also prepares you for Day 32 planning.",
    },
    {
      title: "Google PAIR Guidebook — Define the problem",
      url: "https://pair.withgoogle.com/guidebook/",
      note: "Use the problem-definition mindset for AI features: confirm the user need before choosing a model or agent.",
    },
    {
      title: "Nielsen Norman Group — Usability Heuristics (for product clarity)",
      url: "https://www.nngroup.com/articles/ten-usability-heuristics/",
      note: "Optional context for thinking about clarity and user feedback. Full UI/UX details come on Day 33.",
    },
  ],
  optionalChallenge:
    "Write a one-page product brief for a narrow AI study planner. Include the segment, problem, three assumptions, one risky assumption to test first, and a three-feature MVP scope.",
};
