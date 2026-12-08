import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day04: Lesson = {
  day: 4,
  week: 1,
  title: "Loops and collections",
  subtitle: "Repeat work without repeating yourself, and organize data in lists and dictionaries.",
  domains: ["programming"],
  minutes: 120,
  objectives: [
    "Use for loops, while loops, and range() to repeat work.",
    "Store ordered data in lists and labeled data in dictionaries.",
    "Use break and continue to control loop behavior safely.",
    "Process a list of marks and print a summary.",
  ],
  prerequisites: ["Day 3: conditionals, comparisons, and validation"],
  why: "Programs handle many items: 40 study days, hundreds of quiz questions, thousands of tokens. Writing one line per item does not scale. Loops let you process any amount of data with the same code, and collections let you keep related values together.",
  analogy:
    "A loop is a checkout conveyor belt. Each item moves past the same worker, who performs the same action. A list is the queue of items. A dictionary is a set of labeled drawers: instead of remembering that marks are in position 0, you ask for the drawer named 'marks'. Break stops the belt early; continue skips one item and moves to the next.",
  simpler:
    "Use a for loop to visit each item in a collection. Use while when you do not know how many repeats you need. A list uses square brackets and positions starting at 0. A dictionary uses keys such as 'name' and 'score'.",
  telugu:
    "Loop అంటే ఒకే పనిని పలుసార్లు చేయడం. for loop జాబితాలోని ప్రతి అంశాన్ని ఒకసారి తీసుకుంటుంది. list లో వరుసగా విలువలు ఉంటాయి; dictionary లో పేరు (key) ప్రకారం విలువ ఉంటుంది.",
  realProduct:
    "RAG systems loop over retrieved document chunks, score them, and select the top results before building a prompt. Recommendation feeds loop over candidate items. Without loops, an AI product could only handle one item at a time.",
  sections: [
    {
      id: "d4-s1",
      title: "For loops and range",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **for loop** visits each item in a collection in order. The loop variable takes the value of one item per iteration. In Python you do not manage an index manually; the loop handles it.\n\n`range()` produces a sequence of numbers. `range(5)` gives 0, 1, 2, 3, 4 — five numbers, starting at zero and stopping before five. `range(1, 6)` gives 1 through 5. `range(0, 10, 2)` gives 0, 2, 4, 6, 8. The stop value is always excluded, which is a frequent source of off-by-one bugs.\n\nUse a for loop when you know the collection or the number of repetitions. Use a while loop when repetition depends on a condition that changes during the loop.",
        },
        {
          type: "diagram",
          id: "loops",
          caption: "Step through the loop: initialize, check, run, update, repeat.",
        },
        {
          type: "code",
          language: "python",
          title: "Multiplication table",
          code:
            'number = 7\nfor i in range(1, 6):\n    print(f"{number} x {i} = {number * i}")',
          output: "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35",
          explanation:
            "range(1, 6) produces 1,2,3,4,5. The loop repeats the indented print for each value.",
        },
        {
          type: "check",
          question: predictq(
            "d4-c1",
            "Loops",
            "programming",
            "How many lines are printed?",
            "for i in range(3):\n    print(i)",
            "python",
            ["3", "three"],
            "range(3) produces 0, 1, 2: three iterations. The stop value 3 is not included.",
          ),
        },
      ],
    },
    {
      id: "d4-s2",
      title: "While loops, break, and continue",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **while loop** repeats as long as its condition is True. Something inside the loop must eventually make the condition False, otherwise the loop runs forever. An infinite loop in a browser or server can freeze a device or exhaust resources.\n\n`break` exits the loop immediately. `continue` skips the rest of the current iteration and jumps to the next. Both are useful, but too many breaks can make a loop hard to reason about.\n\nA safer while pattern is to change the loop variable before continuing, and to include a clear failure limit when asking for input.",
        },
        {
          type: "code",
          language: "python",
          title: "Controlled while loop",
          code:
            'attempts = 0\nwhile attempts < 3:\n    attempts += 1\n    if attempts == 2:\n        print("Skipping attempt 2")\n        continue\n    print(f"Attempt {attempts}")\nprint("Finished")',
          output: "Attempt 1\nSkipping attempt 2\nAttempt 3\nFinished",
          explanation:
            "attempts += 1 is shorthand for attempts = attempts + 1. continue skips the print for attempt 2 but still reaches the condition again, and the loop ends after three attempts.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Infinite loop warning",
          content:
            "If the loop condition never changes, the program never finishes. In this course, the Stop button terminates your code. Write the update line first, then the work that depends on it.",
        },
        {
          type: "check",
          question: tf(
            "d4-c2",
            "Loops",
            "programming",
            "A while loop always runs at least once.",
            false,
            "If the condition is False at the start, the while loop body never runs. A do-while pattern would guarantee one run, but Python does not have a built-in do-while loop.",
          ),
        },
      ],
    },
    {
      id: "d4-s3",
      title: "Lists: ordered collections",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **list** stores multiple values in order. Create one with square brackets: `marks = [72, 45, 90]`. Access an item with its **index**, starting at 0. `marks[0]` is 72. Negative indices count from the end: `marks[-1]` is 90. Slicing `marks[0:2]` returns the first two items.\n\nLists are mutable: you can append, update, or remove items. `len(marks)` gives the count. `sum(marks)` adds numeric values. A loop is the standard way to apply logic to every item.\n\nIf you ask for an index that does not exist, Python raises IndexError. Empty lists are valid, so guard calculations that divide by length.",
        },
        {
          type: "code",
          language: "python",
          title: "Processing marks",
          code:
            'marks = [72, 45, 90, 38, 55]\nprint(marks[0])\nprint(marks[-1])\nprint(len(marks))\nprint(sum(marks))\n\npassed = 0\nfor mark in marks:\n    if mark >= 40:\n        passed += 1\nprint(f"Passed {passed} of {len(marks)}")',
          output: "72\n55\n5\n300\nPassed 4 of 5",
          explanation:
            "Index 0 is the first mark; index -1 is the last. The loop checks each mark and increments a counter when it is at least 40.",
        },
        {
          type: "check",
          question: fillq(
            "d4-c3",
            "Lists",
            "programming",
            "What is the index of the first item in a Python list?",
            "0",
            "Python uses zero-based indexing. The first item is at index 0.",
          ),
        },
      ],
    },
    {
      id: "d4-s4",
      title: "Dictionaries: labeled data",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **dictionary** stores key-value pairs. Each key is unique and maps to a value. Use dictionaries when each value has a meaningful label: `student = {\"name\": \"Asha\", \"marks\": [78, 85, 91]}`.\n\nAccess a value with its key: `student[\"name\"]`. If the key does not exist, Python raises KeyError. Use `.get(\"key\", default)` when a missing key is acceptable. Add or update with assignment: `student[\"goal\"] = \"AI Product Engineer\"`.\n\nA list is best when order and position matter. A dictionary is best when you look data up by name. You can combine them: a list of dictionaries is the basic shape of JSON data returned by APIs.",
        },
        {
          type: "code",
          language: "python",
          title: "Student record and loop",
          code:
            'student = {"name": "Asha", "marks": [78, 85, 91]}\nname = student["name"]\naverage = sum(student["marks"]) / len(student["marks"])\nprint(f"{name}: average {average:.1f}")\nprint(student.get("email", "No email provided"))\n\nfor subject, mark in {"Python": 88, "HTML": 92, "SQL": 76}.items():\n    print(f"{subject}: {mark}")',
          output: "Asha: average 84.7\nNo email provided\nPython: 88\nHTML: 92\nSQL: 76",
          explanation:
            "Dictionary values can be lists. .get avoids a KeyError for a missing email. .items() yields key-value pairs for looping.",
        },
        {
          type: "check",
          question: mcq(
            "d4-c4",
            "Dictionaries",
            "programming",
            "Which collection is best for looking up a value by a meaningful label?",
            ["List", "Dictionary", "String", "Boolean"],
            1,
            "Dictionaries map keys to values, which makes labeled lookups clear and direct.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Marks summary",
      language: "python",
      code:
        'marks = [65, 82, 49, 91, 73]\ntotal = 0\nhighest = marks[0]\n\nfor mark in marks:\n    total += mark\n    if mark > highest:\n        highest = mark\n\naverage = total / len(marks)\nprint(f"Total: {total}")\nprint(f"Average: {average:.1f}")\nprint(f"Highest: {highest}")',
      output: "Total: 360\nAverage: 72.0\nHighest: 91",
      walkthrough: [
        "total starts at 0 and accumulates every mark.",
        "highest starts as the first mark and is replaced only by a larger value.",
        "len(marks) supplies the divisor for the average.",
      ],
    },
    {
      title: "Countdown with while",
      language: "python",
      code:
        'countdown = 3\nwhile countdown > 0:\n    print(countdown)\n    countdown -= 1\nprint("Build!")',
      output: "3\n2\n1\nBuild!",
      walkthrough: [
        "The condition is checked before each iteration.",
        "countdown -= 1 is essential; without it the loop would never end.",
        "When countdown reaches 0, the loop stops and the final line runs.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Forgetting to change the while-loop variable.",
      why: "The condition remains True forever, so the loop runs indefinitely.",
      fix: "Update the variable inside the loop, for example count += 1, before the loop can repeat.",
    },
    {
      mistake: "Thinking range(1, 5) includes 5.",
      why: "The stop value is excluded by design.",
      fix: "Use range(1, 6) for 1 through 5.",
    },
    {
      mistake: "Using an index equal to the length of a list.",
      why: "Valid indices end at length - 1, so length is out of range.",
      fix: "Use marks[len(marks) - 1] or simply marks[-1] for the last item.",
    },
  ],
  guidedPractice: {
    title: "Class marks processor",
    steps: [
      "Create a list of five marks.",
      "Loop through the list and count how many are at least 40.",
      "Calculate the average using sum() and len().",
      "Find the highest mark with a loop and an if statement.",
      "Print a three-line report using f-strings.",
    ],
  },
  exercise: exercise({
    id: "d4-marks-summary",
    kind: "code",
    title: "Function: summarize marks",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(marks) that returns a single line exactly like 'Passed: 4/5 | Average: 60.0'. A mark passes at 40 or above. Average is formatted to one decimal place. An empty list returns 'Passed: 0/0 | Average: 0.0'.",
    requirements: [
      "Use a for loop to count passes and accumulate the total.",
      "Guard against division by zero for an empty list.",
      "Format the average with one decimal place.",
    ],
    starter:
      "def solve(marks):\n    passed = 0\n    total = 0\n    # Loop, count, average, return the formatted string\n    pass\n",
    solution:
      'def solve(marks):\n    passed = 0\n    total = 0\n    for mark in marks:\n        total += mark\n        if mark >= 40:\n            passed += 1\n    average = total / len(marks) if marks else 0\n    return f"Passed: {passed}/{len(marks)} | Average: {average:.1f}"\n',
    tests: [
      functionTest("Mixed marks", [[45, 72, 38, 90, 55]], "Passed: 4/5 | Average: 60.0"),
      functionTest("Empty list", [[]], "Passed: 0/0 | Average: 0.0"),
      functionTest("All fail", [[12, 20, 39]], "Passed: 0/3 | Average: 23.7"),
      functionTest("Boundary pass", [[40, 40]], "Passed: 2/2 | Average: 40.0"),
    ],
    hints: [
      "Use total += mark inside the loop.",
      "A conditional expression can supply 0 for the empty list: total / len(marks) if marks else 0.",
      "Match the separators and spacing in the expected string exactly.",
    ],
    edgeCases: ["Empty list must not divide by zero.", "Exactly 40 counts as passed.", "Average rounds to one decimal place."],
  }),
  quiz: [
    mcq(
      "d4-q1",
      "Loops",
      "programming",
      "How many times does the body of `for i in range(4)` run?",
      ["3", "4", "5", "Forever"],
      1,
      "range(4) yields 0,1,2,3: four iterations.",
    ),
    predictq(
      "d4-q2",
      "Lists",
      "programming",
      "What is printed?",
      'marks = [70, 85, 91]\nprint(marks[1])\nprint(marks[-1])',
      "python",
      ["85\n91"],
      "Index 1 is the second item (85). Index -1 is the last item (91).",
    ),
    mcq(
      "d4-q3",
      "Loops",
      "programming",
      "Which statement exits a loop immediately?",
      ["continue", "break", "pass", "return"],
      1,
      "break ends the loop. continue skips the rest of the current iteration only.",
    ),
    tf(
      "d4-q4",
      "Loops",
      "programming",
      "A while loop may run zero times.",
      true,
      "If the condition is False before the first iteration, the body is skipped entirely.",
    ),
    mcq(
      "d4-q5",
      "Dictionaries",
      "programming",
      "Which expression safely reads key 'email' when it may not exist?",
      ['student["email"]', 'student.get("email", "none")', "student.email", "student(5)"],
      1,
      ".get returns the default instead of raising KeyError when the key is absent.",
    ),
    fillq(
      "d4-q6",
      "Lists",
      "programming",
      "The function that returns the number of items in a list is ____.",
      "len",
      "len(marks) returns the count. Use it for averages and loop summaries.",
    ),
    predictq(
      "d4-q7",
      "Loops",
      "programming",
      "What is printed?",
      'for i in range(1, 4):\n    print(i * 2)',
      "python",
      ["2\n4\n6"],
      "range(1, 4) yields 1, 2, 3. Doubling each produces 2, 4, 6.",
    ),
    tf(
      "d4-q8",
      "Loops",
      "programming",
      "continue stops the entire loop.",
      false,
      "continue skips only the rest of the current iteration. break stops the entire loop.",
    ),
  ],
  summary: [
    "for loops iterate over collections; while loops repeat while a condition holds.",
    "range(start, stop, step) excludes the stop value.",
    "Lists are ordered and zero-indexed; dictionaries map unique keys to values.",
    "break exits a loop; continue skips one iteration.",
    "Always update while-loop variables to avoid infinite loops.",
  ],
  cheatsheet: [
    { term: "for item in items:", def: "Visit each item in a collection." },
    { term: "for i in range(n):", def: "Repeat n times with i from 0 to n-1." },
    { term: "while condition:", def: "Repeat while the condition remains True." },
    { term: "list[index]", def: "Read an item; negative indices count from the end." },
    { term: "dict.get(key, default)", def: "Read a key without raising KeyError." },
    { term: "len(collection)", def: "Number of items." },
  ],
  glossary: [
    { term: "Iteration", def: "One complete pass through a loop body." },
    { term: "Index", def: "A position in an ordered collection, starting at 0." },
    { term: "List", def: "An ordered, mutable collection written with square brackets." },
    { term: "Dictionary", def: "A mutable collection of key-value pairs." },
    { term: "Infinite loop", def: "A loop whose condition never becomes False." },
  ],
  resources: [
    {
      title: "Python — More Control Flow Tools",
      url: "https://docs.python.org/3/tutorial/controlflow.html",
      note: "Read the for statement, range, break/continue, and the first part of data structures.",
    },
    {
      title: "Python — Data Structures",
      url: "https://docs.python.org/3/tutorial/datastructures.html",
      note: "Focus on lists and dictionaries. Skim sets and tuples for now.",
    },
  ],
  optionalChallenge:
    "Given a list of dictionaries for five students, each with name and marks, print the class average and the name of the top student. Handle an empty list without crashing.",
};
