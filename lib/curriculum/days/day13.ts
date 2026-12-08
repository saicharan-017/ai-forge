import type { Lesson } from "../../types";
import { exercise, fillq, mcq, predictq, stdoutTest, tf } from "../helpers";

export const day13: Lesson = {
  day: 13,
  week: 3,
  title: "Databases and SQL",
  subtitle: "Store product data in tables and query it safely with SQL.",
  domains: ["backend"],
  minutes: 120,
  objectives: [
    "Explain what relational databases, tables, rows, columns, primary keys, and foreign keys are.",
    "Write basic SQL queries to select, insert, update, and delete data.",
    "Use WHERE, ORDER BY, LIMIT, and JOIN to answer practical data questions.",
    "Describe why indexes help performance and why parameterized queries prevent SQL injection.",
  ],
  prerequisites: [
    "Day 12: API routes and request validation",
    "Basic comfort reading structured data",
  ],
  why: "Most products need durable data: users, tasks, orders, messages, and progress. APIs are the front door, but databases are where the records live. Knowing SQL helps you inspect data, debug backend issues, and design features that do not lose or expose information.",
  analogy:
    "A relational database is like a set of well-organized spreadsheets that can reference each other. Each table has columns that define what information is stored, and each row is one record. A primary key is like a roll number that uniquely identifies a student, while a foreign key is a note that points to a roll number in another table.",
  simpler:
    "A database stores information in tables. SQL is the language you use to ask the database to read or change that information. You can filter rows, sort them, connect related tables, and update records by condition.",
  telugu:
    "Database లో data ని tables రూపంలో నిల్వ చేస్తాం. ప్రతి row ఒక record, ప్రతి column ఒక field. SQL ఉపయోగించి data ని SELECT, INSERT, UPDATE, DELETE చేయవచ్చు. Primary key ఒక record ని ప్రత్యేకంగా గుర్తిస్తుంది, foreign key రెండు tables ని కలుపుతుంది.",
  realProduct:
    "A student dashboard stores users, courses, and task completion records in a database. When the frontend asks for incomplete tasks, the backend runs a SQL query with filters and ordering, then returns the result as API data.",
  sections: [
    {
      id: "d13-s1",
      title: "Tables, rows, and keys",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "A **relational database** stores data in **tables**. A table is a collection of rows with the same columns. A **row** is one record, such as one student. A **column** is one field in that record, such as name or email.\n\nA **primary key** is a column (or set of columns) that uniquely identifies each row. Common examples are `id` values. A primary key should not be reused for a different record.\n\nA **foreign key** is a column that refers to a primary key in another table. This creates a relationship. For example, a `tasks` table can have a `student_id` column that points to `students.id`. Relationships let you avoid duplicating the same student information in every task row.",
        },
        {
          type: "diagram",
          id: "database",
          caption: "Tables store records. A foreign key connects a row in one table to a primary key in another table.",
        },
        {
          type: "table",
          headers: ["Term", "Meaning", "Example"],
          rows: [
            ["Table", "A collection of related records", "students"],
            ["Row", "One record in a table", "Asha, asha@example.com"],
            ["Column", "One field in every row", "email"],
            ["Primary key", "Unique row identifier", "students.id = 1"],
            ["Foreign key", "Reference to another table's key", "tasks.student_id = 1"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d13-c1",
            "Database keys",
            "backend",
            "What is the purpose of a primary key?",
            [
              "To store large images",
              "To uniquely identify each row",
              "To sort rows alphabetically by default",
              "To hide a table from users",
            ],
            1,
            "A primary key uniquely identifies a row so it can be referenced and updated reliably.",
          ),
        },
      ],
    },
    {
      id: "d13-s2",
      title: "Reading data with SELECT",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "**SQL** (Structured Query Language) is the language used to work with relational databases. The `SELECT` statement reads data. You can choose columns, filter rows with `WHERE`, sort with `ORDER BY`, and limit the number of rows with `LIMIT`.\n\nThe basic order is: `SELECT` columns, `FROM` a table, optionally `WHERE` a condition, optionally `ORDER BY` a column, optionally `LIMIT` a count. SQL keywords are often written in uppercase for readability, but the meaning is the same in lowercase.\n\nFiltering and sorting are common in product features. A dashboard might request incomplete tasks, ordered by the most time-consuming task first.",
        },
        {
          type: "code",
          language: "sql",
          title: "Select incomplete tasks",
          code:
            "CREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  title TEXT,\n  minutes INTEGER,\n  completed INTEGER\n);\nINSERT INTO tasks VALUES (1, 'Read notes', 20, 0);\nINSERT INTO tasks VALUES (2, 'Build API', 45, 0);\nINSERT INTO tasks VALUES (3, 'Quiz', 15, 1);\nSELECT title, minutes FROM tasks WHERE completed = 0 ORDER BY minutes DESC;",
          output: "Build API|45\nRead notes|20",
          explanation:
            "The query returns only incomplete tasks (completed = 0), showing title and minutes, sorted by minutes from highest to lowest. In this course's SQL practice format, each row is printed on its own line and columns are separated by |.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Output format in this course",
          content:
            "When you run SQL exercises here, query results are shown as plain text: one row per line, columns separated by `|`. For example: `Build API|45`.",
        },
        {
          type: "check",
          question: predictq(
            "d13-c2",
            "SELECT and WHERE",
            "backend",
            "What does this query return?",
            "CREATE TABLE tasks(id INTEGER, title TEXT, completed INTEGER);\nINSERT INTO tasks VALUES (1, 'Read', 1);\nINSERT INTO tasks VALUES (2, 'Code', 0);\nSELECT title FROM tasks WHERE completed = 0;",
            "sql",
            ["Code"],
            "Only the row with completed = 0 matches the WHERE condition, so the result is the title Code.",
          ),
        },
      ],
    },
    {
      id: "d13-s3",
      title: "Changing data and joining tables",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "SQL can also change data. `INSERT` adds rows. `UPDATE` changes existing rows. `DELETE` removes rows. When using `UPDATE` or `DELETE`, a `WHERE` clause is critical. Without it, you may update or delete every row in the table.\n\nA **JOIN** combines rows from related tables. An `INNER JOIN` returns rows where the join condition matches in both tables. For example, you can join tasks to students using `tasks.student_id = students.id` to show each task with the student name.\n\nJoins are normal in real products because data is split into related tables. Users, projects, and events are usually stored separately and connected by keys.",
        },
        {
          type: "code",
          language: "sql",
          title: "Join tasks with students",
          code:
            "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE tasks (id INTEGER PRIMARY KEY, student_id INTEGER, title TEXT);\nINSERT INTO students VALUES (1, 'Asha');\nINSERT INTO students VALUES (2, 'Ravi');\nINSERT INTO tasks VALUES (1, 1, 'Read notes');\nINSERT INTO tasks VALUES (2, 1, 'Build API');\nINSERT INTO tasks VALUES (3, 2, 'Write tests');\nSELECT students.name, tasks.title\nFROM tasks\nINNER JOIN students ON tasks.student_id = students.id\nORDER BY students.name, tasks.title;",
          output: "Asha|Build API\nAsha|Read notes\nRavi|Write tests",
          explanation:
            "The JOIN matches each task to its student by id. The result combines columns from both tables.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Be careful with UPDATE and DELETE",
          content:
            "Always think about the WHERE clause before running UPDATE or DELETE. A missing WHERE can affect every row. In production systems, teams also use backups and transactions for safety.",
        },
        {
          type: "check",
          question: fillq(
            "d13-c3",
            "SQL joins",
            "backend",
            "The SQL keyword used to combine rows from related tables is _____.",
            ["JOIN", "join", "INNER JOIN", "inner join"],
            "JOIN combines rows from tables based on a related condition, such as matching ids.",
          ),
        },
      ],
    },
    {
      id: "d13-s4",
      title: "Indexes and SQL injection safety",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **index** is a data structure that helps the database find rows faster for certain lookups. It is similar to a book index: instead of scanning every page, the database can jump to likely locations. Indexes improve read performance but take extra storage and can make writes slightly slower because the index must also be updated.\n\n**SQL injection** is a security bug where untrusted input is inserted into a SQL query string in a way that changes the query's meaning. This can expose or damage data.\n\nA **parameterized query** keeps SQL structure separate from user values. Instead of building SQL by string concatenation, you pass placeholders and values. The database treats the values as data, not executable SQL.",
        },
        {
          type: "code",
          language: "python",
          title: "Parameterized query (safe pattern)",
          code:
            "student_id = 42\nquery = \"SELECT title FROM tasks WHERE student_id = ?\"\nparams = (student_id,)\n# cursor.execute(query, params)\nprint(query)\nprint(params)",
          output: "SELECT title FROM tasks WHERE student_id = ?\n(42,)",
          explanation:
            "The SQL uses a placeholder. The value is passed separately. This prevents user input from being treated as SQL code.",
        },
        {
          type: "compare",
          leftTitle: "Unsafe",
          left: [
            "Build SQL by concatenating user input",
            "Input can change query meaning",
            "Risk of data leak or damage",
            "Hard to reason about security",
          ],
          rightTitle: "Parameterized",
          right: [
            "Use placeholders and pass values separately",
            "Database treats input as data",
            "Reduces SQL injection risk",
            "Clearer and safer query pattern",
          ],
        },
        {
          type: "check",
          question: tf(
            "d13-c4",
            "SQL injection",
            "backend",
            "Parameterized queries help prevent SQL injection by separating SQL code from user-provided values.",
            true,
            "Parameterized queries send the query structure and values separately, so user input is not executed as SQL.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Find the next tasks to do",
      language: "sql",
      code:
        "CREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  title TEXT,\n  minutes INTEGER,\n  completed INTEGER\n);\nINSERT INTO tasks VALUES (1, 'Read notes', 20, 0);\nINSERT INTO tasks VALUES (2, 'Build API', 45, 0);\nINSERT INTO tasks VALUES (3, 'Quiz', 15, 1);\nINSERT INTO tasks VALUES (4, 'Write tests', 30, 0);\nSELECT title, minutes\nFROM tasks\nWHERE completed = 0\nORDER BY minutes DESC\nLIMIT 2;",
      output: "Build API|45\nWrite tests|30",
      walkthrough: [
        "The table is created and seeded so the query can run on its own.",
        "WHERE completed = 0 keeps only incomplete tasks.",
        "ORDER BY minutes DESC puts the biggest task first.",
        "LIMIT 2 returns only the top two rows.",
      ],
    },
    {
      title: "Update one record safely",
      language: "sql",
      code:
        "CREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  title TEXT,\n  completed INTEGER\n);\nINSERT INTO tasks VALUES (1, 'Read notes', 0);\nINSERT INTO tasks VALUES (2, 'Build API', 0);\nUPDATE tasks SET completed = 1 WHERE id = 2;\nSELECT id, title, completed FROM tasks ORDER BY id;",
      output: "1|Read notes|0\n2|Build API|1",
      walkthrough: [
        "Two rows are inserted.",
        "The UPDATE uses WHERE id = 2, so only one row changes.",
        "The final SELECT confirms that task 2 is completed and task 1 is unchanged.",
        "Without WHERE, both rows would have been marked completed.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Running UPDATE or DELETE without a WHERE clause.",
      why: "The command applies to every row in the table, which can destroy or corrupt data.",
      fix: "Write the WHERE clause first and, when possible, run a SELECT with the same condition to confirm the target rows.",
    },
    {
      mistake: "Building SQL by concatenating user input into a string.",
      why: "Malicious or unexpected input can change the query structure and cause SQL injection.",
      fix: "Use parameterized queries so values are passed separately from the SQL statement.",
    },
    {
      mistake: "Assuming a table has an implicit order.",
      why: "Without ORDER BY, the database is not required to return rows in the order you expect.",
      fix: "Add ORDER BY when the result order matters to the feature or test.",
    },
  ],
  guidedPractice: {
    title: "Query a small study tracker",
    steps: [
      "Create a tasks table with id, title, minutes, and completed columns.",
      "Insert four tasks, with at least one completed and one incomplete.",
      "Select only the title and minutes of incomplete tasks.",
      "Sort the result by minutes descending.",
      "Write an UPDATE statement that marks one task complete using its id.",
      "Run a final SELECT to confirm the change.",
    ],
  },
  exercise: exercise({
    id: "d13-incomplete-tasks",
    kind: "code",
    title: "Query incomplete study tasks",
    language: "sql",
    difficulty: 2,
    brief:
      "Complete the final SELECT query to return the title and minutes of incomplete tasks, ordered by minutes from highest to lowest. The SQL runner prints one row per line with columns separated by |.",
    requirements: [
      "Keep the CREATE TABLE and INSERT statements in the script.",
      "Return only tasks where completed is 0.",
      "Return columns in this order: title, minutes.",
      "Sort rows by minutes in descending order.",
    ],
    starter:
      "CREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  title TEXT,\n  minutes INTEGER,\n  completed INTEGER\n);\nINSERT INTO tasks VALUES (1, 'Read notes', 20, 0);\nINSERT INTO tasks VALUES (2, 'Build API', 45, 0);\nINSERT INTO tasks VALUES (3, 'Quiz', 15, 1);\nINSERT INTO tasks VALUES (4, 'Write tests', 30, 0);\n-- Write the final SELECT query below\nSELECT title, minutes FROM tasks;",
    solution:
      "CREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  title TEXT,\n  minutes INTEGER,\n  completed INTEGER\n);\nINSERT INTO tasks VALUES (1, 'Read notes', 20, 0);\nINSERT INTO tasks VALUES (2, 'Build API', 45, 0);\nINSERT INTO tasks VALUES (3, 'Quiz', 15, 1);\nINSERT INTO tasks VALUES (4, 'Write tests', 30, 0);\nSELECT title, minutes\nFROM tasks\nWHERE completed = 0\nORDER BY minutes DESC;",
    tests: [
      stdoutTest("Incomplete tasks by minutes", "Build API|45\nWrite tests|30\nRead notes|20"),
    ],
    hints: [
      "Use WHERE completed = 0 to exclude finished tasks.",
      "Select only the two columns requested, in the same order.",
      "Use ORDER BY minutes DESC so the largest task appears first.",
    ],
    edgeCases: [
      "Completed tasks must not appear in the result.",
      "Column order matters because the output is compared as text.",
      "Without ORDER BY, the rows may appear in the wrong order.",
    ],
  }),
  quiz: [
    mcq(
      "d13-q1",
      "Database basics",
      "backend",
      "Which SQL statement reads data from a table?",
      ["SELECT", "INSERT", "DELETE", "UPDATE"],
      0,
      "SELECT is used to query and return data. INSERT, UPDATE, and DELETE modify data.",
    ),
    mcq(
      "d13-q2",
      "Keys",
      "backend",
      "A foreign key is used to:",
      [
        "Uniquely identify a row in the same table only",
        "Reference a primary key in another table",
        "Encrypt a database password",
        "Automatically sort query results",
      ],
      1,
      "A foreign key stores a reference to a related row, usually the primary key in another table.",
    ),
    tf(
      "d13-q3",
      "SQL updates",
      "backend",
      "An UPDATE statement without a WHERE clause can change every row in the table.",
      true,
      "Without a WHERE condition, the update applies to all rows that the statement can see.",
    ),
    predictq(
      "d13-q4",
      "SQL output",
      "backend",
      "What is the output?",
      "CREATE TABLE students(id INTEGER, name TEXT);\nINSERT INTO students VALUES (1, 'Asha');\nINSERT INTO students VALUES (2, 'Ravi');\nSELECT name FROM students ORDER BY id DESC LIMIT 1;",
      "sql",
      ["Ravi"],
      "ORDER BY id DESC puts Ravi (id 2) first, and LIMIT 1 returns only that row.",
    ),
    fillq(
      "d13-q5",
      "SQL filtering",
      "backend",
      "The SQL clause used to filter rows is _____.",
      ["WHERE", "where"],
      "WHERE limits the rows that match a condition.",
    ),
    mcq(
      "d13-q6",
      "Joins",
      "backend",
      "When do you need a JOIN?",
      [
        "When you want to combine related rows from two tables",
        "When you want to delete a database file",
        "When you want to style a web page",
        "When you want to create a Python function",
      ],
      0,
      "A JOIN combines rows from related tables based on a matching condition such as shared ids.",
    ),
    tf(
      "d13-q7",
      "Indexes",
      "backend",
      "Indexes can speed up some reads but may add overhead to writes.",
      true,
      "Indexes help lookups, but the database must maintain them when rows are inserted, updated, or deleted.",
    ),
    mcq(
      "d13-q8",
      "SQL injection",
      "backend",
      "Which approach best reduces SQL injection risk?",
      [
        "Concatenate user input directly into SQL strings",
        "Use parameterized queries with placeholders",
        "Disable all database errors",
        "Store passwords in plain text",
      ],
      1,
      "Parameterized queries separate SQL structure from values, so user input is treated as data rather than executable SQL.",
      2,
    ),
  ],
  summary: [
    "Relational databases store data in tables made of rows and columns.",
    "Primary keys uniquely identify rows, and foreign keys connect related tables.",
    "SELECT with WHERE, ORDER BY, and LIMIT answers common product data questions.",
    "INSERT, UPDATE, and DELETE change data, so WHERE conditions must be used carefully.",
    "Indexes improve some lookups, and parameterized queries protect against SQL injection.",
  ],
  cheatsheet: [
    { term: "SELECT", def: "Read columns and rows from a table." },
    { term: "WHERE", def: "Filter rows by a condition." },
    { term: "ORDER BY", def: "Sort query results." },
    { term: "INNER JOIN", def: "Combine matching rows from related tables." },
    { term: "Primary key", def: "Unique identifier for a row." },
    { term: "Parameterized query", def: "SQL with placeholders where values are passed separately." },
  ],
  glossary: [
    { term: "Relational database", def: "A database that organizes data into related tables." },
    { term: "Row", def: "A single record in a table." },
    { term: "Column", def: "A named field stored for every row in a table." },
    { term: "Primary key", def: "A value that uniquely identifies a row." },
    { term: "Foreign key", def: "A column that references a key in another table." },
    { term: "SQL injection", def: "A security vulnerability where input alters the structure of a SQL query." },
  ],
  resources: [
    {
      title: "SQLite Tutorial - SELECT",
      url: "https://www.sqlitetutorial.net/sqlite-select/",
      note: "Use this to practice SELECT, WHERE, ORDER BY, and LIMIT with simple examples.",
    },
    {
      title: "PostgreSQL Tutorial - Joins",
      url: "https://www.postgresqltutorial.com/postgresql-tutorial/postgresql-joins/",
      note: "Read the introduction and inner join examples to understand how related tables connect.",
    },
    {
      title: "OWASP - SQL Injection Prevention Cheat Sheet",
      url: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html",
      note: "Focus on the parameterized query section to learn the safe pattern for handling user input.",
    },
  ],
  optionalChallenge:
    "Add a students table and a tasks.student_id foreign key, then write a JOIN query that shows each student name with only their incomplete tasks.",
};
