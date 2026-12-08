import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day34: Lesson = {
  day: 34,
  week: 7,
  title: "Business and product metrics",
  subtitle: "Measure product value and cost with clear metrics like activation, retention, conversion, and unit economics.",
  domains: ["product"],
  minutes: 120,
  objectives: [
    "Define activation, retention, conversion, and engagement using clear denominators.",
    "Calculate simple product and cost metrics from small datasets.",
    "Explain unit economics concepts such as cost per request and cost per successful outcome.",
    "Identify vanity metrics and choose instrumentation that supports product decisions.",
  ],
  prerequisites: [
    "Day 31: product goals and success signals",
    "Day 32: planning and acceptance criteria",
    "Basic Python arithmetic and dictionaries (Days 2 and 5)",
  ],
  why: "A product team needs to know whether users are getting value and whether the product can operate sustainably. Metrics provide signals, but only when they are defined clearly. For AI products, cost matters alongside usage because every model request can consume money and latency. Good metrics help you decide what to improve, what to stop, and whether a feature is healthy.",
  analogy:
    "Metrics are like a car dashboard. Speed alone does not tell you if the trip is going well. You also need fuel level, engine warnings, and direction. In products, page views alone do not tell you if users succeeded. You need signals about activation, retention, errors, and cost.",
  simpler:
    "A metric is a number that helps you make a decision. Good metrics have clear definitions. They tell you if users are reaching value and if the product costs make sense.",
  telugu:
    "Metrics అంటే product ఎలా పనిచేస్తుందో అర్థం చేసుకోవడానికి ఉపయోగించే సంఖ్యలు. Activation, retention, conversion వంటి metrics users value పొందుతున్నారా అని చూపిస్తాయి. AI products లో cost per request, cost per successful outcome కూడా చూడాలి. సరైన metric definition లేకపోతే తప్పు నిర్ణయాలు వస్తాయి.",
  realProduct:
    "For an AI career roadmap generator, useful metrics might include how many users complete the form, how many generate a roadmap successfully, how many save it, and how many return to update progress. Cost per successful roadmap matters too, because a feature that users like can still be too expensive to run without limits.",
  sections: [
    {
      id: "d34-s1",
      title: "Core product metrics",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "A **metric** is a measurement used to evaluate a product or process. Metrics are useful only when their definitions are precise. Every rate should have a clear **denominator** (the total group being measured).\n\n**Activation** measures how many users reach a first meaningful value moment. For a roadmap app, activation might be \"user generated their first roadmap.\" **Retention** measures how many users come back after some period. **Conversion** measures how many users move from one step to another, such as visiting the page and then generating a roadmap.\n\n**Engagement** measures how users interact with the product. It should be tied to meaningful actions, not just time spent. A user who saves and returns to a roadmap is more meaningfully engaged than a user who leaves a tab open.",
        },
        {
          type: "diagram",
          id: "product-lifecycle",
          caption: "Metrics help teams learn from real use and decide what to improve in the next cycle.",
        },
        {
          type: "table",
          headers: ["Metric", "Example definition", "What it tells you"],
          rows: [
            ["Activation rate", "Activated users / signups", "Whether new users reach first value"],
            ["Retention rate", "Users active next week / activated users", "Whether users come back"],
            ["Conversion rate", "Completed forms / started forms", "Where users move forward or drop off"],
            ["Engagement signal", "Users who saved a roadmap / generated roadmaps", "Whether output was useful enough to keep"],
          ],
        },
        {
          type: "callout",
          tone: "tip",
          title: "Define the event",
          content:
            "Before calculating a metric, define the event. \"Active user\" can mean many things. Write the exact action and time window, such as \"generated a roadmap in the last 7 days.\"",
        },
        {
          type: "check",
          question: mcq(
            "d34-c1",
            "Activation",
            "product",
            "Which definition is the clearest activation metric?",
            [
              "People liked the product.",
              "Activated users divided by signups, where activated means generated first roadmap.",
              "The app feels popular.",
              "Total page views.",
            ],
            1,
            "It names the denominator and the exact action that counts as activation. The other options are vague or not tied to first value.",
          ),
        },
      ],
    },
    {
      id: "d34-s2",
      title: "Cost, margin, and unit economics",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "AI features often have a direct runtime cost. **Cost per request** is the total cost divided by number of requests. **Cost per successful outcome** is often more useful because failed requests can still consume resources. If 10 requests cost money but only 5 produce usable roadmaps, the cost per success is higher than cost per request.\n\n**Unit economics** is the basic math of whether one unit of product activity makes financial sense. A \"unit\" could be one user, one subscription, one order, or one successful AI generation, depending on the business.\n\n**Margin** is what remains after direct costs. If a feature earns or is allocated 2 units of value and costs 1.5 units to deliver, the margin is 0.5. You do not need real market numbers to understand the logic; the formula matters.",
        },
        {
          type: "code",
          language: "python",
          title: "Cost per request vs cost per success",
          code: `total_cost_usd = 6.00
requests = 12
successful = 8

cost_per_request = total_cost_usd / requests
cost_per_success = total_cost_usd / successful

print(cost_per_request)
print(cost_per_success)`,
          output: "0.5\n0.75",
          explanation:
            "The cost per successful outcome is higher because the same total cost is spread over fewer successful results. This is why AI teams track success, not just requests.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Cheap requests can still be expensive",
          content:
            "A low cost per request can look healthy while retries, failures, or long prompts make cost per useful outcome much higher. Always pair cost metrics with quality or success metrics.",
        },
        {
          type: "check",
          question: predictq(
            "d34-c2",
            "Cost metrics",
            "product",
            "What is the output?",
            "total_cost = 10\nsuccessful = 4\nprint(total_cost / successful)",
            "python",
            ["2.5"],
            "The total cost is divided by successful outcomes: 10 / 4 = 2.5.",
            1,
          ),
        },
      ],
    },
    {
      id: "d34-s3",
      title: "Cohorts, vanity metrics, and instrumentation",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **cohort** is a group of users who share a starting point in time or experience, such as \"users who signed up in Week 1.\" **Cohort analysis** compares groups over time. It helps you see whether newer users retain better than older ones after a product change.\n\nA **vanity metric** is a number that looks impressive but does not help you make a decision. Total registered users can grow while nobody gets value. Vanity metrics are not always useless, but they are dangerous when used alone.\n\n**Instrumentation** is the process of adding event tracking and logs so you can measure behavior. Instrument events that map to real decisions: form started, form completed, generation succeeded, generation failed, roadmap saved, milestone completed.",
        },
        {
          type: "compare",
          leftTitle: "Vanity metric",
          left: [
            "Total signups with no activation context",
            "Raw page views with no outcome",
            "Number of prompts sent with no success rate",
          ],
          rightTitle: "Actionable metric",
          right: [
            "Activation rate from signup to first roadmap",
            "Generation success rate and failure reasons",
            "Cost per successful roadmap by week",
          ],
        },
        {
          type: "realWorld",
          content:
            "If a roadmap generator gets many visitors but few completed generations, the problem may be form friction or unclear value. If generations are high but saves are low, the output may not be useful. The right metric depends on the question you are trying to answer.",
        },
        {
          type: "check",
          question: tf(
            "d34-c3",
            "Vanity metrics",
            "product",
            "A high number of page views always means the product is delivering value.",
            false,
            "Page views show attention, not value. Users may visit and leave without completing a meaningful action.",
          ),
        },
      ],
    },
    {
      id: "d34-s4",
      title: "Using metrics responsibly",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "Metrics should guide decisions, not replace thinking. A metric can go up for the wrong reason. For example, more time on page might mean users are engaged, or it might mean they are confused.\n\nUse a small set of metrics that match the product stage. Early on, focus on activation, task completion, and major failure rates. As the product grows, add retention, cohort trends, and cost trends.\n\nAlso protect user trust. Instrument only what you need, avoid collecting sensitive personal data unnecessarily, and be clear about what is being measured. Measurement should help improve the product, not invade privacy.",
        },
        {
          type: "steps",
          items: [
            "State the product decision you need to make.",
            "Choose one primary metric and a few supporting metrics.",
            "Define each metric's event and denominator.",
            "Instrument the events needed to calculate it.",
            "Review the metric with a quality or cost signal to avoid blind spots.",
          ],
        },
        {
          type: "check",
          question: fillq(
            "d34-c4",
            "Instrumentation",
            "product",
            "The practice of adding event tracking so behavior can be measured is called ____.",
            ["instrumentation", "Instrumentation"],
            "Instrumentation means adding measurement points such as events and logs so a team can calculate metrics.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Compute activation and retention",
      language: "python",
      code: `signups = 20
activated = 8
retained_next_week = 4

activation_rate = activated / signups
retention_rate = retained_next_week / activated

print(activation_rate)
print(retention_rate)`,
      output: "0.4\n0.5",
      walkthrough: [
        "Activation uses signups as the denominator because we want to know how many new users reached first value.",
        "Retention uses activated users as the denominator because only activated users are eligible for that retention question.",
        "The result is easy to compare across weeks when definitions stay consistent.",
        "These are hypothetical numbers used to practice the formula.",
      ],
    },
    {
      title: "Metric review for an AI feature",
      language: "text",
      code: `Question: Is the roadmap generator useful and affordable?

Primary metric:
- Activation rate = users who generated a roadmap / users who started the form

Supporting metrics:
- Generation success rate = successful generations / generation attempts
- Save rate = saved roadmaps / successful generations
- Cost per successful roadmap = total model cost / successful generations

Decision:
If activation is low, improve the form. If success rate is low, improve prompts/validation. If cost per success is high, limit retries or reduce prompt size.`,
      output: "A metric set tied to concrete product decisions.",
      walkthrough: [
        "The primary metric reflects first value.",
        "Supporting metrics separate usability, output quality, and cost.",
        "Each metric points to a possible action.",
        "The team avoids looking at cost or usage in isolation.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Using different denominators each time you report a metric.",
      why: "The number becomes impossible to compare and can hide real changes.",
      fix: "Write the metric definition clearly, including the event, time window, and denominator.",
    },
    {
      mistake: "Tracking only total users or page views.",
      why: "These numbers can grow without showing whether users reached value.",
      fix: "Pair volume metrics with activation, retention, conversion, or task success metrics.",
    },
    {
      mistake: "Measuring AI cost per request but not per successful outcome.",
      why: "Failed or low-quality outputs still cost money and make the feature look cheaper than it is.",
      fix: "Track cost per successful outcome and monitor failure rate alongside cost.",
    },
  ],
  guidedPractice: {
    title: "Define metrics for a roadmap generator",
    steps: [
      "Write a clear definition for activation in the AI Career Roadmap Generator.",
      "Write a clear definition for one retention metric and its time window.",
      "List three events you would instrument in the product.",
      "Create a small hypothetical dataset with signups, activations, retained users, and costs.",
      "Calculate activation rate, retention rate, and cost per successful outcome.",
      "Write one decision you would make if activation is low but generation success is high.",
    ],
  },
  exercise: exercise({
    id: "d34-metrics-calculator",
    kind: "code",
    title: "Calculate product and cost metrics",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(data) that returns activation_rate, retention_rate, and cost_per_success_usd. Rates should be decimals rounded to 2 decimal places. If a denominator is 0, return 0.0 for that metric.",
    requirements: [
      "Read signups, activated_users, retained_users, total_cost_usd, and successful_generations from the input dictionary.",
      "activation_rate = activated_users / signups.",
      "retention_rate = retained_users / activated_users.",
      "cost_per_success_usd = total_cost_usd / successful_generations.",
      "Round each result to 2 decimal places and return 0.0 when a denominator is 0.",
    ],
    starter: `def solve(data):
    # Return a dictionary with activation_rate, retention_rate, cost_per_success_usd
    result = {
        "activation_rate": 0.0,
        "retention_rate": 0.0,
        "cost_per_success_usd": 0.0,
    }
    return result
`,
    solution: `def solve(data):
    signups = data.get("signups", 0)
    activated = data.get("activated_users", 0)
    retained = data.get("retained_users", 0)
    total_cost = data.get("total_cost_usd", 0)
    successful = data.get("successful_generations", 0)

    activation_rate = round(activated / signups, 2) if signups else 0.0
    retention_rate = round(retained / activated, 2) if activated else 0.0
    cost_per_success = round(total_cost / successful, 2) if successful else 0.0

    return {
        "activation_rate": activation_rate,
        "retention_rate": retention_rate,
        "cost_per_success_usd": cost_per_success,
    }
`,
    tests: [
      functionTest(
        "Calculates all metrics",
        [{
          "signups": 20,
          "activated_users": 8,
          "retained_users": 4,
          "total_cost_usd": 6.0,
          "successful_generations": 8,
        }],
        { "activation_rate": 0.4, "retention_rate": 0.5, "cost_per_success_usd": 0.75 },
      ),
      functionTest(
        "Rounds to two decimals",
        [{
          "signups": 30,
          "activated_users": 10,
          "retained_users": 3,
          "total_cost_usd": 5.0,
          "successful_generations": 4,
        }],
        { "activation_rate": 0.33, "retention_rate": 0.3, "cost_per_success_usd": 1.25 },
      ),
      functionTest(
        "Handles zero denominators",
        [{
          "signups": 0,
          "activated_users": 0,
          "retained_users": 0,
          "total_cost_usd": 2.0,
          "successful_generations": 0,
        }],
        { "activation_rate": 0.0, "retention_rate": 0.0, "cost_per_success_usd": 0.0 },
      ),
    ],
    hints: [
      "Check each denominator before dividing to avoid division by zero.",
      "Use round(value, 2) for the final metric values.",
      "Return the keys exactly as specified.",
    ],
    edgeCases: [
      "Zero signups should not cause a crash.",
      "Zero successful generations should return 0.0 for cost per success.",
      "Rates should be rounded to 2 decimal places.",
    ],
  }),
  quiz: [
    mcq(
      "d34-q1",
      "Metric definitions",
      "product",
      "Why is a denominator important in a rate metric?",
      [
        "It makes the number larger.",
        "It defines what group the rate is measured against.",
        "It removes the need for instrumentation.",
        "It turns a metric into a design.",
      ],
      1,
      "A rate is meaningless without knowing the total group. The denominator makes the metric comparable and clear.",
    ),
    tf(
      "d34-q2",
      "Activation and retention",
      "product",
      "Activation and retention measure the same thing.",
      false,
      "Activation measures first meaningful value. Retention measures whether users return or continue using the product over time.",
    ),
    predictq(
      "d34-q3",
      "Cost per success",
      "product",
      "What is the output?",
      "total_cost = 9\nsuccessful = 3\nprint(total_cost / successful)",
      "python",
      ["3.0", "3"],
      "9 divided by 3 is 3.0 in Python.",
      1,
    ),
    mcq(
      "d34-q4",
      "Vanity metrics",
      "product",
      "Which is the best example of a vanity metric when used alone?",
      [
        "Cost per successful generation",
        "Total page views with no conversion or activation context",
        "Generation success rate",
        "Retention rate by cohort",
      ],
      1,
      "Page views may look good but do not show whether users reached value or completed a meaningful action.",
    ),
    fillq(
      "d34-q5",
      "Cohorts",
      "product",
      "A group of users who share a common starting point, such as signup week, is called a ____.",
      ["cohort", "Cohort"],
      "Cohorts let teams compare behavior over time across similar groups.",
    ),
    mcq(
      "d34-q6",
      "Unit economics",
      "product",
      "Why can cost per successful outcome be more useful than cost per request for an AI feature?",
      [
        "Successful outcomes are always free.",
        "Some requests fail but still consume cost.",
        "Requests do not matter in software.",
        "It removes the need to track errors.",
      ],
      1,
      "Failed requests may still use model or infrastructure resources. Cost per success reflects the cost of useful output.",
    ),
    tf(
      "d34-q7",
      "Instrumentation",
      "product",
      "Instrumentation should include every possible user detail because more data is always better.",
      false,
      "Collect only the data needed to make decisions. Extra data can create privacy risk and noise.",
    ),
    mcq(
      "d34-q8",
      "Metrics decisions",
      "product",
      "A roadmap app has many generations but very few saved roadmaps. What is the most reasonable next question?",
      [
        "How can we add more animations?",
        "Is the generated output useful enough for users to keep?",
        "Should we remove the save button?",
        "Can we stop measuring failures?",
      ],
      1,
      "The gap suggests users can generate output but may not find it valuable enough to save. That points to an output quality or relevance question.",
    ),
  ],
  summary: [
    "Good metrics have precise definitions, including the event, time window, and denominator.",
    "Activation, retention, conversion, and engagement measure different parts of user value.",
    "AI products should track cost per successful outcome, not just cost per request.",
    "Cohorts and actionable metrics help teams make decisions; vanity metrics can mislead.",
    "Instrumentation should collect only the data needed to answer real product questions.",
  ],
  cheatsheet: [
    { term: "Activation", def: "The point where a user reaches first meaningful value." },
    { term: "Retention", def: "Whether users return or continue using the product over time." },
    { term: "Conversion", def: "The rate at which users complete a desired step." },
    { term: "Unit economics", def: "The cost and value math for one unit of product activity." },
    { term: "Cohort", def: "A group of users sharing a common start point for comparison." },
    { term: "Instrumentation", def: "Adding events/logs to measure product behavior." },
  ],
  glossary: [
    { term: "Denominator", def: "The total group used as the base of a rate calculation." },
    { term: "Cost per request", def: "Total cost divided by number of requests." },
    { term: "Cost per successful outcome", def: "Total cost divided by successful useful results." },
    { term: "Margin", def: "Value or revenue remaining after direct costs." },
    { term: "Vanity metric", def: "A metric that looks impressive but does not guide decisions well." },
  ],
  resources: [
    {
      title: "Google Analytics — Event measurement basics",
      url: "https://support.google.com/analytics/answer/1033068",
      note: "Useful for understanding how named events become measurable product signals. Focus on the concept of events and parameters.",
    },
    {
      title: "Amplitude — North Star Metric guide",
      url: "https://amplitude.com/blog/north-star-metric",
      note: "Read critically: use it to understand how teams connect metrics to value, not as a source of universal benchmarks.",
    },
    {
      title: "PostHog — Product analytics documentation",
      url: "https://posthog.com/docs/product-analytics",
      note: "A practical reference for event-based instrumentation and funnels. Focus on event naming and decision-making.",
    },
  ],
  optionalChallenge:
    "Create a tiny metrics sheet for a roadmap app with hypothetical numbers for one week. Calculate activation, save rate, and cost per successful roadmap, then write one decision based on the results.",
};
