import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day05: Lesson = {
  day: 5,
  week: 1,
  title: "Functions, debugging, Git and weekly assessment",
  subtitle: "Package reusable logic, fix errors methodically, and save your work in version control.",
  domains: ["programming"],
  minutes: 120,
  objectives: [
    "Define functions with parameters, return values, and local scope.",
    "Read and debug syntax, runtime, and logic errors.",
    "Create a Git repository, commit changes, and connect it to GitHub.",
    "Complete the Week 1 assessment and Student Marks Calculator milestone.",
  ],
  prerequisites: ["Days 1–4: Python basics, conditions, loops, collections"],
  why: "Functions turn repeated code into named building blocks. Git gives you a timeline of every change so mistakes are reversible. Together with debugging, these are the habits that let you build larger products without losing control of the codebase.",
  analogy:
    "A function is a recipe with a name. You provide ingredients (parameters), the recipe follows steps, and it returns a dish (return value). The kitchen does not need to know the recipe's internal steps — only its name and expected ingredients. Git is a camera that records snapshots of your kitchen after each meaningful change.",
  simpler:
    "A function is a named block of code that can accept inputs and return an output. Define it with def, then call it by name. Git saves snapshots called commits so you can review or undo changes.",
  telugu:
    "Function అంటే పేరు పెట్టిన పని విభాగం. మనం ఇచ్చిన విలువలను parameters అంటారు, తిరిగి వచ్చే విలువను return value అంటారు. Git అనేది మీ code మార్పుల చరిత్రను భద్రపరుస్తుంది.",
  realProduct:
    "Production AI products split work into functions: validate input, build a prompt, call a model, validate the response, save to a database. Each function can be tested independently. Git commits let a team review changes before deploying to real users.",
  sections: [
    {
      id: "d5-s1",
      title: "Functions: reusable named logic",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **function** is a named block of code that performs a task. Define it with `def`, a name, parentheses, and a colon. **Parameters** are the names listed in the definition. **Arguments** are the actual values passed when calling the function. `return` sends a value back to the caller.\n\nFunctions without an explicit return value return `None`. Printing is not the same as returning: printing shows a value to a human; returning gives it to the calling code so it can be used in further calculations.\n\n**Scope** determines where a variable exists. Variables created inside a function are local and disappear when the function ends. Global variables live outside and can be read inside functions, but modifying them is usually a sign that you should pass a value and return a new one instead.",
        },
        {
          type: "diagram",
          id: "functions",
          caption: "Inputs enter, the function body runs, and a result comes out.",
        },
        {
          type: "code",
          language: "python",
          title: "A function with parameters and a return value",
          code:
            'def average(marks):\n    if not marks:\n        return 0.0\n    return sum(marks) / len(marks)\n\npython_marks = [72, 88, 91]\nresult = average(python_marks)\nprint(f"Average: {result:.1f}")\nprint(average([40, 60]))',
          output: "Average: 83.7\n50.0",
          explanation:
            "The same function works for any list. The early return handles an empty list safely. The result is reusable in other expressions.",
        },
        {
          type: "check",
          question: mcq(
            "d5-c1",
            "Functions",
            "programming",
            "What does a function send back to its caller?",
            ["A parameter", "A return value", "An indentation", "A comment"],
            1,
            "The return statement sends a value back. Parameters are inputs, not outputs.",
          ),
        },
      ],
    },
    {
      id: "d5-s2",
      title: "Debugging three kinds of errors",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Errors fall into three useful categories. **Syntax errors** happen before the program runs: a missing colon or quote means Python cannot parse the file. **Runtime errors** happen while running: dividing by zero, using a missing name, indexing outside a list. **Logic errors** produce no error at all — the program runs but gives the wrong result.\n\nDebugging is a process, not intuition. First read the error type and line number. Then reproduce the problem with the smallest possible input. Form one hypothesis at a time, change one thing, and rerun. Print intermediate values when the logic is invisible.\n\nThe terminal traceback reads from bottom to top for the immediate cause, then upward for the call path. Do not paste a whole traceback into a search engine without reading the last line first.",
        },
        {
          type: "table",
          headers: ["Error kind", "When", "Example", "First fix"],
          rows: [
            ["SyntaxError", "Before running", "Missing ) or :", "Inspect the shown line and the line above"],
            ["NameError", "While running", "print(scor)", "Check spelling and scope"],
            ["TypeError", "While running", '"5" + 2', "Convert to a compatible type"],
            ["IndexError", "While running", "marks[10]", "Check list length and indices"],
            ["Logic error", "No error raised", "average uses * instead of /", "Test with known inputs and print values"],
          ],
        },
        {
          type: "code",
          language: "python",
          title: "Reading a traceback",
          code:
            'def divide(total, count):\n    return total / count\n\nprint(divide(100, 0))',
          output: "Traceback (most recent call last):\n  ...\nZeroDivisionError: division by zero",
          explanation:
            "The final line names the immediate problem. The traceback above it shows the function call path. Guard with an if count == 0 check when zero is possible.",
        },
        {
          type: "check",
          question: tf(
            "d5-c2",
            "Debugging",
            "programming",
            "A logic error always stops the program with an error message.",
            false,
            "Logic errors can run silently and produce incorrect results. That is why testing with known inputs matters.",
          ),
        },
      ],
    },
    {
      id: "d5-s3",
      title: "Git and GitHub fundamentals",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Git** is a version control system installed on your computer. It records snapshots of your project called **commits**. **GitHub** is a website that hosts Git repositories online so you can back them up and share them.\n\nA repository is a folder tracked by Git. You stage the changes you want to include with `git add`, then save them with `git commit -m \"message\"`. Commit messages should describe the change, such as `Add student marks calculator`. Avoid vague messages like `update`.\n\nNever commit secrets. API keys, passwords, and private learner data do not belong in a repository. Add a `.gitignore` file for `.env` files and generated folders.",
        },
        {
          type: "steps",
          items: [
            "Install Git and confirm with: git --version",
            "In your project folder run: git init",
            "Create a .gitignore file that includes .env and __pycache__/",
            "Check the status with: git status",
            "Stage files with: git add .",
            'Commit with: git commit -m "Add first Python exercises"',
            "Create an empty GitHub repository, then connect it with: git remote add origin <url>",
            "Push with: git branch -M main and git push -u origin main",
          ],
        },
        {
          type: "code",
          language: "bash",
          title: "The daily Git loop",
          code:
            "git status\ngit add .\ngit commit -m \"Add week 1 marks calculator\"\ngit log --oneline -5",
          explanation:
            "Status shows what changed, add stages it, commit records it, and log proves the history exists.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Secrets are forever in Git history",
          content:
            "Deleting a key in a later commit does not erase it from history. If a secret is committed, revoke it immediately in the provider dashboard and create a new one. Prevention is much cheaper than cleanup.",
        },
        {
          type: "check",
          question: mcq(
            "d5-c3",
            "Git",
            "programming",
            "Which command records staged changes as a snapshot?",
            ["git init", "git status", "git commit", "git remote"],
            2,
            "git commit records the staged snapshot with a message. init creates the repository; status inspects it.",
          ),
        },
      ],
    },
    {
      id: "d5-s4",
      title: "Weekly assessment brief",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Today's assessment covers Week 1: Python execution, variables and types, conditions, loops, collections, functions, debugging, and Git. It includes objective questions and a coding task. Open **Tests and Exams** and select **Week 1 Assessment**. The target is 70%.\n\nIf you score below 70%, revise the topics listed in your results and retry. Your progress is never erased, and retrying is expected. Assessment mastery is tracked separately from lesson completion.\n\nYour milestone project is the **Python Student Marks Calculator**. It combines everything from this week: input validation, conditions, loops, functions, and clear output. The Projects page contains the full brief, starter code, and acceptance checklist.",
        },
        {
          type: "callout",
          tone: "info",
          title: "How today's 120 minutes are distributed",
          content:
            "Revision 10 min · Functions 25 min · Debugging 20 min · Git 20 min · Weekly assessment 30 min · Project milestone and notes 15 min. The assessment and project together replace the normal quiz block while keeping the same two-hour budget.",
        },
        {
          type: "check",
          question: fillq(
            "d5-c4",
            "Git",
            "programming",
            "The command that stages all changed files is: git ____ .",
            "add",
            "git add . stages changes in the current directory and its subdirectories.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Function with validation and early return",
      language: "python",
      code:
        'def grade(score):\n    if not isinstance(score, (int, float)):\n        return "Invalid"\n    if score < 0 or score > 100:\n        return "Invalid"\n    if score >= 90:\n        return "A"\n    if score >= 80:\n        return "B"\n    return "Needs practice"\n\nprint(grade(92))\nprint(grade("high"))\nprint(grade(120))',
      output: "A\nInvalid\nInvalid",
      walkthrough: [
        "isinstance checks that the value is a number before comparing it.",
        "Early returns handle invalid cases without deep nesting.",
        "Each call receives a fresh local score parameter.",
      ],
    },
    {
      title: "Small test harness using assert",
      language: "python",
      code:
        'def double(n):\n    return n * 2\n\nassert double(3) == 6\nassert double(0) == 0\nassert double(-2) == -4\nprint("All tests passed")',
      output: "All tests passed",
      walkthrough: [
        "assert checks that a condition is True.",
        "A failing assertion stops the program with AssertionError, revealing the broken case.",
        "Simple assertions are the foundation of automated testing, which returns on Day 36.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Printing inside a function when you intended to return a value.",
      why: "The caller receives None, so later calculations fail or produce unexpected output.",
      fix: "Use return when the caller needs the result. Print only for user-facing output.",
    },
    {
      mistake: "Using a variable outside the function that created it.",
      why: "Local variables exist only during the function call; referencing them raises NameError.",
      fix: "Return the value and store it in a variable in the calling scope.",
    },
    {
      mistake: "Committing an API key because it was in a quick test file.",
      why: "Git history is durable and may be pushed publicly. A leaked paid key can be abused within minutes.",
      fix: "Keep secrets in environment variables, add .env to .gitignore, and revoke any exposed key.",
    },
  ],
  guidedPractice: {
    title: "Build and test a marks function",
    steps: [
      "Write a function total_marks(marks) that returns the sum of a list.",
      "Write average_marks(marks) that returns 0.0 for an empty list and otherwise uses total_marks().",
      "Call both functions with three different lists, including an empty list.",
      "Add three assert statements that verify expected outputs.",
      "Initialize Git, stage the files, and make your first commit.",
    ],
  },
  exercise: exercise({
    id: "d5-student-report",
    kind: "code",
    title: "Function: student marks report",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(name, marks) that returns four lines: Student, Total, Average (one decimal), and Result. Result is 'Pass' when the average is at least 40, otherwise 'Revision needed'.",
    requirements: [
      "Use a function with two parameters.",
      "Calculate total with a loop or sum().",
      "Use an f-string for average with one decimal place.",
      "Return a single string with lines separated by \\n.",
    ],
    starter:
      'def solve(name, marks):\n    total = 0\n    # Calculate, decide, and return the report\n    pass\n',
    solution:
      'def solve(name, marks):\n    total = sum(marks)\n    average = total / len(marks) if marks else 0\n    result = "Pass" if average >= 40 else "Revision needed"\n    return f"Student: {name}\\nTotal: {total}\\nAverage: {average:.1f}\\nResult: {result}"\n',
    tests: [
      functionTest("Strong student", ["Asha", [88, 92, 79]], "Student: Asha\nTotal: 259\nAverage: 86.3\nResult: Pass"),
      functionTest("Borderline student", ["Ravi", [39, 40]], "Student: Ravi\nTotal: 79\nAverage: 39.5\nResult: Revision needed"),
      functionTest("Empty marks", ["Mira", []], "Student: Mira\nTotal: 0\nAverage: 0.0\nResult: Revision needed"),
    ],
    hints: [
      "sum(marks) returns 0 for an empty list, so total is safe.",
      "Guard the average division when the list is empty.",
      "Use a conditional expression for the result text.",
    ],
    edgeCases: ["Average exactly 40 is a pass.", "Empty marks must not crash.", "Labels and spacing must match exactly."],
  }),
  quiz: [
    mcq(
      "d5-q1",
      "Functions",
      "programming",
      "Which keyword defines a function in Python?",
      ["func", "def", "function", "lambda"],
      1,
      "def introduces a function definition. lambda creates a small anonymous function, which is not needed here.",
    ),
    predictq(
      "d5-q2",
      "Functions",
      "programming",
      "What is printed?",
      "def add(a, b):\n    return a + b\n\nprint(add(2, 3))\nprint(add(10, 5))",
      "python",
      ["5\n15"],
      "The same function runs twice with different arguments. Parameters receive 2 and 3, then 10 and 5.",
    ),
    tf(
      "d5-q3",
      "Functions",
      "programming",
      "A function without a return statement returns None.",
      true,
      "Python implicitly returns None when no value is returned.",
    ),
    mcq(
      "d5-q4",
      "Debugging",
      "programming",
      "You see `ZeroDivisionError`. What is the most likely cause?",
      ["A missing quote", "Dividing by zero", "A misspelled variable", "Using a list index that is too large"],
      1,
      "ZeroDivisionError occurs when the divisor is zero. Check the value of the denominator before dividing.",
    ),
    mcq(
      "d5-q5",
      "Debugging",
      "programming",
      "A program runs without an error but calculates the wrong average. What kind of error is this?",
      ["Syntax error", "Runtime error", "Logic error", "Network error"],
      2,
      "The code is valid but the reasoning is wrong. Use known inputs and compare with hand-calculated results.",
    ),
    fillq(
      "d5-q6",
      "Git",
      "programming",
      "The Git command that records staged changes with a message is git ____.",
      "commit",
      "git commit creates a snapshot. A message is supplied with -m.",
    ),
    tf(
      "d5-q7",
      "Git",
      "programming",
      "It is safe to commit a .env file containing private API keys.",
      false,
      "Secrets must stay out of repositories. Use environment variables and .gitignore.",
    ),
    mcq(
      "d5-q8",
      "Functions",
      "programming",
      "What is the output of `average([10, 20, 30])` if average returns sum(values) / len(values)?",
      ["20", "60", "3", "None"],
      0,
      "The sum is 60 and the count is 3, so the result is 20.0, displayed as 20 here.",
    ),
  ],
  summary: [
    "Functions package logic behind a name, accept parameters, and return values.",
    "Local variables exist only inside their function; return values to share results.",
    "Syntax, runtime, and logic errors require different debugging approaches.",
    "Git commits create a recoverable history; GitHub hosts that history online.",
    "Never commit secrets; use .gitignore and environment variables.",
  ],
  cheatsheet: [
    { term: "def name(params):", def: "Define a function." },
    { term: "return value", def: "Send a result back to the caller." },
    { term: "assert condition", def: "Fail immediately if the condition is False." },
    { term: "git add .", def: "Stage all changes for the next commit." },
    { term: "git commit -m 'msg'", def: "Record a snapshot with a message." },
    { term: "git status", def: "See what changed and what is staged." },
  ],
  glossary: [
    { term: "Function", def: "A named, reusable block of code with optional inputs and an optional output." },
    { term: "Parameter", def: "A variable listed in a function definition." },
    { term: "Argument", def: "A value passed into a function when calling it." },
    { term: "Scope", def: "The region of a program where a variable is accessible." },
    { term: "Commit", def: "A saved snapshot in Git history." },
    { term: "Repository", def: "A project folder tracked by Git." },
  ],
  resources: [
    {
      title: "Python — Defining Functions",
      url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions",
      note: "Read the first half of this section. Focus on parameters, return, and scope.",
    },
    {
      title: "Git — Reference",
      url: "https://git-scm.com/docs",
      note: "Use the beginner command references for init, add, commit, and push. You do not need advanced Git yet.",
    },
    {
      title: "GitHub Skills",
      url: "https://skills.github.com/",
      note: "Optional: complete 'Introduction to GitHub' if you want a guided hands-on repository exercise.",
    },
  ],
  assessmentWeek: 1,
  weeklyProject: {
    title: "Python Student Marks Calculator",
    brief:
      "Build a command-line program that accepts a student name and several marks, validates them, calculates total and average, assigns a grade, and prints a clean report. The full brief and starter code are in the Projects workspace.",
    checklist: [
      "Accepts and validates a student name",
      "Accepts at least three marks and rejects non-numeric input",
      "Calculates total, average, highest, and lowest",
      "Assigns a grade using clear boundaries",
      "Prints a formatted report",
      "Includes at least three assert-based tests",
      "Code is committed to Git with a descriptive message",
    ],
  },
  optionalChallenge:
    "Refactor the marks calculator into four small functions: read_marks, calculate_stats, grade_for, and print_report. Add a test for an empty marks list.",
};
