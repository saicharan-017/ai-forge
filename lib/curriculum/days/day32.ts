import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day32: Lesson = {
  day: 32,
  week: 7,
  title: "Product planning and requirements",
  subtitle: "Turn a product idea into clear requirements, acceptance criteria, milestones, and risk-aware plans.",
  domains: ["product"],
  minutes: 120,
  objectives: [
    "Explain the purpose of a PRD and the core elements it should contain.",
    "Write user stories with clear acceptance criteria and a definition of done.",
    "Break work into milestones while identifying dependencies and risks.",
    "Scope an AI feature so its behavior, limits, and validation steps are explicit.",
  ],
  prerequisites: [
    "Day 31: problem framing, assumptions, scope, and prioritization",
    "Basic Python functions and dictionaries (Days 2 and 5)",
  ],
  why: "A good idea becomes buildable only when the team agrees on what is being made and how success will be checked. Product planning creates that shared understanding. For AI features, planning is especially important because model behavior can be uncertain. Clear requirements, acceptance criteria, and risk plans reduce confusion and prevent teams from shipping vague or unsafe behavior.",
  analogy:
    "Product planning is like giving a builder a blueprint before construction starts. \"Build a nice house\" is too vague. A blueprint shows rooms, measurements, materials, and inspection checks. The builder can still make good decisions, but everyone knows what is being built and how to verify it is done.",
  simpler:
    "Planning means writing down what to build, who it is for, what counts as done, and what could go wrong. It turns a fuzzy idea into steps a team can actually build and test.",
  telugu:
    "Product planning లో మనం ఏమి build చేయాలి, ఎవరి కోసం చేయాలి, ఏ పరిస్థితిలో అది complete అవుతుందో స్పష్టంగా రాస్తాం. User stories, acceptance criteria, milestones ఉపయోగించి పనిని చిన్న భాగాలుగా విభజిస్తారు. AI feature అయితే దాని limits మరియు risks కూడా ముందుగానే ప్లాన్ చేయాలి.",
  realProduct:
    "When a team adds an AI summary feature to a document app, they need more than a prompt. They must define where the summary appears, what inputs are allowed, how long it can be, what happens on failure, and how reviewers know it is acceptable. Planning makes the feature testable instead of subjective.",
  sections: [
    {
      id: "d32-s1",
      title: "PRDs and user stories",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "A **PRD** (Product Requirements Document) is a document that explains what a product or feature should do and why. It does not need to be long, but it should be clear. A practical PRD usually includes the problem, target user, goals, non-goals, requirements, constraints, risks, and how success will be measured.\n\nA **user story** is a short requirement written from the user's perspective. A common format is: \"As a [type of user], I want [capability], so that [benefit].\" The value of a story is not the template itself. The value is that it forces you to name the user and the outcome.\n\n**Non-goals** are things you intentionally will not do in this version. Non-goals prevent scope creep, which is when a project keeps growing until it becomes hard to finish.",
        },
        {
          type: "table",
          headers: ["PRD element", "Question it answers", "Example (career roadmap app)"],
          rows: [
            ["Problem", "Why does this matter?", "Learners struggle to pick the next practical learning step."],
            ["Target user", "Who is this for?", "Beginner learner planning for an entry-level tech role."],
            ["Goal", "What should improve?", "User can generate and save a realistic draft roadmap."],
            ["Non-goal", "What is out of scope?", "No job guarantee, no mentor marketplace."],
            ["Constraint", "What limits the solution?", "Must handle model failure with a clear fallback."],
          ],
        },
        {
          type: "callout",
          tone: "tip",
          title: "Good stories are small",
          content:
            "If a story takes many unrelated steps to verify, it is probably too large. Split it into smaller stories that each deliver one clear piece of user value.",
        },
        {
          type: "check",
          question: mcq(
            "d32-c1",
            "User stories",
            "product",
            "Which user story is most useful?",
            [
              "As a developer, I want to use AI.",
              "Build roadmap generation quickly.",
              "As a learner, I want to enter my goal and weekly time so that I can get a realistic draft roadmap.",
              "Make the app better and modern.",
            ],
            2,
            "Option C names the user, the capability, and the benefit. The other options are vague or written from the builder's perspective.",
          ),
        },
      ],
    },
    {
      id: "d32-s2",
      title: "Acceptance criteria and definition of done",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "A user story says what is needed. **Acceptance criteria** say how we know it works. Acceptance criteria are specific conditions that can be tested. They reduce ambiguity between product, design, and engineering.\n\nA common format is Given/When/Then: \"Given a logged-in learner, when they submit a goal and weekly hours, then the system shows a draft roadmap.\" You do not have to use this format every time, but your criteria must be observable.\n\nThe **Definition of Done** (DoD) is a shared checklist for when work is truly complete. A feature is not done just because code was written. DoD may include tests passing, error states handled, accessibility checked, documentation updated, and review completed.",
        },
        {
          type: "code",
          language: "json",
          title: "A story with acceptance criteria",
          code: `{
  "story": "As a learner, I want to save my roadmap so that I can continue later.",
  "acceptance_criteria": [
    "Given a generated roadmap, when I click Save, then the roadmap appears in my saved list.",
    "Given a saved roadmap, when I reopen the app, then I can open the same roadmap again.",
    "Given a storage error, when save fails, then I see an error message and my roadmap remains visible."
  ],
  "definition_of_done": [
    "Acceptance criteria pass",
    "Empty and error states reviewed",
    "Basic tests added"
  ]
}`,
          output: "A story becomes testable when criteria describe observable outcomes.",
          explanation:
            "The criteria include a normal case, a persistence case, and a failure case. This makes the expected behavior clearer before coding starts.",
        },
        {
          type: "compare",
          leftTitle: "Vague requirement",
          left: [
            "The save feature should work well.",
            "The AI should be smart.",
            "The page should be user friendly.",
          ],
          rightTitle: "Testable criteria",
          right: [
            "Saved roadmap appears in the list after clicking Save.",
            "The response includes goal, phases, and milestones fields.",
            "The form shows an error when weekly hours are missing.",
          ],
        },
        {
          type: "check",
          question: tf(
            "d32-c2",
            "Definition of done",
            "product",
            "A feature is done as soon as the developer finishes writing code, even if it has not been tested.",
            false,
            "Definition of Done usually includes checks such as tests, review, and handling expected failure cases. Code alone is not enough.",
          ),
        },
      ],
    },
    {
      id: "d32-s3",
      title: "Milestones, dependencies, and risks",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **milestone** is a meaningful checkpoint in a project. Good milestones represent visible progress, such as \"form validates input\" or \"roadmap saves locally.\" They are more useful than vague milestones like \"backend mostly done.\"\n\nA **dependency** is something that must exist before another task can be completed. For example, the UI cannot display saved roadmaps until the storage format is defined. Dependencies affect order and scheduling.\n\nA **risk** is something that could go wrong. Risk planning does not mean predicting everything. It means identifying likely problems and deciding how to reduce them. For AI features, common risks include poor output quality, slow responses, prompt injection, missing context, and high usage cost.",
        },
        {
          type: "diagram",
          id: "product-lifecycle",
          caption: "Planning turns a scoped idea into buildable milestones that can be tested and improved.",
        },
        {
          type: "table",
          headers: ["Risk", "Impact", "Simple mitigation"],
          rows: [
            ["Model returns invalid JSON", "Feature breaks", "Validate schema and show fallback message"],
            ["Roadmap is too generic", "Low user value", "Collect goal, level, and time; test with sample prompts"],
            ["Missing API key", "Generation fails", "Use local simulation fallback in development"],
            ["Scope grows during build", "Missed milestone", "Write non-goals and defer extras to backlog"],
          ],
        },
        {
          type: "check",
          question: fillq(
            "d32-c3",
            "Planning terms",
            "product",
            "A task that must be completed before another task can start is called a ____.",
            ["dependency", "Dependency"],
            "Dependencies determine order. Ignoring them can cause blocked work and unrealistic plans.",
          ),
        },
      ],
    },
    {
      id: "d32-s4",
      title: "Scoping an AI feature",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Scoping an AI feature means defining the feature's input, output, boundaries, and failure behavior. An AI feature should not be described as \"the model figures it out.\" You need to specify what the model receives, what format it must return, and what the application does when the result is missing or invalid.\n\nFor example, a roadmap generator feature may accept `goal`, `currentLevel`, and `hoursPerWeek`. It may return a structured object with phases and milestones. The scope should also say what happens when the model is unavailable: show an error, retry once, or use a local fallback.\n\nGood AI scope includes human review points where needed. If the output influences an important decision, the UI should present it as a draft or recommendation, not as a guaranteed truth.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Plan the failure path",
          content:
            "When planning AI features, include the unhappy path. Ask: What if the response is slow, empty, malformed, unsafe, or irrelevant? A feature without a failure path is incomplete.",
        },
        {
          type: "steps",
          items: [
            "Name the user action that triggers the AI feature.",
            "List the exact inputs the model will receive.",
            "Define the output structure and required fields.",
            "Write acceptance criteria for success, empty result, and failure.",
            "Decide what the user sees when the AI output cannot be trusted.",
          ],
        },
        {
          type: "check",
          question: mcq(
            "d32-c4",
            "AI feature scope",
            "product",
            "Which planning detail is most important for an AI feature?",
            [
              "Only the model name",
              "The input, expected output structure, and failure behavior",
              "A long list of futuristic ideas",
              "The number of animations on the page",
            ],
            1,
            "AI features need clear inputs, outputs, and failure handling so they can be implemented and tested reliably.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "From feature idea to acceptance criteria",
      language: "text",
      code: `Feature: Generate draft roadmap

User story:
As a learner, I want to generate a draft roadmap from my goal and weekly time so that I know what to study next.

Acceptance criteria:
1. Given valid goal, level, and hours, when I submit the form, then I see a roadmap with at least 3 phases.
2. Given missing weekly hours, when I submit the form, then I see a validation message and no AI request is sent.
3. Given a model failure, when generation fails, then I see a clear error message and my form inputs remain.`,
      output: "A testable feature specification with normal, validation, and failure cases.",
      walkthrough: [
        "The story identifies the user, action, and benefit.",
        "Criterion 1 defines the happy path with an observable result.",
        "Criterion 2 prevents bad input from wasting a request and confusing the user.",
        "Criterion 3 plans the failure path so the feature is still usable during errors.",
      ],
    },
    {
      title: "Validating a story plan with Python",
      language: "python",
      code: `def validate_story(story):
    required = ["as_a", "i_want", "so_that", "acceptance_criteria"]
    missing = [field for field in required if not story.get(field)]
    return {
        "valid": len(missing) == 0 and len(story.get("acceptance_criteria", [])) >= 2,
        "missing_fields": missing,
        "criteria_count": len(story.get("acceptance_criteria", [])),
    }

story = {
    "as_a": "learner",
    "i_want": "save a roadmap",
    "so_that": "I can continue later",
    "acceptance_criteria": ["Can save roadmap", "Can reopen roadmap"],
}
print(validate_story(story))`,
      output:
        "{'valid': True, 'missing_fields': [], 'criteria_count': 2}",
      walkthrough: [
        "The function checks for required story fields.",
        "It also checks that there are at least two acceptance criteria.",
        "The result is structured data that can be shown in a tool or test.",
        "This kind of small validator makes planning quality measurable.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Writing acceptance criteria as vague qualities like \"fast\" or \"user-friendly.\"",
      why: "Vague criteria cannot be tested consistently, so team members will interpret them differently.",
      fix: "Use observable conditions: response shown, message displayed, field required, or output contains required fields.",
    },
    {
      mistake: "Planning only the happy path for an AI feature.",
      why: "Model calls can fail, return bad structure, or produce irrelevant output. Ignoring this creates fragile products.",
      fix: "Add criteria for validation errors, model failure, empty results, and unsafe or unusable output.",
    },
    {
      mistake: "Treating every task as independent.",
      why: "Hidden dependencies cause blocked work and unrealistic timelines.",
      fix: "List dependencies explicitly and order milestones so each one unlocks the next.",
    },
  ],
  guidedPractice: {
    title: "Plan one AI feature",
    steps: [
      "Pick one feature for the AI Career Roadmap Generator, such as \"generate roadmap\" or \"save roadmap.\"",
      "Write one user story in As a / I want / So that format.",
      "Write three acceptance criteria, including one failure case.",
      "List a Definition of Done with at least four checks.",
      "Split the work into three milestones and note one dependency.",
      "Identify two risks and one mitigation for each.",
    ],
  },
  exercise: exercise({
    id: "d32-story-validator",
    kind: "code",
    title: "Validate a user story plan",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(story) that checks a user story dictionary. Return a dictionary with keys valid, missing_fields, and criteria_count. A story is valid when as_a, i_want, so_that, and acceptance_criteria are present and acceptance_criteria contains at least 2 items.",
    requirements: [
      "Check for the required fields: as_a, i_want, so_that, acceptance_criteria.",
      "Treat missing, empty string, or empty list values as missing.",
      "Return missing_fields in this order: as_a, i_want, so_that, acceptance_criteria.",
      "Set valid to True only when there are no missing fields and criteria_count is at least 2.",
    ],
    starter: `def solve(story):
    required = ["as_a", "i_want", "so_that", "acceptance_criteria"]
    # Return a dictionary with valid, missing_fields, criteria_count
    pass
`,
    solution: `def solve(story):
    required = ["as_a", "i_want", "so_that", "acceptance_criteria"]
    missing_fields = []
    for field in required:
        value = story.get(field)
        if value is None or value == "" or value == []:
            missing_fields.append(field)
    criteria = story.get("acceptance_criteria")
    criteria_count = len(criteria) if isinstance(criteria, list) else 0
    valid = len(missing_fields) == 0 and criteria_count >= 2
    return {
        "valid": valid,
        "missing_fields": missing_fields,
        "criteria_count": criteria_count,
    }
`,
    tests: [
      functionTest(
        "Valid story",
        [{
          "as_a": "learner",
          "i_want": "save a roadmap",
          "so_that": "I can continue later",
          "acceptance_criteria": ["Roadmap appears in saved list", "Roadmap opens after reload"],
        }],
        { "valid": true, "missing_fields": [], "criteria_count": 2 },
      ),
      functionTest(
        "Missing fields and too few criteria",
        [{
          "as_a": "learner",
          "i_want": "",
          "acceptance_criteria": ["Shows roadmap"],
        }],
        { "valid": false, "missing_fields": ["i_want", "so_that"], "criteria_count": 1 },
      ),
      functionTest(
        "Completely empty story",
        [{}],
        { "valid": false, "missing_fields": ["as_a", "i_want", "so_that", "acceptance_criteria"], "criteria_count": 0 },
      ),
    ],
    hints: [
      "Loop through the required field names in order and collect missing ones.",
      "Check the type of acceptance_criteria before calling len().",
      "valid depends on both missing_fields and criteria_count.",
    ],
    edgeCases: [
      "An empty string should be treated as missing.",
      "An empty acceptance_criteria list should be treated as missing and count as 0.",
      "A story with one criterion is incomplete even if all fields exist.",
    ],
  }),
  quiz: [
    mcq(
      "d32-q1",
      "PRD",
      "product",
      "What is the main purpose of a PRD?",
      [
        "To store database passwords",
        "To explain what should be built, why, and how success will be checked",
        "To replace all tests",
        "To design the company logo",
      ],
      1,
      "A PRD creates shared understanding about the problem, requirements, scope, and validation criteria.",
    ),
    tf(
      "d32-q2",
      "User stories",
      "product",
      "A useful user story should identify the user and the benefit, not just the feature.",
      true,
      "Naming the user and benefit keeps the team focused on outcome rather than only implementation.",
    ),
    fillq(
      "d32-q3",
      "Acceptance criteria",
      "product",
      "The shared checklist that defines when work is truly complete is called the Definition of ____.",
      ["done", "Done"],
      "Definition of Done is a team agreement on what complete means, often including testing, review, and handling edge cases.",
    ),
    mcq(
      "d32-q4",
      "Acceptance criteria",
      "product",
      "Which acceptance criterion is most testable?",
      [
        "The page should feel delightful.",
        "The AI should be very smart.",
        "Given missing weekly hours, when the form is submitted, then a validation message is shown.",
        "Make the roadmap impressive.",
      ],
      2,
      "It describes a specific condition, action, and observable result. The others are subjective.",
    ),
    predictq(
      "d32-q5",
      "Plan validation",
      "product",
      "What is the output?",
      "story = {\"acceptance_criteria\": [\"A\", \"B\", \"C\"]}\nprint(len(story[\"acceptance_criteria\"]))",
      "python",
      ["3"],
      "The list contains three criteria, so len() returns 3.",
      1,
    ),
    mcq(
      "d32-q6",
      "Dependencies",
      "product",
      "Why should dependencies be identified during planning?",
      [
        "They make the project look longer on paper only.",
        "They show which tasks are blocked until other work is complete.",
        "They remove the need for milestones.",
        "They guarantee no risks will happen.",
      ],
      1,
      "Dependencies affect task order. If you ignore them, the plan may look possible but fail during execution.",
    ),
    tf(
      "d32-q7",
      "AI feature planning",
      "product",
      "An AI feature plan should include what happens when the model returns an invalid or empty result.",
      true,
      "Failure paths are part of the feature. AI outputs can be missing, malformed, or low quality.",
    ),
    mcq(
      "d32-q8",
      "Scope",
      "product",
      "Which item is a non-goal for a first roadmap generator release?",
      [
        "Collect goal, level, and weekly time",
        "Generate a draft roadmap",
        "Guarantee a job offer within 30 days",
        "Show an error when generation fails",
      ],
      2,
      "A job guarantee is unrealistic and outside a safe first scope. The other items support a usable first version.",
    ),
  ],
  summary: [
    "A PRD explains the problem, user, goals, non-goals, requirements, and risks.",
    "User stories capture user value; acceptance criteria make that value testable.",
    "Definition of Done prevents calling unfinished work complete.",
    "Milestones, dependencies, and risks make plans realistic.",
    "AI features need explicit input, output, and failure-path planning.",
  ],
  cheatsheet: [
    { term: "PRD", def: "A document describing what to build, why, and how to validate it." },
    { term: "User story", def: "A requirement written as user, need, and benefit." },
    { term: "Acceptance criteria", def: "Observable conditions that must be true for a story to pass." },
    { term: "Definition of Done", def: "Shared checklist for when work is complete." },
    { term: "Milestone", def: "A meaningful checkpoint of visible progress." },
    { term: "Dependency", def: "Work that must be completed before another task can proceed." },
  ],
  glossary: [
    { term: "Scope creep", def: "Uncontrolled growth of project requirements beyond the planned scope." },
    { term: "Non-goal", def: "Something intentionally excluded from the current version." },
    { term: "Risk mitigation", def: "An action that reduces the chance or impact of a problem." },
    { term: "Happy path", def: "The expected flow when everything works correctly." },
    { term: "Failure path", def: "The behavior when input, system, or model results are invalid or unavailable." },
  ],
  resources: [
    {
      title: "Atlassian — User stories",
      url: "https://www.atlassian.com/agile/project-management/user-stories",
      note: "Use it as a reference for story structure and the role of acceptance criteria.",
    },
    {
      title: "Atlassian — Definition of Done",
      url: "https://www.atlassian.com/agile/project-management/definition-of-done",
      note: "Read for the difference between a story being coded and a story being done.",
    },
    {
      title: "Google PAIR Guidebook — Design and evaluate",
      url: "https://pair.withgoogle.com/guidebook/",
      note: "Useful when scoping AI features: define expected behavior, failure handling, and evaluation before launch.",
    },
  ],
  optionalChallenge:
    "Write a mini PRD for the 'Save roadmap' feature. Include problem, user, goal, two non-goals, three acceptance criteria, one dependency, and one risk with mitigation.",
};
