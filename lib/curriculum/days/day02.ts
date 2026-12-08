import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day02: Lesson = {
  day: 2,
  week: 1,
  title: "Variables and data types",
  subtitle: "Store information in labeled containers and convert it safely.",
  domains: ["programming"],
  minutes: 120,
  objectives: [
    "Create variables using clear, valid Python names.",
    "Identify the four beginner data types: int, float, str, and bool.",
    "Convert between text and numbers with int(), float(), and str().",
    "Build a small age and bill calculator using input, output, and arithmetic.",
  ],
  prerequisites: ["Day 1: print statements, comments, and running a Python file"],
  why: "Every useful program remembers information: a student's marks, a product price, an API key, a user's goal. Variables are the containers that hold that information while the program runs. Understanding types prevents the most common beginner error: trying to calculate with text.",
  analogy:
    "A variable is a labeled box. The label is the name, the contents are the value, and the type is the kind of thing inside. You can put a number in a box labeled age, then replace it with a new number. A box labeled name holds text. If you try to add five to the word 'twenty', Python objects — and it is right to object.",
  simpler:
    "A variable is a name that points to a value. Create one with name = value. Python infers the type from the value. Use int() to turn text into a whole number before doing math.",
  telugu:
    "Variable అంటే ఒక పేరు పెట్టిన పెట్టె లాంటిది. అందులో సంఖ్య లేదా పదం ఉంచవచ్చు. input() ఎప్పుడూ text ఇస్తుంది, కాబట్టి గణితం చేయాలంటే int() తో number గా మార్చాలి.",
  realProduct:
    "When an AI roadmap generator receives a learner's weekly study hours, it stores that value in a variable and validates it before building a prompt. A string '10' and an integer 10 can produce very different API behavior.",
  sections: [
    {
      id: "d2-s1",
      title: "Variables are labeled values",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **variable** is a name that refers to a value stored in memory. In Python you create one with an assignment statement: `student_name = \"Priya\"`. The name goes on the left, the value on the right, and `=` means \"assign\", not \"is equal to\".\n\nVariable names may contain letters, digits, and underscores. They cannot start with a digit and cannot contain spaces. They are case-sensitive. Use descriptive names such as `study_minutes` instead of `x`. Good names make code read like a sentence and reduce bugs.\n\nPython is **dynamically typed**: the type belongs to the value, not the name. A name can point to a number now and text later, but changing types mid-program is usually confusing. Keep each variable's purpose stable.",
        },
        {
          type: "diagram",
          id: "variables-memory",
          caption: "Click a value to see how a name points to it.",
        },
        {
          type: "code",
          language: "python",
          title: "Creating and updating variables",
          code:
            'student_name = "Priya"\nstudy_minutes = 120\nis_beginner = True\n\nstudy_minutes = study_minutes + 30\nprint(student_name)\nprint(study_minutes)\nprint(is_beginner)',
          output: "Priya\n150\nTrue",
          explanation:
            "The third line reads the current value (120), adds 30, and assigns 150 back to the same name. The old value is replaced.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Naming rules",
          content:
            "`2fast` is invalid (starts with a digit). `study minutes` is invalid (space). `total-marks` is invalid (hyphen means subtraction). Use `study_minutes`, `total_marks`, or `totalMarks`.",
        },
        {
          type: "check",
          question: mcq(
            "d2-c1",
            "Variables",
            "programming",
            "Which is a valid Python variable name?",
            ["total marks", "2_total", "total_marks", "total-marks"],
            2,
            "Underscores are allowed and the name may not start with a digit. Spaces and hyphens are not allowed.",
          ),
        },
      ],
    },
    {
      id: "d2-s2",
      title: "The four core data types",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "You will use four types constantly. An **int** is a whole number such as `42` or `-7`. A **float** has a decimal point such as `3.14` or `99.5`. A **str** (string) is text inside quotes, such as `\"hello\"`. A **bool** has only two values: `True` or `False`.\n\nUse `type(value)` when you are unsure. Strings can contain digits — `\"42\"` is text, not a number. Python displays strings without quotes inside `print()`, so the difference is not always obvious in output. It becomes obvious when you do math.",
        },
        {
          type: "table",
          headers: ["Type", "Meaning", "Example", "Can do math?"],
          rows: [
            ["int", "Whole number", "21", "Yes"],
            ["float", "Decimal number", "72.5", "Yes"],
            ["str", "Text", "'21'", "No (without conversion)"],
            ["bool", "Truth value", "True", "Treated as 1/0, but use for logic"],
          ],
        },
        {
          type: "code",
          language: "python",
          title: "Inspecting types",
          code:
            'age = 21\nprice = 49.99\nname = "Asha"\npassed = False\n\nprint(type(age))\nprint(type(price))\nprint(type(name))\nprint(type(passed))',
          output: "<class 'int'>\n<class 'float'>\n<class 'str'>\n<class 'bool'>",
          explanation:
            "type() reports the kind of value. The <class ...> format is Python's internal name for the type.",
        },
        {
          type: "check",
          question: tf(
            "d2-c2",
            "Data types",
            "programming",
            'The value "100" is an integer.',
            false,
            'Quotes make it a string. The integer 100 has no quotes.',
          ),
        },
      ],
    },
    {
      id: "d2-s3",
      title: "Input, output, and type conversion",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "`input()` reads text typed by the user and always returns a **string**, even if the user types digits. `print()` displays output. If you need arithmetic, explicitly convert the text with `int()` for whole numbers or `float()` for decimals.\n\nThis is the single most common beginner bug: `input()` returns text, then you try to add a number to it. Python raises a **TypeError** because adding a string and an integer has no defined meaning.\n\nYou can also convert in the other direction. `str(25)` produces `\"25\"`, which is useful for joining text. An **f-string** is often cleaner: `f\"Age: {age}\"` inserts the value automatically.",
        },
        {
          type: "code",
          language: "python",
          title: "The classic input bug and its fix",
          code:
            'age_text = input("Enter age: ")\nprint(type(age_text))\nage = int(age_text)\nprint("Next year:", age + 1)',
          output: "Enter age: 20\n<class 'str'>\nNext year: 21",
          explanation:
            "The input is text at first. Converting with int() makes arithmetic valid. Without the conversion, age + 1 raises TypeError.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Invalid conversion",
          content:
            "int(\"twenty\") raises ValueError because the text is not a number. In later weeks you will validate input before converting so the program fails gracefully instead of crashing.",
        },
        {
          type: "check",
          question: predictq(
            "d2-c3",
            "Type conversion",
            "programming",
            "What does this program print?",
            'x = "5"\ny = 2\nprint(x * y)',
            "python",
            ["55"],
            "Multiplying a string by an integer repeats the text. The result is '55', not 10.",
          ),
        },
      ],
    },
    {
      id: "d2-s4",
      title: "Arithmetic and formatted output",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "Python supports `+`, `-`, `*`, `/`, `//` (floor division), `%` (remainder), and `**` (power). Normal division always returns a float. Floor division discards the decimal part, which is useful for splitting items into full groups.\n\nFor money, round deliberately and state the currency. For learning products, store minutes as integers and convert to hours only for display. Clear units prevent expensive mistakes later when AI APIs charge per token rather than per request.\n\nUse f-strings to combine text and values. Put an `f` before the opening quote and wrap variables in braces.",
        },
        {
          type: "code",
          language: "python",
          title: "Bill calculator",
          code:
            'item_price = 249.50\nquantity = 3\ntax_rate = 0.18\n\nsubtotal = item_price * quantity\ntax = subtotal * tax_rate\ntotal = subtotal + tax\nprint(f"Subtotal: {subtotal:.2f}")\nprint(f"Tax: {tax:.2f}")\nprint(f"Total: {total:.2f}")',
          output: "Subtotal: 748.50\nTax: 134.73\nTotal: 883.23",
          explanation:
            "The :.2f format specifier displays two decimal places. Calculations happen with full precision; only the display is rounded.",
        },
        {
          type: "check",
          question: fillq(
            "d2-c4",
            "Arithmetic",
            "programming",
            "What is the result of 17 % 5?",
            "2",
            "The remainder operator returns what is left after dividing 17 by 5: 17 = 3 × 5 + 2.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Age calculator with validation-free conversion",
      language: "python",
      code:
        'name = input("Your name: ")\nage = int(input("Your age: "))\nnext_year = age + 1\nprint(f"{name}, next year you will be {next_year}.")',
      output: "Your name: Ravi\nYour age: 24\nRavi, next year you will be 25.",
      walkthrough: [
        "input() collects the name as text and stores it directly.",
        "int(input()) reads text and immediately converts it to a whole number.",
        "The f-string inserts both values into one readable sentence.",
      ],
    },
    {
      title: "Converting study minutes to hours and minutes",
      language: "python",
      code:
        'total_minutes = 275\nhours = total_minutes // 60\nminutes = total_minutes % 60\nprint(f"{total_minutes} minutes = {hours} hours and {minutes} minutes")',
      output: "275 minutes = 4 hours and 35 minutes",
      walkthrough: [
        "// gives complete hours (4).",
        "% gives the leftover minutes (35).",
        "The two operations together split a total into human-friendly units.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: 'Type `age = input("Age: ")` then compute `age + 5`.',
      why: "input() returns text, so Python cannot add a string to an integer. This is a TypeError.",
      fix: "Convert first: `age = int(input(\"Age: \"))`. Use float() for decimal values.",
    },
    {
      mistake: 'Use `name = Priya` without quotes.',
      why: "Python treats Priya as a variable name and raises NameError because no such variable exists.",
      fix: 'Wrap text values in quotes: `name = "Priya"`.',
    },
    {
      mistake: "Assume / always produces a whole number.",
      why: "In Python 3, / performs true division and returns a float.",
      fix: "Use // for floor division when you specifically want a whole-number quotient.",
    },
  ],
  guidedPractice: {
    title: "Build a personal study budget",
    steps: [
      "Create variables for your name, daily study minutes, and number of study days.",
      "Calculate total minutes with multiplication.",
      "Convert total minutes into hours and leftover minutes using // and %.",
      "Print a sentence using an f-string.",
      "Change the study days value and rerun to confirm the math updates.",
    ],
  },
  exercise: exercise({
    id: "d2-age-calculator",
    kind: "code",
    title: "Function: age and study summary",
    language: "python",
    difficulty: 1,
    brief:
      "Complete the function solve(name, age). It must return exactly two lines: 'Name: <name>' and 'Next year: <age + 1>'.",
    requirements: [
      "Do not use input() inside solve; the test harness passes values directly.",
      "Return one string containing two lines separated by \\n.",
      "Convert age to an integer before adding 1.",
    ],
    starter:
      "def solve(name, age):\n    # Convert age to an integer and build the two-line result\n    pass\n",
    solution:
      'def solve(name, age):\n    age = int(age)\n    return f"Name: {name}\\nNext year: {age + 1}"\n',
    tests: [
      functionTest("Young learner", ["Mira", 19], "Name: Mira\nNext year: 20"),
      functionTest("String age", ["Sam", "31"], "Name: Sam\nNext year: 32"),
      functionTest("Older learner", ["Alex", 54], "Name: Alex\nNext year: 55"),
    ],
    hints: [
      "Use an f-string to insert values into text.",
      "A newline inside a string is written as \\n.",
      "int(age) handles the case where the test passes a numeric string.",
    ],
    edgeCases: ["age may arrive as text such as '31'.", "The returned string must have no trailing newline."],
  }),
  quiz: [
    mcq(
      "d2-q1",
      "Data types",
      "programming",
      "Which value is a float?",
      ["7", '"7.5"', "7.5", "True"],
      2,
      "A float contains a decimal point and is not inside quotes. '7.5' is a string.",
    ),
    mcq(
      "d2-q2",
      "Type conversion",
      "programming",
      'What does input() return?',
      ["An integer", "A float", "A string", "A Boolean"],
      2,
      "input() always returns text. Convert it when you need a number.",
    ),
    predictq(
      "d2-q3",
      "Arithmetic",
      "programming",
      "What is printed?",
      'x = 10\ny = 4\nprint(x // y)\nprint(x % y)',
      "python",
      ["2\n2"],
      "10 divided by 4 is 2 with remainder 2. // returns the whole quotient; % returns the remainder.",
    ),
    fillq(
      "d2-q4",
      "Type conversion",
      "programming",
      "Complete the conversion that turns text into a whole number: age = ____(age_text)",
      "int",
      "int() converts compatible text or floats into an integer.",
    ),
    tf(
      "d2-q5",
      "Variables",
      "programming",
      "A variable name may start with a digit.",
      false,
      "Names may contain digits but cannot begin with one. 2fast is invalid; fast2 is valid.",
    ),
    mcq(
      "d2-q6",
      "Formatting",
      "programming",
      "Which line correctly inserts a variable into text?",
      ['print("Total: total")', 'print(f"Total: {total}")', "print(Total: total)", 'print("Total: {total})'],
      1,
      'An f-string begins with f and uses braces around variable names: f"Total: {total}".',
    ),
    tf(
      "d2-q7",
      "Variables",
      "programming",
      "In Python, the = symbol assigns a value to a variable.",
      true,
      "Assignment uses =. Equality comparison uses ==, which you will meet on Day 3.",
    ),
    predictq(
      "d2-q8",
      "Data types",
      "programming",
      "What is printed?",
      'name = "Ada"\nage = "20"\nprint(name + age)',
      "python",
      ["Ada20"],
      "Both values are strings, so + joins them. If age were an integer, this would raise TypeError.",
    ),
  ],
  summary: [
    "Variables are names pointing to values; choose descriptive, valid names.",
    "int, float, str, and bool are the four core beginner types.",
    "input() returns text; convert with int() or float() before arithmetic.",
    "Use f-strings for readable output and // and % to split totals.",
    "A TypeError usually means you are mixing text and numbers.",
  ],
  cheatsheet: [
    { term: "variable = value", def: "Assign a value to a name." },
    { term: "int(x)", def: "Convert compatible text or float to a whole number." },
    { term: "float(x)", def: "Convert compatible text or int to a decimal number." },
    { term: 'f"{name}"', def: "Format a string with inserted values." },
    { term: "// and %", def: "Floor division and remainder." },
    { term: 'type(x)', def: "Inspect the type of a value." },
  ],
  glossary: [
    { term: "Variable", def: "A name that refers to a value in memory." },
    { term: "Integer", def: "A whole number such as 12 or -3." },
    { term: "Float", def: "A number with a decimal point such as 9.5." },
    { term: "String", def: "A sequence of text characters inside quotes." },
    { term: "Boolean", def: "A value that is either True or False." },
    { term: "Type conversion", def: "Changing a value from one type to another, e.g. str to int." },
  ],
  resources: [
    {
      title: "Python — Built-in Types",
      url: "https://docs.python.org/3/library/stdtypes.html",
      note: "Skim only the sections on numbers, strings, and booleans. Bookmark it as a reference.",
    },
    {
      title: "Python — Input and Output",
      url: "https://docs.python.org/3/tutorial/inputoutput.html",
      note: "Read the f-string section. Ignore file input/output for now.",
    },
  ],
  optionalChallenge:
    "Write a program that converts 4,800 study minutes into weeks, days, hours, and minutes. Assume 5 study days per week and 2 hours per day, and print the result with labels.",
};
