import type { Lesson } from "../../types";
import { exercise, mcq, predictq, stdoutTest, tf, fillq } from "../helpers";

export const day01: Lesson = {
  day: 1,
  week: 1,
  title: "Introduction to computers and programming",
  subtitle: "Understand the machine, write your first Python program, and set up a real workspace.",
  domains: ["programming"],
  minutes: 120,
  objectives: [
    "Explain the difference between hardware, software, and an operating system.",
    "Describe what source code is and why Python uses an interpreter.",
    "Install or open a Python environment and run a file from a terminal.",
    "Write, run, and comment a Python program that prints formatted text.",
  ],
  prerequisites: ["A computer with a keyboard", "No programming experience required"],
  why: "Every app you will build later — a dashboard, an API, an AI product — is ultimately instructions executed by a computer. Understanding that chain removes the mystery. When something breaks, you will know whether the problem is your code, a tool, or the environment.",
  analogy:
    "A computer is like a very literal kitchen assistant. Hardware is the kitchen: stove, fridge, knives. Software is the recipe. The operating system is the kitchen manager who decides which recipe gets the stove and when. A program is a recipe written in a language the assistant can follow precisely — it will never guess what you meant.",
  simpler:
    "A computer stores and moves numbers. Software is a list of instructions that tells it which numbers to move. Programming is writing those instructions in a language humans can read. Python is one of those languages, and it is designed to be readable.",
  telugu:
    "కంప్యూటర్ అంటే సూచనలను అనుసరించి పని చేసే యంత్రం. మనం రాసే సూచనలను 'code' అంటారు. Python అనేది సులభంగా చదవగలిగే programming language. మీరు ఈరోజు మొదటి సూచనను రాసి, దానిని run చేస్తారు.",
  realProduct:
    "When ChatGPT returns an answer, thousands of lines of Python and other languages are coordinating servers, tokens, and network requests. Day 1 is the first link in that chain: getting one instruction to execute reliably.",
  sections: [
    {
      id: "d1-s1",
      title: "What a computer actually does",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "A computer has two broad parts. **Hardware** is everything you can touch: the processor (CPU), memory (RAM), storage (SSD), screen, and keyboard. **Software** is everything you cannot touch: the programs and data that tell the hardware what to do.\n\nSoftware comes in layers. The **operating system** (Windows, macOS, Linux) manages files, memory, windows, and permissions. Applications such as a browser or code editor run on top of it. Your Python program runs even higher, using the services the operating system provides.\n\nA useful mental model is a stack: hardware at the bottom, operating system in the middle, applications above it, and your code at the top. Each layer hides complexity from the layer above. You do not need to know how a transistor works to print a sentence — but you do need to know that your code ultimately depends on these layers.",
        },
        {
          type: "diagram",
          id: "python-execution",
          caption: "Your source code becomes output through a chain of layers. Click each step.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Memory vs storage",
          content:
            "RAM is short-term working space. It is fast and erased when power is lost. Storage (an SSD or hard disk) is long-term and keeps files after shutdown. When a program runs, the operating system loads it from storage into RAM.",
        },
        {
          type: "check",
          question: mcq(
            "d1-c1",
            "Computer fundamentals",
            "programming",
            "Which item is software?",
            ["The CPU", "A Python program", "The RAM chip", "The keyboard"],
            1,
            "A Python program is instructions and data, so it is software. The CPU, RAM, and keyboard are hardware.",
          ),
        },
      ],
    },
    {
      id: "d1-s2",
      title: "What programming means",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**Programming** is the act of writing precise instructions that a computer can execute. A computer cannot interpret an unclear goal such as \"make my life easier\". You must break the goal into steps: read a number, compare it to another number, display a message.\n\nThe instructions you write are called **source code**. Source code is stored in a text file. It is not magic and it is not a secret language — it is structured English-like text with strict grammar.\n\nHumans write in **programming languages** because raw machine code (binary instructions) is difficult to read and different for every processor. Python, JavaScript, and SQL are programming languages at different levels of abstraction. Python is especially popular for beginners and for AI work because its syntax stays close to plain English.",
        },
        {
          type: "heading",
          content: "Compilers and interpreters",
        },
        {
          type: "text",
          content:
            "A **compiler** translates a whole program into machine code before it runs. An **interpreter** reads and executes source code step by step. Python uses an interpreter (technically, it compiles to bytecode first, then an interpreter runs that bytecode).\n\nThis difference affects your daily experience. With Python you can run a file immediately and see errors line by line. With a compiled language you usually run a build step first. Neither approach is better in every situation; they optimize for different needs.",
        },
        {
          type: "compare",
          leftTitle: "Compiler",
          left: ["Translates the entire program first", "Produces a separate executable file", "Examples: C, C++, Rust, Go"],
          rightTitle: "Interpreter",
          right: ["Executes code step by step", "You run the source file directly", "Examples: Python, JavaScript (in a browser), Ruby"],
        },
        {
          type: "code",
          language: "python",
          title: "Your first line of Python",
          code: 'print("Hello, AI FORGE!")',
          output: "Hello, AI FORGE!",
          explanation:
            "print is a built-in function. The text inside the quotation marks is a string. Parentheses call the function; the quotes mark where the text starts and ends.",
        },
        {
          type: "check",
          question: mcq(
            "d1-c2",
            "Programming fundamentals",
            "programming",
            "What is source code?",
            [
              "The electricity that powers a computer",
              "Human-readable instructions stored in a text file",
              "A type of computer screen",
              "A database of finished apps",
            ],
            1,
            "Source code is the human-readable text programmers write. Tools translate it into instructions the machine can execute.",
          ),
        },
      ],
    },
    {
      id: "d1-s3",
      title: "Set up your workspace",
      minutes: 30,
      blocks: [
        {
          type: "text",
          content:
            "You need two tools: a **terminal** (also called a command line or shell) and a **code editor**. The terminal lets you run commands and start programs. A code editor helps you write files with syntax colors and fewer typos.\n\nOn Windows, open **Windows Terminal** or **PowerShell**. On macOS, open **Terminal**. On Linux, open your terminal application. A terminal shows a prompt where you type a command and press Enter.\n\nInstall **Python 3** from the official Python website. During installation on Windows, tick **Add Python to PATH**. Then verify the installation by asking Python for its version.",
        },
        {
          type: "steps",
          items: [
            "Install Python 3 from python.org (Windows: enable 'Add Python to PATH').",
            "Install Visual Studio Code from code.visualstudio.com.",
            "Open a terminal and run: python --version (or python3 --version). You should see Python 3.x.",
            "Create a folder for this course, for example Documents/ai-forge.",
            "Create a file named hello.py inside that folder and open it in your editor.",
            "In the terminal, move into the folder with cd, then run: python hello.py.",
          ],
        },
        {
          type: "callout",
          tone: "tip",
          title: "If 'python' is not recognized",
          content:
            "Try python3. If both fail, Python was likely installed without PATH. Reinstall and tick the PATH option, then close and reopen the terminal. Restarting the terminal matters because it reads PATH when it starts.",
        },
        {
          type: "code",
          language: "python",
          title: "hello.py",
          code: '# This is a comment. Python ignores it.\nprint("Hello, world!")\nprint("I am learning to build AI products.")',
          output: "Hello, world!\nI am learning to build AI products.",
          explanation:
            "Lines run from top to bottom. The # line is a comment for humans. Each print call produces one line of output.",
        },
        {
          type: "check",
          question: tf(
            "d1-c3",
            "Development environment",
            "programming",
            "A terminal is used to run commands and start programs.",
            true,
            "The terminal is a text interface for running commands. You still use a code editor to write files.",
          ),
        },
      ],
    },
    {
      id: "d1-s4",
      title: "Print statements and comments",
      minutes: 35,
      blocks: [
        {
          type: "text",
          content:
            "The `print()` function displays information. You can print text, numbers, and expressions. Text must be wrapped in quotes. Numbers should not be wrapped in quotes if you intend to calculate with them.\n\nA **comment** begins with `#` and continues to the end of the line. Comments explain why code exists, not what an obvious line does. Good comments save future-you from confusion.\n\nPython is case-sensitive. `Print` and `print` are different names. Indentation at the start of a line is also meaningful; on Day 1, keep every line at the left edge unless a later lesson tells you otherwise.",
        },
        {
          type: "code",
          language: "python",
          title: "Printing multiple lines",
          code: 'print("Name: Priya")\nprint("Goal: AI Product Engineer")\nprint(2026)\n# The next line is only a comment, so it produces no output\n# print("This line is disabled")',
          output: "Name: Priya\nGoal: AI Product Engineer\n2026",
          explanation:
            "Each print call ends with a newline by default. Text is printed without the quotes. The disabled print line does nothing because it starts with #.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Common beginner error",
          content:
            "Forgetting a closing quote or parenthesis produces a SyntaxError. The error points to where Python became confused, which is not always the exact spot you forgot the character. Read the line number and inspect nearby lines.",
        },
        {
          type: "check",
          question: predictq(
            "d1-c4",
            "print output",
            "programming",
            "What does this program print?",
            'print("Python")\nprint("First step")',
            "python",
            ["Python\nFirst step", "Python First step"],
            "print writes each value followed by a newline, so the two lines appear separately.",
          ),
        },
      ],
    },
    {
      id: "d1-s5",
      title: "Run, break, and fix",
      minutes: 10,
      optional: true,
      blocks: [
        {
          type: "text",
          content:
            "Before you move on, practice the full loop: write a line, run the file, read the output, change the line, run again. This feedback loop is the core skill of programming. Do not just read about code — execute it.\n\nIf you see an error, do not panic. Read the last line of the error first. It names the error type. Then look at the line number. Fix one problem at a time and run again.",
        },
        {
          type: "callout",
          tone: "success",
          title: "Checkpoint",
          content:
            "You can now explain hardware, software, source code, interpreters, comments, and print. Those concepts appear in every later week, including when you deploy an AI product.",
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Personal introduction card",
      language: "python",
      code:
        'print("=== Learning Card ===")\nprint("Name: Arjun")\nprint("Focus: AI Product Engineering")\nprint("Daily study: 120 minutes")\nprint("=== End ===")',
      output:
        "=== Learning Card ===\nName: Arjun\nFocus: AI Product Engineering\nDaily study: 120 minutes\n=== End ===",
      walkthrough: [
        "Five print calls execute from top to bottom.",
        "Each string is displayed exactly, without the surrounding quotes.",
        "The decorative === text is still a string, so it needs quotes.",
      ],
    },
    {
      title: "Using comments to plan before coding",
      language: "python",
      code:
        '# Step 1: greet the learner\nprint("Welcome to AI FORGE")\n# Step 2: state the mission\nprint("Today I write my first program")\n# Step 3: end with encouragement\nprint("Small steps, real products")',
      output:
        "Welcome to AI FORGE\nToday I write my first program\nSmall steps, real products",
      walkthrough: [
        "Comments can describe your plan before you write code.",
        "The interpreter skips comment lines entirely.",
        "Clear plans make larger programs easier to debug.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: 'Writing print("Hello" without a closing parenthesis.',
      why: "The function call never ends, so Python cannot parse the line.",
      fix: 'Close both the string and the call: print("Hello").',
    },
    {
      mistake: "Typing Print instead of print.",
      why: "Python is case-sensitive; Print is an unknown name.",
      fix: "Use lowercase print exactly.",
    },
    {
      mistake: "Running python hello.py from the wrong folder.",
      why: "The terminal looks for hello.py in the current directory.",
      fix: "Use cd to enter the folder that contains the file, then run the command.",
    },
  ],
  guidedPractice: {
    title: "Build a three-line learning card",
    steps: [
      "Create a new file named about_me.py.",
      "Print a title line surrounded by = characters.",
      "Print your name and your career goal on separate lines.",
      "Add one comment explaining why you are learning AI product engineering.",
      "Run the file and compare the output with your expectations. Fix any error before continuing.",
    ],
  },
  exercise: exercise({
    id: "d1-print-card",
    kind: "code",
    title: "Print a learning card",
    language: "python",
    difficulty: 1,
    brief:
      "Write a Python program that prints exactly three lines: Name: Ada, Goal: Build one useful AI product, and Status: Day 1 complete.",
    requirements: [
      "Use three separate print() calls.",
      "Use exact capitalization and spacing shown in the expected output.",
      "Do not print extra blank lines.",
    ],
    starter: '# Write three print statements below\nprint("Name: ")\n',
    solution:
      'print("Name: Ada")\nprint("Goal: Build one useful AI product")\nprint("Status: Day 1 complete")',
    tests: [
      stdoutTest(
        "Three-line learning card",
        "Name: Ada\nGoal: Build one useful AI product\nStatus: Day 1 complete",
      ),
      stdoutTest(
        "No placeholder values",
        "Name: Ada\nGoal: Build one useful AI product\nStatus: Day 1 complete",
        undefined,
        true,
      ),
    ],
    hints: [
      "Each print() call produces one line.",
      'The text inside the quotes must match exactly, including capital letters.',
      "Do not put spaces after the colons unless they are shown in the expected output.",
    ],
    edgeCases: ["Extra blank lines will fail the check.", "Quotes are not printed; only their contents are."],
  }),
  quiz: [
    mcq(
      "d1-q1",
      "Computer fundamentals",
      "programming",
      "Which list contains only hardware?",
      ["CPU, RAM, SSD", "Windows, Python, Chrome", "RAM, Linux, keyboard", "Editor, CPU, terminal"],
      0,
      "CPU, RAM, and SSD are physical components. Operating systems and applications are software.",
    ),
    mcq(
      "d1-q2",
      "Programming fundamentals",
      "programming",
      "What is the main job of an interpreter?",
      [
        "Design the user interface",
        "Execute source code step by step",
        "Store files permanently",
        "Connect a computer to Wi-Fi",
      ],
      1,
      "An interpreter executes source code (often through bytecode) rather than requiring a separate full compile step from the programmer.",
    ),
    tf(
      "d1-q3",
      "Python basics",
      "programming",
      "Comment lines beginning with # are executed by Python.",
      false,
      "Comments are ignored by the interpreter. They exist for humans.",
    ),
    predictq(
      "d1-q4",
      "print output",
      "programming",
      "What is the output?",
      'print("AI")\nprint("FORGE")',
      "python",
      ["AI\nFORGE"],
      "Each print call writes its value and a newline, producing two lines.",
    ),
    mcq(
      "d1-q5",
      "Development environment",
      "programming",
      "You saved hello.py in Documents/ai-forge and opened a terminal in your home folder. What should you do before running python hello.py?",
      [
        "Restart the computer",
        "Use cd to enter Documents/ai-forge",
        "Rename the file to hello.txt",
        "Install a second operating system",
      ],
      1,
      "The terminal runs commands relative to the current directory. Use cd to move into the folder containing the file.",
    ),
    fillq(
      "d1-q6",
      "Python syntax",
      "programming",
      "Fill in the missing built-in function: ______(\"Hello\")",
      "print",
      "print is the built-in function that displays output in the terminal.",
    ),
    mcq(
      "d1-q7",
      "Compiler vs interpreter",
      "programming",
      "Which statement is most accurate?",
      [
        "Python code cannot produce errors.",
        "Python is read and executed with the help of an interpreter.",
        "Python only runs inside a database.",
        "A compiler is required to write comments.",
      ],
      1,
      "Python uses an interpreter to execute bytecode produced from your source file. Comments are discarded before execution.",
    ),
    tf(
      "d1-q8",
      "Python basics",
      "programming",
      "Python variable and function names are case-sensitive.",
      true,
      "print and Print are different names. Case sensitivity is a common source of beginner errors.",
    ),
  ],
  summary: [
    "Hardware is physical; software is instructions and data.",
    "The operating system manages hardware and provides services to applications.",
    "Source code is human-readable text; Python uses an interpreter to execute it.",
    "print() displays values, and comments with # explain code without running it.",
    "The write-run-read-fix loop is the fundamental programming habit.",
  ],
  cheatsheet: [
    { term: "print()", def: "Display a value in the terminal followed by a newline." },
    { term: "# comment", def: "Human-readable note ignored by Python." },
    { term: "Python file", def: "A text file ending in .py that contains Python code." },
    { term: "Terminal", def: "A text interface for running commands." },
    { term: "Interpreter", def: "A program that reads and executes source code." },
  ],
  glossary: [
    { term: "Hardware", def: "Physical computer components such as the CPU, RAM, and storage." },
    { term: "Software", def: "Programs and data that instruct hardware." },
    { term: "Operating system", def: "System software that manages hardware, files, and applications." },
    { term: "Source code", def: "Human-readable instructions written in a programming language." },
    { term: "Syntax", def: "The grammar rules of a programming language." },
  ],
  resources: [
    {
      title: "Python for Beginners",
      url: "https://www.python.org/about/gettingstarted/",
      note: "Read the installation and 'Hello World' sections. Stop before the advanced topics.",
    },
    {
      title: "Visual Studio Code — Getting Started",
      url: "https://code.visualstudio.com/docs/getstarted/getting-started",
      note: "Use this if you want a guided editor setup. The course also works with any text editor.",
    },
  ],
  optionalChallenge:
    "Print a five-line receipt for a fictional study snack using only print() and comments. Align the numbers using spaces.",
};
