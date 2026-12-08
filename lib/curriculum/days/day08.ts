import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day08: Lesson = {
  day: 8,
  week: 2,
  title: "JavaScript fundamentals",
  subtitle: "Learn the core JavaScript building blocks: values, variables, functions, arrays, objects, and control flow.",
  domains: ["frontend", "programming"],
  minutes: 120,
  objectives: [
    "Use JavaScript values, types, variables, and operators correctly.",
    "Write functions that take inputs and return results.",
    "Store and access data with arrays and objects.",
    "Control program flow with conditions and loops.",
  ],
  prerequisites: ["Day 1-5: programming basics in Python", "Day 6-7: HTML/CSS files and browser basics"],
  why: "JavaScript is the language that makes web interfaces interactive. It also appears on the backend with Node.js and in many AI product tools. Learning its fundamentals gives you the ability to validate input, transform data, and control what the interface shows. The logic is familiar from Python, but the syntax and runtime environment are different.",
  analogy:
    "JavaScript fundamentals are like learning the basic moves in a new board game. The strategy may feel familiar if you have played other games, but you still need to learn the pieces, the legal moves, and the turn order. Once the basics are clear, you can combine them into useful behavior.",
  simpler:
    "JavaScript stores values in variables, makes decisions with if, repeats work with loops, and packages logic into functions. Arrays hold ordered lists, and objects hold named properties.",
  telugu:
    "JavaScript లో values ను variables లో నిల్వ చేస్తాము. Functions ద్వారా code ను తిరిగి ఉపయోగించవచ్చు. Arrays లో list లాంటి data, objects లో name-value జతల data నిల్వ చేస్తాము. Conditions మరియు loops తో program flow ను నియంత్రిస్తాము.",
  realProduct:
    "A dashboard uses JavaScript to calculate completion percentage, filter tasks, and decide which message to show. For example, when a learner marks a task done, JavaScript updates the data and computes a new progress summary before the UI renders it.",
  sections: [
    {
      id: "d8-s1",
      title: "Values, types, and variables",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "JavaScript has several basic **value types**. A **number** represents numeric values like `42` or `3.5`. A **string** represents text, such as `\"Hello\"`. A **boolean** represents `true` or `false`. `null` means an intentional empty value, and `undefined` means a value was not assigned.\n\nA **variable** is a named container for a value. Use `let` when the value may change. Use `const` when the binding should not be reassigned. Prefer `const` by default because it makes code easier to reason about. Avoid `var` in modern JavaScript because it has older scoping rules that can be confusing.\n\nJavaScript is dynamically typed: a variable can hold a number now and a string later if declared with `let`. That flexibility is convenient, but it also means you should name variables clearly and check assumptions when data comes from users.",
        },
        {
          type: "diagram",
          id: "variables-memory",
          caption: "Variables are names that point to values while the program runs.",
        },
        {
          type: "code",
          language: "javascript",
          title: "Variables and types",
          code: `const courseName = "AI FORGE";
let completedDays = 7;
const isBeginner = true;
let nextGoal;

console.log(typeof courseName);
console.log(typeof completedDays);
console.log(typeof isBeginner);
console.log(typeof nextGoal);`,
          output: "string\nnumber\nboolean\nundefined",
          explanation:
            "typeof shows the kind of value. nextGoal is undefined because it was declared but not assigned a value.",
        },
        {
          type: "check",
          question: mcq(
            "d8-c1",
            "JavaScript variables",
            "frontend",
            "Which declaration is best for a value that should not be reassigned?",
            ["const", "let", "var", "loop"],
            0,
            "const prevents reassignment of the binding. Use let when you need to change the value later.",
          ),
        },
      ],
    },
    {
      id: "d8-s2",
      title: "Operators, conditions, and functions",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "Operators let you compute and compare values. `+`, `-`, `*`, `/`, and `%` perform arithmetic. `===` checks strict equality, meaning both value and type match. `!==` checks strict inequality. Prefer `===` over `==` because `==` can perform type conversion in surprising ways.\n\nA **condition** uses `if`, `else if`, and `else` to run different code for different cases. The condition inside parentheses must evaluate to true or false. Use conditions for decisions like pass/fail, empty input, or which message to show.\n\nA **function** is a reusable block of logic. Parameters are input names. The `return` keyword sends a value back to the caller. A function that returns a value is easy to test because you can call it with different inputs and check the result.",
        },
        {
          type: "code",
          language: "javascript",
          title: "A simple decision function",
          code: `function gradeFor(score) {
  if (score >= 80) {
    return "A";
  }
  if (score >= 60) {
    return "B";
  }
  return "Needs practice";
}

console.log(gradeFor(85));
console.log(gradeFor(62));
console.log(gradeFor(40));`,
          output: "A\nB\nNeeds practice",
          explanation:
            "Each return exits the function immediately. That keeps the logic flat and easy to read.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Use strict equality",
          content:
            "In JavaScript, `\"5\" == 5` is true because of type coercion, but `\"5\" === 5` is false. Strict equality avoids many beginner bugs.",
        },
        {
          type: "check",
          question: predictq(
            "d8-c2",
            "JavaScript conditions",
            "frontend",
            "What does this code print?",
            `const score = 72;
if (score >= 70) {
  console.log("Pass");
} else {
  console.log("Retry");
}`,
            "javascript",
            ["Pass"],
            "The condition 72 >= 70 is true, so the first branch runs.",
          ),
        },
      ],
    },
    {
      id: "d8-s3",
      title: "Arrays and loops",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **array** stores an ordered list of values. Each item has an index starting at 0. You can read an item with `marks[0]`, get the length with `marks.length`, and add an item with `marks.push(value)`.\n\nA **loop** repeats work. A `for` loop is useful when you need index-based control. A `for...of` loop is readable when you want each item in an array. Loops are useful for totals, counts, searching, and transforming data.\n\nWhen looping, be clear about the variable that accumulates the result. For a total, start at 0 and add each mark. For a count, start at 0 and add 1 when a condition matches.",
        },
        {
          type: "code",
          language: "javascript",
          title: "Looping through an array",
          code: `const marks = [70, 85, 90];
let total = 0;

for (const mark of marks) {
  total += mark;
}

const average = total / marks.length;
console.log(total);
console.log(average);`,
          output: "245\n81.66666666666667",
          explanation:
            "The loop adds each mark to total. The average uses the final total divided by the number of items.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Empty arrays",
          content:
            "Before dividing by `marks.length`, consider what should happen when the array is empty. Dividing by zero gives `Infinity` in JavaScript, which is usually not the result you want.",
        },
        {
          type: "check",
          question: fillq(
            "d8-c3",
            "JavaScript arrays",
            "frontend",
            "The first index in a JavaScript array is ______.",
            ["0", "zero"],
            "JavaScript arrays are zero-indexed, so the first element is at index 0.",
          ),
        },
      ],
    },
    {
      id: "d8-s4",
      title: "Objects and putting it together",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **object** stores related data as key-value pairs. For example, a student object can hold `name`, `marks`, and `active` properties. You access a property with dot notation like `student.name`.\n\nObjects are useful when values belong together. An array is good for a list of similar items. An object is good for one thing with named fields. You can also combine them: an array of objects is a common pattern for task lists, users, and API results.\n\nWhen building small programs, a good pattern is: write a function, pass input data in, compute a result, and return it. Returning data makes the function easy to reuse in a browser, a test, or a server.",
        },
        {
          type: "code",
          language: "javascript",
          title: "Object and function together",
          code: `function summarizeStudent(student) {
  const total = student.marks.reduce((sum, mark) => sum + mark, 0);
  const average = total / student.marks.length;
  return {
    name: student.name,
    total: total,
    average: average,
  };
}

const result = summarizeStudent({ name: "Asha", marks: [80, 90] });
console.log(result);`,
          output: "{ name: 'Asha', total: 170, average: 85 }",
          explanation:
            "The function reads properties from the input object and returns a new object. This pattern keeps data transformation clear.",
        },
        {
          type: "check",
          question: tf(
            "d8-c4",
            "JavaScript objects",
            "frontend",
            "An object property can be accessed with dot notation, such as student.name.",
            true,
            "Dot notation is the common way to access a known property name on an object.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Calculate a total and average",
      language: "javascript",
      code: `function summarizeMarks(marks) {
  let total = 0;
  for (const mark of marks) {
    total += mark;
  }
  const average = marks.length === 0 ? 0 : total / marks.length;
  return { total: total, average: average };
}

console.log(summarizeMarks([60, 70, 80]));`,
      output: "{ total: 210, average: 70 }",
      walkthrough: [
        "The function accepts one input: an array of marks.",
        "A loop accumulates the total starting from 0.",
        "The average is guarded so an empty array does not cause a bad result.",
        "The function returns an object that can be tested or displayed.",
      ],
    },
    {
      title: "Use an object for a task status",
      language: "javascript",
      code: `function taskLabel(task) {
  if (task.done) {
    return task.title + " (done)";
  }
  return task.title + " (pending)";
}

console.log(taskLabel({ title: "Read DOM notes", done: false }));`,
      output: "Read DOM notes (pending)",
      walkthrough: [
        "The task is an object with title and done properties.",
        "The condition checks a boolean property.",
        "The function returns a string based on the object's state.",
        "This same pattern is useful when rendering UI labels.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Using == and getting unexpected type conversion.",
      why: "Loose equality can treat different types as equal in surprising ways.",
      fix: "Use === and !== for comparisons unless you have a very specific reason not to.",
    },
    {
      mistake: "Forgetting to return a value from a function.",
      why: "The caller receives undefined, so calculations or tests fail.",
      fix: "Return the computed result when the function's job is to produce data.",
    },
    {
      mistake: "Assuming an array is not empty before dividing by its length.",
      why: "An empty list can produce an invalid average like Infinity or a meaningless result.",
      fix: "Handle the empty case explicitly before dividing.",
    },
  ],
  guidedPractice: {
    title: "Build a marks summary function",
    steps: [
      "Create a file named marks.js and define a function named solve(marks).",
      "Inside the function, create a total variable starting at 0.",
      "Loop over the marks array and add each mark to total.",
      "Calculate average; if the array is empty, use 0.",
      "Decide a grade using if conditions (for example A, B, C, D).",
      "Return an object with total, average, and grade.",
      "Test the function with three different arrays, including an empty array.",
    ],
  },
  exercise: exercise({
    id: "d8-marks-summary",
    kind: "code",
    title: "Function: marks summary",
    language: "javascript",
    difficulty: 2,
    brief:
      "Write solve(marks) that returns an object with total, average, and grade. Average must be rounded to one decimal place. Grade is A for average >= 80, B for >= 60, C for >= 40, otherwise D.",
    requirements: [
      "Define a function named solve that takes one parameter: marks.",
      "Return an object with keys total, average, and grade.",
      "Round average to one decimal place as a number.",
      "Return { total: 0, average: 0, grade: \"D\" } when marks is empty.",
    ],
    starter: `function solve(marks) {
  // Calculate total, average, and grade.
  // Return an object like { total: 0, average: 0, grade: "D" }.
}
`,
    solution: `function solve(marks) {
  if (!Array.isArray(marks) || marks.length === 0) {
    return { total: 0, average: 0, grade: "D" };
  }

  let total = 0;
  for (const mark of marks) {
    total += mark;
  }

  const average = Math.round((total / marks.length) * 10) / 10;
  let grade = "D";
  if (average >= 80) {
    grade = "A";
  } else if (average >= 60) {
    grade = "B";
  } else if (average >= 40) {
    grade = "C";
  }

  return { total: total, average: average, grade: grade };
}
`,
    tests: [
      functionTest("High scores", [[80, 90, 100]], { total: 270, average: 90, grade: "A" }),
      functionTest("Mixed scores", [[50, 60, 70]], { total: 180, average: 60, grade: "B" }),
      functionTest("Low scores edge case", [[30, 20]], { total: 50, average: 25, grade: "D" }),
      functionTest("Empty list", [[]], { total: 0, average: 0, grade: "D" }, true),
    ],
    hints: [
      "Start total at 0 before the loop.",
      "Use Math.round((total / marks.length) * 10) / 10 to round to one decimal place.",
      "Check the highest grade condition first so lower conditions do not catch it too early.",
    ],
    edgeCases: [
      "An empty array should not cause division by zero.",
      "Average 60 should return grade B, not C.",
      "Rounding should produce a number, not a string.",
    ],
  }),
  quiz: [
    mcq(
      "d8-q1",
      "JavaScript variables",
      "frontend",
      "Which keyword creates a variable that cannot be reassigned?",
      ["const", "let", "var", "static"],
      0,
      "const creates a binding that cannot be reassigned. The value itself may still be mutable if it is an object or array.",
    ),
    tf(
      "d8-q2",
      "JavaScript equality",
      "frontend",
      "The === operator checks both value and type.",
      true,
      "Strict equality requires the type and the value to match, which avoids coercion surprises.",
    ),
    predictq(
      "d8-q3",
      "JavaScript functions",
      "frontend",
      "What does this code print?",
      `function double(n) {
  return n * 2;
}
console.log(double(4));`,
      "javascript",
      ["8"],
      "The function multiplies 4 by 2 and returns 8, which console.log prints.",
    ),
    fillq(
      "d8-q4",
      "JavaScript arrays",
      "frontend",
      "The property used to get the number of items in an array is ______.",
      ["length", ".length"],
      "The length property reports how many elements are in an array.",
    ),
    mcq(
      "d8-q5",
      "JavaScript control flow",
      "frontend",
      "Which statement is best for repeating work over every item in an array when you do not need the index?",
      ["for...of", "if", "const", "return"],
      0,
      "for...of iterates over values in an array and is readable when the index is not needed.",
    ),
    mcq(
      "d8-q6",
      "JavaScript objects",
      "frontend",
      "How do you access the name property of an object stored in student?",
      ["student.name", "student[name]", "student->name", "name.student"],
      0,
      "Dot notation is the standard way to access a known property name.",
    ),
    tf(
      "d8-q7",
      "JavaScript functions",
      "frontend",
      "A function that returns a result is usually easier to test than a function that only prints output.",
      true,
      "Returned values can be compared directly in tests. Printed output is harder to reuse in other logic.",
    ),
    predictq(
      "d8-q8",
      "JavaScript loops",
      "frontend",
      "What does this code print?",
      `let total = 0;
for (const n of [2, 3, 5]) {
  total += n;
}
console.log(total);`,
      "javascript",
      ["10"],
      "The loop adds 2, then 3, then 5 for a final total of 10.",
    ),
  ],
  summary: [
    "JavaScript uses values like numbers, strings, booleans, null, and undefined.",
    "Use const by default, let when reassignment is needed, and prefer strict equality with ===.",
    "Functions package reusable logic and return values that can be tested.",
    "Arrays store ordered lists and loops help process them.",
    "Objects group named properties and are often combined with arrays for real app data.",
  ],
  cheatsheet: [
    { term: "const", def: "Declares a variable binding that cannot be reassigned." },
    { term: "===", def: "Strict equality operator that compares value and type." },
    { term: "function", def: "Defines reusable logic with parameters and an optional return value." },
    { term: "array.length", def: "The number of elements in an array." },
    { term: "for...of", def: "Loops over each value in an iterable such as an array." },
    { term: "object.property", def: "Dot notation for reading a property from an object." },
  ],
  glossary: [
    { term: "String", def: "A text value written in quotes." },
    { term: "Boolean", def: "A value that is either true or false." },
    { term: "Parameter", def: "A named input in a function definition." },
    { term: "Return value", def: "The value a function sends back to its caller." },
    { term: "Array", def: "An ordered list of values accessed by index." },
    { term: "Object", def: "A collection of named key-value properties." },
  ],
  resources: [
    {
      title: "MDN: JavaScript First Steps",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting",
      note: "Use the first steps modules for variables, conditionals, functions, and loops.",
    },
    {
      title: "MDN: JavaScript data types and data structures",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures",
      note: "Read the sections on primitive values and objects to clarify how JavaScript stores data.",
    },
    {
      title: "javascript.info: The JavaScript language",
      url: "https://javascript.info/first-steps",
      note: "A clear reference for fundamentals; focus on variables, types, comparisons, and functions.",
    },
  ],
  optionalChallenge:
    "Extend solve(marks) to also return a passed boolean that is true when average is 40 or higher. Update your own manual tests before changing code.",
};
