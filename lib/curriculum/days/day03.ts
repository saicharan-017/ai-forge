import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day03: Lesson = {
  day: 3,
  week: 1,
  title: "Operators and conditions",
  subtitle: "Make programs that choose between different paths.",
  domains: ["programming"],
  minutes: 120,
  objectives: [
    "Use arithmetic, comparison, and logical operators correctly.",
    "Write if, elif, and else branches with correct indentation.",
    "Combine conditions with and, or, and not.",
    "Build a grade calculator and an eligibility checker.",
  ],
  prerequisites: ["Day 2: variables, input, type conversion, f-strings"],
  why: "A program that always does the same thing is only slightly better than a calculator. Real products decide: is this password valid, is the learner eligible, did the AI response pass validation, should this request be rejected? Conditions are how software makes decisions.",
  analogy:
    "A condition is a fork in the road. At the fork you check a sign: if it points left, go left; otherwise go right. Python checks the condition and executes only one branch. Unlike a person, it cannot 'kind of' take both routes — the condition is either True or False.",
  simpler:
    "Use if when something must be true before code runs. Use elif for another possibility and else for everything left. Indent the code that belongs inside a branch. Comparison operators answer yes/no questions.",
  telugu:
    "if అంటే 'ఒకవేళ'. elif అంటే 'లేకపోతే మరొకటి'. else అంటే 'మిగిలిన అన్ని సందర్భాల్లో'. comparison operators True లేదా False ఇస్తాయి. Python లో indentation చాలా ముఖ్యం.",
  realProduct:
    "An AI product often validates outputs: if the model returned valid JSON and contains every required field, show the roadmap; otherwise show a safe retry message. That is a condition protecting the user experience.",
  sections: [
    {
      id: "d3-s1",
      title: "Arithmetic and comparison operators",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "You already met arithmetic operators. **Comparison operators** compare two values and produce a Boolean: `==` equal, `!=` not equal, `>` greater than, `<` less than, `>=` greater than or equal, `<=` less than or equal.\n\nA classic mistake is using `=` when you mean `==`. Assignment stores a value; comparison asks a question. Python will often raise a SyntaxError when you try to assign inside an if condition, but not always — and the logic will be wrong.\n\nComparisons can compare numbers to numbers and strings to strings. Comparing unrelated types, such as a string and an integer with `<`, raises a TypeError.",
        },
        {
          type: "code",
          language: "python",
          title: "Comparisons produce Booleans",
          code:
            'score = 82\nprint(score >= 70)\nprint(score == 100)\nprint(score != 0)\n\npassing = score >= 70\nprint(f"Passing: {passing}")',
          output: "True\nFalse\nTrue\nPassing: True",
          explanation:
            "Each comparison is evaluated first. The resulting Boolean can be stored in a variable and printed.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "= versus ==",
          content:
            "`score = 70` assigns 70. `score == 70` asks whether score equals 70. Use == inside conditions.",
        },
        {
          type: "check",
          question: predictq(
            "d3-c1",
            "Comparison operators",
            "programming",
            "What is printed?",
            "x = 10\nprint(x > 5)\nprint(x == 10)\nprint(x != 10)",
            "python",
            ["True\nTrue\nFalse"],
            "10 is greater than 5 and equal to 10, so the last comparison is False.",
          ),
        },
      ],
    },
    {
      id: "d3-s2",
      title: "if, elif, else",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "An **if statement** runs a block only when its condition is True. In Python the block is defined by **indentation** — usually four spaces. The colon at the end of the condition starts the block. After the block ends (when indentation returns), the program continues normally.\n\n`elif` means \"else if\": it is checked only when previous conditions were False. `else` catches everything that remains. Python checks from top to bottom and stops at the first True branch. Order matters: if you check `score >= 50` before `score >= 90`, a score of 95 enters the wrong branch.",
        },
        {
          type: "code",
          language: "python",
          title: "Grade calculator",
          code:
            'score = 84\n\nif score >= 90:\n    grade = "A"\nelif score >= 80:\n    grade = "B"\nelif score >= 70:\n    grade = "C"\nelse:\n    grade = "Needs revision"\n\nprint(f"Score {score}: {grade}")',
          output: "Score 84: B",
          explanation:
            "Python evaluates the first condition (False), then the second (True), assigns B, and skips the rest. The f-string then displays the result.",
        },
        {
          type: "compare",
          leftTitle: "Correct order",
          left: ["Check >= 90 first", "Then >= 80", "Then >= 70", "Else fallback"],
          rightTitle: "Wrong order",
          right: ["Check >= 70 first", "A score of 95 stops at 70", "Higher grades are never reached", "Logic bug, no error message"],
        },
        {
          type: "check",
          question: mcq(
            "d3-c2",
            "Conditionals",
            "programming",
            "What determines which lines belong to an if block in Python?",
            ["Curly braces", "Indentation", "The word end", "Semicolons"],
            1,
            "Python uses indentation to define blocks. Consistent four-space indentation is the common convention.",
          ),
        },
      ],
    },
    {
      id: "d3-s3",
      title: "Logical operators and combined rules",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Real rules usually combine conditions. `and` requires both sides to be True. `or` requires at least one side. `not` reverses a Boolean. Use parentheses when mixing operators to make your intention obvious; `and` is evaluated before `or`, which can surprise you.\n\nLogical operators **short-circuit**. In `valid and expensive`, if `valid` is False, Python does not evaluate `expensive`. This matters when the second expression reads a file or calls an API.",
        },
        {
          type: "code",
          language: "python",
          title: "Eligibility checker",
          code:
            'attendance = 82\ncompleted_days = 36\nhas_project = True\n\neligible = attendance >= 75 and completed_days >= 32 and has_project\nif eligible:\n    print("Ready for the final review")\nelse:\n    print("Complete the missing requirements first")\n\nif not has_project:\n    print("Project submission is still required")',
          output: "Ready for the final review",
          explanation:
            "and requires every condition to be True. The program prints the fallback only when at least one requirement fails.",
        },
        {
          type: "table",
          headers: ["Operator", "True when", "Example"],
          rows: [
            ["and", "Both sides are True", "age >= 18 and has_id"],
            ["or", "At least one side is True", "is_admin or is_owner"],
            ["not", "The value is False", "not is_banned"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d3-c3",
            "Logical operators",
            "programming",
            "Which expression is True when score is 85?",
            ["score > 90 and score < 100", "score < 60 or score >= 80", "not (score >= 80)", "score == 85 and score > 90"],
            1,
            "85 is not below 60, but it is at least 80, so the or expression is True.",
          ),
        },
      ],
    },
    {
      id: "d3-s4",
      title: "Nesting and validating input",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "You can place an if inside another if. This is called **nesting**. Use it when the second question only makes sense after the first is answered. Avoid deep nesting — more than two or three levels becomes hard to read. Often you can flatten logic by checking invalid cases first and returning early (you will do that with functions on Day 5).\n\nBefore converting input to a number, check that it is numeric using `.isdigit()` for positive whole numbers. This prevents a ValueError crash. In a real product you would also validate ranges and empty values on both the client and the server.",
        },
        {
          type: "code",
          language: "python",
          title: "Validating a score",
          code:
            'raw = "92"\nif raw.isdigit():\n    score = int(raw)\n    if 0 <= score <= 100:\n        print("Valid score")\n    else:\n        print("Score must be between 0 and 100")\nelse:\n    print("Please enter digits only")',
          output: "Valid score",
          explanation:
            "The outer condition checks the format. The inner condition checks the range. Each failure produces a specific message instead of a crash.",
        },
        {
          type: "check",
          question: tf(
            "d3-c4",
            "Validation",
            "programming",
            'The expression "92".isdigit() evaluates to True.',
            true,
            "The string contains only digit characters. Note that -5 would return False because the minus sign is not a digit.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Grade calculator with boundaries",
      language: "python",
      code:
        'score = int(input("Score: "))\n\nif score < 0 or score > 100:\n    print("Invalid score")\nelif score >= 90:\n    print("Grade A")\nelif score >= 80:\n    print("Grade B")\nelif score >= 70:\n    print("Grade C")\nelse:\n    print("Revise and retry")',
      output: "Score: 90\nGrade A",
      walkthrough: [
        "Validation is checked first so invalid ranges never fall through to grade logic.",
        "The 90 boundary is included in A because >= is used.",
        "Only the first matching branch runs.",
      ],
    },
    {
      title: "Study schedule decision",
      language: "python",
      code:
        'weekday = 3\nminutes_available = 45\nis_rest_day = weekday > 5\n\nif is_rest_day:\n    print("Rest day: review notes lightly, no mandatory work")\nelif minutes_available >= 90:\n    print("Full session: lesson, practice, assessment")\nelif minutes_available >= 30:\n    print("Short session: revision and one exercise")\nelse:\n    print("Micro session: review one flashcard")',
      output: "Short session: revision and one exercise",
      walkthrough: [
        "weekday 3 means Wednesday, so is_rest_day is False.",
        "45 minutes is not enough for a full session but enough for a short one.",
        "The first True branch wins, so the else never runs.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Forgetting the colon after if condition.",
      why: "Python requires a colon to mark the start of a block, so it reports a SyntaxError.",
      fix: "Write `if score >= 70:` with a colon at the end.",
    },
    {
      mistake: "Inconsistent indentation, such as two spaces on one line and four on another.",
      why: "Python uses indentation to determine block boundaries and raises IndentationError.",
      fix: "Use four spaces consistently. Configure your editor to insert spaces instead of tabs.",
    },
    {
      mistake: "Checking a lower grade threshold first.",
      why: "The first True branch wins, so a high score may be assigned a lower grade.",
      fix: "Order grade conditions from most restrictive to least, or use non-overlapping ranges.",
    },
  ],
  guidedPractice: {
    title: "Build an eligibility checker",
    steps: [
      "Create variables for attendance percentage and completed project days.",
      "Ask the user for attendance with input and convert it with int().",
      "Write a condition that requires attendance of at least 75 and project days of at least 32.",
      "Print a clear eligible or not-eligible message.",
      "Test with boundary values 74, 75, and 100. Confirm the boundary behaves as intended.",
    ],
  },
  exercise: exercise({
    id: "d3-grade-function",
    kind: "code",
    title: "Function: grade calculator",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(score) that returns A for 90–100, B for 80–89, C for 70–79, D for 60–69, and F below 60. Return 'Invalid' for scores below 0 or above 100.",
    requirements: [
      "Use if/elif/else.",
      "Check the invalid range before the grade thresholds.",
      "Return a single uppercase letter or the word Invalid.",
    ],
    starter:
      "def solve(score):\n    # Check 0-100, then return the matching letter\n    pass\n",
    solution:
      'def solve(score):\n    if score < 0 or score > 100:\n        return "Invalid"\n    elif score >= 90:\n        return "A"\n    elif score >= 80:\n        return "B"\n    elif score >= 70:\n        return "C"\n    elif score >= 60:\n        return "D"\n    else:\n        return "F"\n',
    tests: [
      functionTest("Top grade boundary", [90], "A"),
      functionTest("Just below A", [89], "B"),
      functionTest("Middle grade", [75], "C"),
      functionTest("Low pass", [60], "D"),
      functionTest("Fail", [42], "F"),
      functionTest("Above range", [101], "Invalid"),
      functionTest("Below range", [-1], "Invalid"),
    ],
    hints: [
      "Handle invalid scores before the normal grade checks.",
      "Use >= for the lower boundary of each band.",
      "The F branch is the fallback after all higher bands fail.",
    ],
    edgeCases: ["90 must be A, not B.", "89 must be B.", "100 is valid; 101 is invalid."],
  }),
  quiz: [
    mcq(
      "d3-q1",
      "Comparison operators",
      "programming",
      "Which operator asks whether two values are equal?",
      ["=", "==", "=>", "!="],
      1,
      "== compares values. = assigns a value.",
    ),
    predictq(
      "d3-q2",
      "Conditionals",
      "programming",
      "What is printed?",
      'score = 75\nif score >= 90:\n    print("A")\nelif score >= 70:\n    print("B")\nelse:\n    print("C")',
      "python",
      ["B"],
      "75 is below 90 but at least 70, so the second branch runs.",
    ),
    mcq(
      "d3-q3",
      "Conditionals",
      "programming",
      "What symbol must end a Python if condition line?",
      ["Semicolon ;", "Colon :", "Curly brace {", "Arrow ->"],
      1,
      "A colon introduces the indented block that follows.",
    ),
    tf(
      "d3-q4",
      "Logical operators",
      "programming",
      "The expression True or False evaluates to True.",
      true,
      "or needs at least one True value. Since the left side is True, the result is True.",
    ),
    mcq(
      "d3-q5",
      "Logical operators",
      "programming",
      "Which expression is True only when age is at least 18 and the user has an ID?",
      ["age >= 18 or has_id", "age >= 18 and has_id", "not age >= 18", "age > 18 and not has_id"],
      1,
      "and requires both conditions to be True.",
    ),
    fillq(
      "d3-q6",
      "Conditionals",
      "programming",
      "The keyword that handles every case not matched by earlier conditions is ____.",
      "else",
      "else has no condition of its own and runs when all previous branches fail.",
    ),
    predictq(
      "d3-q7",
      "Boolean logic",
      "programming",
      "What is printed?",
      'x = 5\nprint(x > 3 and x < 10)\nprint(not (x == 5))',
      "python",
      ["True\nFalse"],
      "5 lies between 3 and 10; the second expression negates True, producing False.",
    ),
    tf(
      "d3-q8",
      "Conditionals",
      "programming",
      "Python checks every elif branch even after one branch has already run.",
      false,
      "Python stops at the first True branch. Later branches are skipped.",
    ),
  ],
  summary: [
    "Comparison operators return True or False and never assign values.",
    "if/elif/else chooses exactly one branch, evaluated from top to bottom.",
    "Indentation defines blocks in Python; use four spaces consistently.",
    "and, or, and not combine rules; parentheses clarify intent.",
    "Validate format and range before using input in calculations.",
  ],
  cheatsheet: [
    { term: "==", def: "Equality comparison (not assignment)." },
    { term: "if condition:", def: "Run the indented block when the condition is True." },
    { term: "elif", def: "Check another condition after previous ones were False." },
    { term: "else:", def: "Fallback block when no condition matched." },
    { term: "and / or / not", def: "Combine or invert Boolean conditions." },
    { term: "0 <= score <= 100", def: "Chained comparison for a range." },
  ],
  glossary: [
    { term: "Condition", def: "An expression that evaluates to True or False." },
    { term: "Branch", def: "A block of code selected by a condition." },
    { term: "Indentation", def: "Leading spaces that define a code block in Python." },
    { term: "Short-circuit", def: "Stopping evaluation early when the result is already known." },
    { term: "Validation", def: "Checking that input meets required rules before using it." },
  ],
  resources: [
    {
      title: "Python — Control Flow",
      url: "https://docs.python.org/3/tutorial/controlflow.html",
      note: "Read 'if Statements' and the short section on comparison operators. Skip function definitions until Day 5.",
    },
    {
      title: "MDN — Logical operators",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_OR",
      note: "JavaScript syntax differs, but the underlying logic is the same. Read the concept, not the syntax details.",
    },
  ],
  optionalChallenge:
    "Build a movie ticket price calculator: base price 150; students get 25% off; weekend tickets add 20; children under 5 are free. Print the final price with two decimals.",
};
