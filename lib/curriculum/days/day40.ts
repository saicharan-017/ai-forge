import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, orderq, predictq, tf } from "../helpers";

export const day40: Lesson = {
  day: 40,
  week: 8,
  title: "Final assessment and product launch",
  subtitle: "Ship the final version, present the evidence, and leave with a portfolio-ready foundation.",
  domains: ["product", "ai"],
  minutes: 120,
  objectives: [
    "Apply a launch-readiness checklist and make an evidence-based go or no-go decision.",
    "Write release notes and deliver a two-minute product demo.",
    "Run a retrospective and choose a specific next step.",
    "Complete the final comprehensive assessment across all eight weeks.",
    "Present the capstone with architecture, evidence, and honest limitations.",
  ],
  prerequisites: [
    "Days 36–39: testing, security, deployment, and monitoring",
    "A deployed capstone with a public URL",
    "Completed weekly assessments and project milestones",
  ],
  why: "A launch is a decision, not a button. The final day brings together testing, security, deployment, monitoring, product thinking, and communication. The assessment checks what you can reason about; the launch review checks whether the product is safe enough for other people to use. Both are evidence for the next step, not a finish line.",
  analogy:
    "Launch day is like opening a small restaurant after months of practice. You check the kitchen, the locks, the menu, and the fire exits. You invite a few guests before advertising to the whole street. You keep the previous menu ready in case the new dish fails. Then you listen, write down what happened, and plan the next improvement.",
  simpler:
    "Launch readiness means checking the product, security, deployment, and communication before real users arrive. A good demo shows the problem, one success, one failure case, and evidence. The final assessment tests concepts from the whole course. Afterward, you reflect and choose one concrete next step.",
  telugu:
    "Launch అంటే product ను users కి అందించడానికి ముందు చేసే final decision. Tests, security, deployment, monitoring, మరియు release communication అన్నీ సరిగా ఉన్నాయా అని చెక్ చేస్తాము. Final assessment మొత్తం course concepts ను పరీక్షిస్తుంది. తర్వాత capstone ను present చేసి, ఒక clear next step ను plan చేస్తాము.",
  realProduct:
    "A real launch review ends with a go or no-go decision, a rollback plan, a release note, and a monitoring window. The capstone presentation follows the same shape: a live URL, a short demo, measured evidence, known limitations, and the next improvement. This is how a portfolio-ready foundation is demonstrated without exaggerating it.",
  sections: [
    {
      id: "d40-s1",
      title: "Launch readiness",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **launch checklist** converts anxiety into evidence. Review four areas. Product: the core journey works and the empty, loading, and error states are present. Security: no secrets are exposed, permissions are enforced, and private data is minimized. Reliability: the production build passes, the database is backed up, and a rollback path is ready. Communication: release notes, support contact, and known limitations are written.\n\nA **go or no-go decision** is explicit. One open critical bug blocks launch. A missing demo does not block a private beta, but it blocks a public portfolio release. Decide which checks are mandatory for this release and write the decision down.\n\nPrefer a **staged rollout**: a small group first, then a wider audience. Watch errors, latency, and cost during the window. If a critical path fails, restore service before investigating. Launching carefully is not a lack of ambition; it is how you keep trust.",
        },
        {
          type: "diagram",
          id: "product-lifecycle",
          caption:
            "Launch is one stage in a loop: build, verify, release, observe, learn, and improve.",
        },
        {
          type: "table",
          headers: ["Area", "Mandatory for public launch", "Evidence"],
          rows: [
            ["Product", "Core journey and failure states work", "Smoke test notes"],
            ["Security", "No exposed secrets and access rules enforced", "Security checklist"],
            ["Reliability", "Build passes, backup exists, rollback documented", "CI result and runbook"],
            ["Communication", "Release note and known limitations published", "Release link"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d40-c1",
            "Launch readiness",
            "product",
            "Which finding should block a public launch?",
            [
              "The demo video is not recorded yet",
              "An open critical bug allows one user to read another user's data",
              "The README uses a simple font",
              "The product has only ten evaluation cases",
            ],
            1,
            "A cross-user data leak is a critical security and privacy failure. It must be fixed before real users are exposed. A missing demo delays communication, not safety.",
          ),
        },
      ],
    },
    {
      id: "d40-s2",
      title: "Release communications and demo",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Release notes** tell users and reviewers what changed. Include the version, date, main changes, who is affected, known limitations, and how to get help. Write plainly. \"Roadmaps can now be saved locally; model generation may take several seconds\" is useful. \"Revolutionary AI experience\" is not.\n\nA **demo** is a short, rehearsed path through the product. Two minutes is enough: state the user problem, show one complete success, show one failure or refusal case, and point to one piece of evidence. Do not read the code aloud. Do not hide a known limitation; explain how the product behaves when it cannot help.\n\nYour **portfolio narrative** connects the demo to your skills. Describe the problem you chose, the decisions you made, the tests and evaluations you ran, and what you would improve next. Keep claims proportional to the evidence. A portfolio-ready foundation is honest about what is finished and what is still learning.",
        },
        {
          type: "steps",
          items: [
            "Open with one sentence about the user and the problem.",
            "Show the shortest complete success path, including the loading state.",
            "Show one invalid input or out-of-scope question and the safe response.",
            "Name one measured result from tests, evaluation, latency, or cost.",
            "State one limitation and the next improvement you would make.",
            "Close with the live URL and where to find the README.",
          ],
        },
        {
          type: "check",
          question: tf(
            "d40-c2",
            "Release communication",
            "product",
            "Release notes should include known limitations, not only the features that work.",
            true,
            "Limitations help users choose the right tool and build trust. Hiding them creates surprise and support problems.",
          ),
        },
      ],
    },
    {
      id: "d40-s3",
      title: "Reflection and next steps",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **retrospective** is a structured look back. Answer four questions: What problem did I set out to solve? What evidence shows the product works? Where did it fail or stay uncertain? What would I change first? Keep the answers specific and tied to artifacts such as test results, evaluation cases, or incident notes.\n\nAvoid claiming mastery. You have practiced a set of skills and produced evidence; hiring and income depend on many factors outside this course. What you can defend is the work: a deployed product, a test suite, an evaluation set, a security review, and a clear explanation.\n\nA **next-step plan** should be small enough to start this week. Choose one user problem, one measurable improvement, and one deadline. Examples: add a refusal path for out-of-scope questions, reduce p95 latency, or run five usability sessions. Write the plan where future-you will see it.",
        },
        {
          type: "table",
          headers: ["Reflection question", "Weak answer", "Strong answer"],
          rows: [
            ["What works?", "Everything works", "The main generation flow passed 10 smoke tests"],
            ["What is uncertain?", "Nothing", "Only 3 of 10 evaluation cases cover refusal"],
            ["What changed?", "I learned a lot", "I added validation after a malformed output crashed the UI"],
            ["What next?", "Get better", "Add 5 refusal cases and rerun the eval by Friday"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d40-c3",
            "Next-step planning",
            "product",
            "Which next step is the most useful after launch?",
            [
              "Rewrite the entire product in a new framework",
              "Choose one measurable improvement tied to a real user problem and set a date",
              "Add ten features without checking usage",
              "Stop collecting feedback to avoid criticism",
            ],
            1,
            "A specific, measurable improvement with a date is actionable. A full rewrite delays learning and discards working evidence.",
          ),
        },
      ],
    },
    {
      id: "d40-s4",
      title: "Final assessment brief",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Today is the final assessment day. The **Final comprehensive assessment** is in Tests and Exams. It draws on all 40 days: programming, the web, React, TypeScript, APIs, databases, authentication, full-stack data flow, AI fundamentals, prompts, LLM APIs, context, embeddings, retrieval, RAG, document quality, agents, tool calling, automation, MCP and safety, product thinking, planning, design, metrics, iteration, testing, security, deployment, and monitoring.\n\nThe sitting lasts 60 minutes and targets 70 percent. It contains selected concept questions, cross-topic scenario questions, and one coding task based on the launch-readiness validator in today's exercise. Read each scenario for the constraint, not just the keywords. For the coding task, return the blocker messages in the specified order and handle missing values safely.\n\nPrepare by reviewing the summary and cheatsheet for each week, retrying questions you missed, and rerunning the capstone tests and evaluation. After the assessment, present your capstone: live URL, two-minute demo, architecture, evidence, limitations, and next step. If you score below 70 percent, review the results and retry. Completion and progress are not erased by a retry.",
        },
        {
          type: "callout",
          tone: "info",
          title: "What the final assessment is and is not",
          content:
            "It is evidence that you can reason about the course material. It is not a guarantee of employment, income, or mastery. Use the result to choose what to revise and what to build next.",
        },
        {
          type: "check",
          question: tf(
            "d40-c4",
            "Final assessment scope",
            "product",
            "The final assessment covers only Week 8 topics.",
            false,
            "It is comprehensive across all eight weeks. Week 8 adds testing, security, deployment, monitoring, and launch reasoning, but earlier programming, web, backend, AI, retrieval, agent, and product topics are included.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Turn a checklist into a launch decision",
      language: "python",
      code:
        'def launch_summary(checks):\n    blockers = [name for name, ok in checks if not ok]\n    if blockers:\n        return f"Hold: {len(blockers)} blockers" + "".join(f"\\n- {name}" for name in blockers)\n    return "Ready to launch"\n\nchecks = [\n    ("tests passing", True),\n    ("secrets removed", False),\n    ("rollback documented", True),\n]\nprint(launch_summary(checks))',
      output: "Hold: 1 blockers\n- secrets removed",
      walkthrough: [
        "The function separates the decision from the display, so the same rule can be reused in a script or interface.",
        "Every failed check becomes a named blocker instead of a vague warning.",
        "The count and the list are both reported, which makes the next action obvious.",
        "A single critical blocker is enough to hold the release.",
      ],
    },
    {
      title: "Draft an honest release note",
      language: "python",
      code:
        'def release_note(version, changes, limitations):\n    lines = [f"Version {version}", "", "Changes:"]\n    lines += [f"- {item}" for item in changes]\n    lines.append("")\n    lines.append("Known limitations:")\n    lines += [f"- {item}" for item in limitations]\n    return "\\n".join(lines)\n\nprint(release_note(\n    "1.0.0",\n    ["Roadmaps can be saved locally", "Generation shows a clear retry state"],\n    ["Model output may take several seconds", "Recommendations are educational guidance"],\n))',
      output:
        "Version 1.0.0\n\nChanges:\n- Roadmaps can be saved locally\n- Generation shows a clear retry state\n\nKnown limitations:\n- Model output may take several seconds\n- Recommendations are educational guidance",
      walkthrough: [
        "The note separates changes from limitations so readers can scan it.",
        "Each item describes a user-visible behavior rather than an internal implementation detail.",
        "The limitation about educational guidance prevents the product from implying guaranteed outcomes.",
        "The same structure can be reused for every release.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Launching with no rollback plan.",
      why: "A release can fail in a way that a forward fix cannot resolve quickly. Without a rollback, users stay exposed.",
      fix: "Record the previous build, the database recovery plan, and the exact person or command that triggers a rollback.",
    },
    {
      mistake: "Writing release notes that hide limitations or promise career outcomes.",
      why: "Users make decisions from those notes. Overclaiming creates distrust and can mislead people.",
      fix: "State the known limitations, describe educational guidance honestly, and make no guarantees about jobs or income.",
    },
    {
      mistake: "Treating the final assessment as the end of learning.",
      why: "A score measures one sitting, not the ability to build and maintain a product over time.",
      fix: "Use the results to choose one specific improvement, then keep shipping small, tested changes.",
    },
  ],
  guidedPractice: {
    title: "Run the final launch review",
    steps: [
      "Open the live URL over HTTPS and complete the core journey on a phone-sized screen.",
      "Run the test suite, the production build, and the evaluation set; record the results.",
      "Search the repository and browser bundle for exposed secrets.",
      "Verify row-level security with two accounts and confirm the failure state is safe.",
      "Record a two-minute demo with one success path and one refusal or failure path.",
      "Publish release notes with version, changes, limitations, and support contact.",
      "Write a 30-day next-step plan with one metric, one deadline, and one owner.",
    ],
  },
  exercise: exercise({
    id: "d40-launch-check",
    kind: "code",
    title: "Validate a launch-readiness checklist",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(state) that returns a list of blocker messages for a product launch. Return an empty list only when every required check passes and there are no open critical bugs.",
    requirements: [
      "Check these boolean fields in order: tests_passing, build_passing, env_configured, secrets_removed, https_enabled, rollback_documented, monitoring_enabled, privacy_note, demo_recorded.",
      "Append the matching message for each false or missing field, using the exact messages from the tests.",
      "After the boolean checks, append 'critical bugs open' when open_critical_bugs is greater than zero.",
      "Treat a missing open_critical_bugs value as zero.",
      "Return an empty list only when no blockers are found.",
    ],
    starter:
      'def solve(state):\n    blockers = []\n    checks = [\n        ("tests_passing", "tests not passing"),\n        # Add the remaining checks in the required order.\n    ]\n    # Append critical bugs last.\n    return blockers\n',
    solution:
      'def solve(state):\n    blockers = []\n    checks = [\n        ("tests_passing", "tests not passing"),\n        ("build_passing", "production build not passing"),\n        ("env_configured", "environment not configured"),\n        ("secrets_removed", "secrets still present"),\n        ("https_enabled", "HTTPS not enabled"),\n        ("rollback_documented", "rollback plan missing"),\n        ("monitoring_enabled", "monitoring not enabled"),\n        ("privacy_note", "privacy note missing"),\n        ("demo_recorded", "demo not recorded"),\n    ]\n    for key, message in checks:\n        if not state.get(key):\n            blockers.append(message)\n    if state.get("open_critical_bugs", 0) > 0:\n        blockers.append("critical bugs open")\n    return blockers\n',
    tests: [
      functionTest(
        "Ready to launch",
        [
          {
            tests_passing: true,
            build_passing: true,
            env_configured: true,
            secrets_removed: true,
            https_enabled: true,
            rollback_documented: true,
            monitoring_enabled: true,
            privacy_note: true,
            demo_recorded: true,
            open_critical_bugs: 0,
          },
        ],
        [],
      ),
      functionTest(
        "Three blockers",
        [
          {
            tests_passing: true,
            build_passing: true,
            env_configured: true,
            secrets_removed: false,
            https_enabled: true,
            rollback_documented: true,
            monitoring_enabled: false,
            privacy_note: true,
            demo_recorded: true,
            open_critical_bugs: 2,
          },
        ],
        ["secrets still present", "monitoring not enabled", "critical bugs open"],
      ),
      functionTest(
        "Empty state blocks almost everything",
        [{}],
        [
          "tests not passing",
          "production build not passing",
          "environment not configured",
          "secrets still present",
          "HTTPS not enabled",
          "rollback plan missing",
          "monitoring not enabled",
          "privacy note missing",
          "demo not recorded",
        ],
      ),
      functionTest(
        "Partial readiness",
        [
          {
            tests_passing: false,
            build_passing: true,
            env_configured: true,
            secrets_removed: true,
            https_enabled: true,
            rollback_documented: false,
            monitoring_enabled: true,
            privacy_note: true,
            demo_recorded: false,
          },
        ],
        ["tests not passing", "rollback plan missing", "demo not recorded"],
      ),
    ],
    hints: [
      "Store the field names and messages in a list so the order is visible in one place.",
      "state.get(key) returns None for a missing key, which is false in a condition.",
      "Use the default value 0 in state.get for the critical bug count.",
      "Append the critical bug message after the loop so it always comes last.",
    ],
    edgeCases: [
      "A missing boolean is treated as a failed check.",
      "Missing open_critical_bugs means no critical bugs for this validator.",
      "One critical bug is enough to block launch.",
      "An empty state returns nine messages, not an error.",
    ],
  }),
  quiz: [
    mcq(
      "d40-q1",
      "Regression testing",
      "programming",
      "A bug was fixed last month and has just returned. Which artifact should have caught it?",
      [
        "A regression test for that bug",
        "A larger logo",
        "A new database",
        "A longer README",
      ],
      0,
      "A regression test locks in the fixed behavior and fails when the bug returns. It is the direct defense against repeated defects.",
    ),
    mcq(
      "d40-q2",
      "Security",
      "backend",
      "A user can call the database API directly and read another user's roadmap. Which defense is missing?",
      [
        "Row-level security that compares the row owner to the authenticated user",
        "A larger font in the interface",
        "A second loading spinner",
        "A longer session cookie name",
      ],
      0,
      "RLS enforces ownership in the database even when the client bypasses the interface. Hiding rows in the UI does not protect them.",
    ),
    mcq(
      "d40-q3",
      "Deployment",
      "product",
      "A release breaks the main flow. What is the first recovery action?",
      [
        "Roll back to the previous known-good build",
        "Delete the logs",
        "Rewrite the feature during the outage",
        "Disable HTTPS",
      ],
      0,
      "Restore service first with the previous build or a safe mitigation. Investigation follows once users are protected.",
    ),
    orderq(
      "d40-q4",
      "Incident response",
      "product",
      "Put the incident response sequence in order.",
      [
        "Confirm the symptom with evidence",
        "Reduce harm with a rollback or mitigation",
        "Communicate impact and the next update time",
        "Investigate the cause and write a postmortem",
      ],
      "Confirm, mitigate, communicate, and investigate. Restoring service comes before a deep root-cause analysis.",
      2,
    ),
    predictq(
      "d40-q5",
      "Evaluation arithmetic",
      "ai",
      "What does this program print?",
      "scores = [1, 1, 0, 1]\nprint(round(sum(scores) / len(scores) * 100))",
      "python",
      ["75"],
      "Three of four cases score 1, so the ratio is 0.75. Multiplying by 100 and rounding gives 75.",
    ),
    fillq(
      "d40-q6",
      "Release strategy",
      "product",
      "A ______ rollout releases a change to a small share of users before the full audience.",
      ["canary", "staged", "canary deployment"],
      "A canary or staged rollout limits the number of people exposed to a new release while the team watches errors, latency, and cost.",
    ),
    mcq(
      "d40-q7",
      "Portfolio evidence",
      "product",
      "Which case-study claim is credible?",
      [
        "The product works perfectly for everyone",
        "Eight of ten evaluation cases passed grounding, and the refusal case was fixed after review",
        "Thousands of users depend on it",
        "It guarantees a job in AI",
      ],
      1,
      "A specific sample and measured outcome can be inspected. Universal claims, invented user counts, and employment guarantees cannot.",
    ),
    tf(
      "d40-q8",
      "Program outcomes",
      "product",
      "Completing this curriculum guarantees employment in an AI role.",
      false,
      "The curriculum builds a portfolio-ready foundation and evidence of practice. Hiring depends on many factors outside the course, so no employment or income outcome is guaranteed.",
    ),
  ],
  summary: [
    "Launch with an explicit checklist covering product, security, reliability, and communication.",
    "Use a staged rollout, a rollback path, and a monitoring window.",
    "Release notes and demos should show real behavior, evidence, and limitations.",
    "The final assessment is comprehensive across all eight weeks and targets 70 percent.",
    "Reflect, present the capstone, and choose one concrete next step.",
  ],
  cheatsheet: [
    { term: "Go/no-go", def: "An explicit launch decision based on mandatory checks." },
    { term: "Staged rollout", def: "Releasing to a small group before the full audience." },
    { term: "Release note", def: "A short record of changes, impact, and known limitations." },
    { term: "Retrospective", def: "A structured look back at what worked, what failed, and what changes next." },
    { term: "Rollback", def: "Restoring the previous known-good release." },
    { term: "Portfolio narrative", def: "A plain-language explanation of the problem, decisions, evidence, and limits." },
  ],
  glossary: [
    { term: "Launch readiness", def: "Evidence that the product, security, reliability, and communication are prepared for users." },
    { term: "Canary release", def: "A release exposed to a small share of traffic before wider rollout." },
    { term: "Release notes", def: "User-facing documentation of what changed and what remains limited." },
    { term: "Comprehensive assessment", def: "A final check spanning all topics in the curriculum." },
    { term: "Retrospective", def: "A blameless review of a period of work and the next improvements." },
    { term: "Portfolio-ready foundation", def: "A body of work with evidence that can be shown and explained, without claiming mastery." },
  ],
  resources: [
    {
      title: "Next.js — Production Checklist",
      url: "https://nextjs.org/docs/app/guides/production-checklist",
      note: "Use the checklist to review build, environment, security, and performance items before the final release.",
    },
    {
      title: "GitHub — About Releases",
      url: "https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases",
      note: "Read how a release is versioned and described. Adapt the structure to your release notes.",
    },
    {
      title: "MDN — HTTPS",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/HTTPS",
      note: "Confirm what HTTPS protects and why the live URL must use it before you share the product.",
    },
  ],
  assessmentWeek: 8,
  weeklyProject: {
    title: "Final Deployed AI Product",
    brief:
      "Ship the AI Career Roadmap Generator capstone as your final deployed product. The full brief, milestones, starter code, and acceptance criteria are in the Projects workspace. Use today to verify the live release, collect evidence, and present it without exaggeration.",
    checklist: [
      "The product loads at a public HTTPS URL and works on a phone-sized screen",
      "The production build and test suite pass",
      "No secret appears in the repository, client bundle, or screenshots",
      "Environment variables are set in the host dashboard",
      "A rollback path and database recovery plan are documented",
      "Monitoring and error tracking are active with one useful alert",
      "README, case study, demo, and known limitations are published",
    ],
  },
  optionalChallenge:
    "Run a five-person usability review of the live capstone. Ask each person to complete the core journey without guidance, record where they hesitate, and choose one fix supported by at least two observations. Write the result as a short before-and-after case-study entry.",
};
