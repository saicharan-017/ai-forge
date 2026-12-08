import type { Lesson } from "../../types";
import { exercise, fillq, functionTest, mcq, predictq, tf } from "../helpers";

export const day12: Lesson = {
  day: 12,
  week: 3,
  title: "Backend development and APIs",
  subtitle: "Design clear HTTP APIs, validate input, and handle errors before data reaches your product.",
  domains: ["backend"],
  minutes: 120,
  objectives: [
    "Explain how HTTP methods, paths, and status codes communicate intent between client and server.",
    "Design simple REST-style resource routes with predictable request and response behavior.",
    "Describe how FastAPI and Pydantic validate request data and produce clear error responses.",
    "Apply basic backend safety practices including CORS awareness and server-side secret handling.",
  ],
  prerequisites: [
    "Day 6: HTTP basics and how the web works",
    "Day 11: TypeScript types and data modeling mindset",
  ],
  why: "A frontend is only useful when it can reliably read and write data. Backend APIs define that contract. If routes, validation, and errors are unclear, every client becomes fragile. Learning to design small, predictable APIs now prepares you to connect real databases and authentication in the next lessons.",
  analogy:
    "An API is like the service counter at a clinic. The form you submit is the request, the counter staff checks that required fields are present, and the response tells you what happened. If the form is missing information, the staff should reject it clearly instead of guessing. Some rooms are public, but staff-only keys stay behind the counter, never on the public notice board.",
  simpler:
    "A backend API receives a request, checks whether it is valid, does the requested work, and sends back a response. Good APIs use clear URLs, correct status codes, and useful error messages.",
  telugu:
    "Backend API అంటే client పంపిన request ని తీసుకుని, దాన్ని సరైనదో కాదో తనిఖీ చేసి, తగిన response తిరిగి పంపే వ్యవస్థ. HTTP methods, status codes, మరియు REST route design వల్ల API ఎలా పనిచేస్తుందో స్పష్టంగా తెలుస్తుంది. Secrets ని server లో మాత్రమే ఉంచాలి, browser కి ఇవ్వకూడదు.",
  realProduct:
    "When a student submits a form in a learning app, the frontend sends an HTTP request to an API. The API validates the input, stores or reads data, and returns a status code. Clear API errors help the UI show useful feedback instead of a generic failure.",
  sections: [
    {
      id: "d12-s1",
      title: "HTTP requests, methods, and status codes",
      minutes: 25,
      blocks: [
        {
          type: "text",
          content:
            "An **API** (Application Programming Interface) is a defined way for one program to talk to another. A web API usually uses **HTTP**. The client sends a **request** with a method, path, headers, and sometimes a body. The server returns a **response** with a status code and usually data.\n\nThe **method** tells the server the intent. `GET` reads data. `POST` creates something new. `PUT` or `PATCH` updates existing data (with different conventions), and `DELETE` removes data. The **path** identifies the resource, such as `/students` or `/students/42`.\n\nA **status code** is a number that summarizes the result. Codes in the 200 range mean success. 400 means the client sent a bad request. 401 means not authenticated. 404 means not found. 500 means the server failed unexpectedly.",
        },
        {
          type: "diagram",
          id: "http-flow",
          caption: "A client sends an HTTP request to a server, which processes it and returns a response with a status code.",
        },
        {
          type: "table",
          headers: ["Method", "Typical use", "Example path", "Common success code"],
          rows: [
            ["GET", "Read a resource", "/students/42", "200 OK"],
            ["POST", "Create a resource", "/students", "201 Created"],
            ["PUT/PATCH", "Update a resource", "/students/42", "200 OK"],
            ["DELETE", "Remove a resource", "/students/42", "204 No Content"],
          ],
        },
        {
          type: "check",
          question: mcq(
            "d12-c1",
            "HTTP methods",
            "backend",
            "Which method is most appropriate for creating a new student record?",
            ["GET", "POST", "DELETE", "OPTIONS"],
            1,
            "POST is commonly used to create a new resource. GET is for reading, and DELETE is for removing.",
          ),
        },
      ],
    },
    {
      id: "d12-s2",
      title: "REST resource design",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "**REST** is a common style for designing web APIs around resources. A **resource** is a thing your API manages, such as a student, lesson, or submission. REST-style routes use nouns in paths and use HTTP methods to express the action.\n\nFor example, `/students` represents the collection of students. `/students/42` represents one student with id 42. You do not need verbs like `/createStudent` in the path when the HTTP method already communicates the action.\n\nGood API design is predictable. A client should be able to guess that `GET /students/42` reads a student and `DELETE /students/42` removes that student. Predictability reduces bugs and makes documentation easier to understand.",
        },
        {
          type: "compare",
          leftTitle: "Less clear routes",
          left: [
            "POST /createStudent",
            "GET /fetchStudentById?id=42",
            "POST /deleteStudent",
            "Different patterns for every endpoint",
          ],
          rightTitle: "REST-style routes",
          right: [
            "POST /students",
            "GET /students/42",
            "DELETE /students/42",
            "Consistent resource-based patterns",
          ],
        },
        {
          type: "callout",
          tone: "tip",
          title: "Design for the client",
          content:
            "An API is a product surface for developers. Clear names, stable shapes, and consistent status codes make frontend and automation work much easier.",
        },
        {
          type: "check",
          question: tf(
            "d12-c2",
            "REST design",
            "backend",
            "In a REST-style API, the path usually represents a resource and the HTTP method represents the action.",
            true,
            "REST commonly uses nouns for resources and HTTP methods like GET, POST, and DELETE to express intent.",
          ),
        },
      ],
    },
    {
      id: "d12-s3",
      title: "FastAPI routes, validation, and errors",
      minutes: 35,
      blocks: [
        {
          type: "text",
          content:
            "**FastAPI** is a Python web framework for building APIs. A **route** is a function connected to an HTTP method and path. When a matching request arrives, FastAPI calls that function.\n\n**Pydantic** is a data validation library used by FastAPI. You define a model that describes expected input fields and types. If a request body does not match, FastAPI returns a validation error response automatically. **Validation** means checking that incoming data has the required shape and acceptable values before your code uses it.\n\nError responses should be honest and specific. A missing field is a client error (usually 400 or 422 depending on framework behavior). A missing resource is 404. A server bug is 500. Do not return 200 with a hidden error message because that makes clients trust the wrong signal.",
        },
        {
          type: "code",
          language: "python",
          title: "A FastAPI route with Pydantic validation",
          code:
            "from fastapi import FastAPI\nfrom pydantic import BaseModel\n\napp = FastAPI()\n\nclass StudentCreate(BaseModel):\n    name: str\n    score: int\n\n@app.post(\"/students\", status_code=201)\ndef create_student(student: StudentCreate):\n    return {\"name\": student.name, \"score\": student.score, \"saved\": True}\n",
          explanation:
            "The StudentCreate model requires name as a string and score as an integer. FastAPI validates incoming JSON before calling create_student. If validation fails, the client receives an error response.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Validate at the boundary",
          content:
            "Treat all incoming data as untrusted, even if your own frontend sent it. A user can call your API directly with curl or another tool and send unexpected values.",
        },
        {
          type: "check",
          question: fillq(
            "d12-c3",
            "Validation",
            "backend",
            "Checking that incoming request data has the required fields and types is called _____.",
            ["validation", "Validation", "input validation"],
            "Validation is the process of checking input before using it.",
          ),
        },
      ],
    },
    {
      id: "d12-s4",
      title: "CORS and server-side secrets",
      minutes: 20,
      blocks: [
        {
          type: "text",
          content:
            "**CORS** stands for Cross-Origin Resource Sharing. An **origin** is a combination of scheme, domain, and port, such as `http://localhost:3000`. Browsers block some requests from one origin to another unless the server sends the right CORS headers. CORS is a browser safety rule, not a replacement for authentication.\n\nA **secret** is sensitive information such as an API key, database password, or JWT signing key. Secrets must stay on the server. If you put a secret in frontend code, every user can see it in the browser.\n\nUse environment variables on the server to store secrets. The server reads them at runtime and uses them to talk to databases or third-party services. The frontend should only receive the data it is allowed to see.",
        },
        {
          type: "code",
          language: "python",
          title: "Reading a secret on the server",
          code:
            "import os\n\napi_key = os.getenv(\"MODEL_API_KEY\")\nif not api_key:\n    raise RuntimeError(\"MODEL_API_KEY is missing\")\n\n# Use api_key in a server-side request. Never return it to the client.",
          explanation:
            "The secret is loaded from an environment variable. The server can fail fast when configuration is missing, and the key is never printed or sent to the browser.",
        },
        {
          type: "callout",
          tone: "warning",
          title: "Never expose private keys",
          content:
            "Do not place service role keys, database passwords, or paid model API keys in React components, Next.js client code, or public repositories. A leaked key can be abused and may create unexpected cost.",
        },
        {
          type: "check",
          question: mcq(
            "d12-c4",
            "Secrets and CORS",
            "backend",
            "Where should a private database password be used?",
            [
              "In browser JavaScript so the frontend can query directly",
              "In server-side code loaded from an environment variable",
              "Inside a public HTML file for easy access",
              "In the URL as a query parameter",
            ],
            1,
            "Private secrets belong on the server. The browser is public and cannot be trusted to keep secrets.",
          ),
        },
      ],
    },
  ],
  workedExamples: [
    {
      title: "Designing a small student API",
      language: "json",
      code:
        "{\n  \"routes\": [\n    { \"method\": \"GET\", \"path\": \"/students\", \"purpose\": \"List students\" },\n    { \"method\": \"POST\", \"path\": \"/students\", \"purpose\": \"Create a student\" },\n    { \"method\": \"GET\", \"path\": \"/students/42\", \"purpose\": \"Read one student\" }\n  ]\n}",
      output: "Three predictable resource routes",
      walkthrough: [
        "The resource is students, so the path uses the noun /students.",
        "The collection route uses /students and the single-item route uses /students/42.",
        "HTTP methods express the action instead of verbs in the URL.",
        "This pattern makes the API easier for frontend code to consume.",
      ],
    },
    {
      title: "A pure validation decision helper",
      language: "python",
      code:
        "def solve(method, path, body):\n    if method == \"GET\" and path == \"/health\":\n        return (200, \"ok\")\n    if method == \"POST\" and path == \"/students\":\n        name = body.get(\"name\")\n        if not isinstance(name, str) or not name.strip():\n            return (400, \"name is required\")\n        return (201, \"created\")\n    return (404, \"not found\")\n\nprint(solve(\"POST\", \"/students\", {\"name\": \"Asha\"}))\nprint(solve(\"POST\", \"/students\", {\"name\": \"\"}))",
      output: "(201, 'created')\n(400, 'name is required')",
      walkthrough: [
        "The function checks method and path first to decide the route.",
        "For the create route, it validates the required name field.",
        "Valid input returns 201, invalid input returns 400, and unknown routes return 404.",
        "This is pure logic, so it can be tested without running a web server.",
      ],
    },
  ],
  mistakes: [
    {
      mistake: "Returning status code 200 for validation errors.",
      why: "Clients may treat the request as successful and miss the failure, causing bad data or confusing UI behavior.",
      fix: "Use accurate error codes such as 400/422 for invalid input and 404 for missing resources.",
    },
    {
      mistake: "Putting secret API keys in frontend code.",
      why: "Anything shipped to the browser can be inspected by users, which exposes the secret.",
      fix: "Keep secrets in server-side environment variables and call third-party APIs from the backend.",
    },
    {
      mistake: "Designing routes with inconsistent verbs and patterns.",
      why: "Inconsistent APIs are harder to learn, document, and test, and they increase client bugs.",
      fix: "Use resource-based paths and let HTTP methods express the action.",
    },
  ],
  guidedPractice: {
    title: "Plan and test a tiny API contract",
    steps: [
      "Pick one resource, such as students or tasks.",
      "Write three routes for it: list, create, and get one by id.",
      "For each route, write the expected success status code.",
      "Write two example bad requests and decide the correct error status code.",
      "Implement a pure Python function that returns (status, message) for those cases.",
      "Test the function with valid input, missing input, and an unknown route.",
    ],
  },
  exercise: exercise({
    id: "d12-route-decision",
    kind: "code",
    title: "API route decision helper",
    language: "python",
    difficulty: 2,
    brief:
      "Write solve(method, path, body) that returns a two-item list [status_code, message] for a tiny student API. It should handle a health check, student creation with validation, and unknown routes.",
    requirements: [
      "Return [200, \"ok\"] for GET /health.",
      "For POST /students, return [201, \"created\"] when body has a non-empty string name.",
      "For POST /students with missing or blank name, return [400, \"name is required\"].",
      "Return [404, \"not found\"] for any other method/path combination.",
    ],
    starter:
      "def solve(method, path, body):\n    # Return a list: [status_code, message]\n    return [500, \"not implemented\"]\n",
    solution:
      "def solve(method, path, body):\n    if method == \"GET\" and path == \"/health\":\n        return [200, \"ok\"]\n    if method == \"POST\" and path == \"/students\":\n        name = body.get(\"name\") if isinstance(body, dict) else None\n        if not isinstance(name, str) or not name.strip():\n            return [400, \"name is required\"]\n        return [201, \"created\"]\n    return [404, \"not found\"]\n",
    tests: [
      functionTest("Health check", ["GET", "/health", {}], [200, "ok"]),
      functionTest("Create student", ["POST", "/students", { "name": "Asha" }], [201, "created"]),
      functionTest("Missing name", ["POST", "/students", { "name": "   " }], [400, "name is required"]),
      functionTest("Unknown route", ["GET", "/students", {}], [404, "not found"]),
    ],
    hints: [
      "Check the method and path before validating the body.",
      "Treat a blank string as invalid by using strip().",
      "Return the exact status codes and messages expected by the tests.",
    ],
    edgeCases: [
      "A name containing only spaces should be rejected.",
      "An unknown route should return 404 even if the body is valid.",
      "The function should not crash when body is missing a name field.",
    ],
  }),
  quiz: [
    mcq(
      "d12-q1",
      "HTTP methods",
      "backend",
      "Which status code most clearly means a new resource was created?",
      ["200", "201", "400", "404"],
      1,
      "201 Created is the standard success code used when a new resource has been created.",
    ),
    mcq(
      "d12-q2",
      "REST design",
      "backend",
      "Which route is the most REST-style for reading one student with id 42?",
      ["GET /getStudent/42", "POST /students/read", "GET /students/42", "GET /student?id=action"],
      2,
      "GET /students/42 uses a noun resource path and the GET method to express reading one student.",
    ),
    tf(
      "d12-q3",
      "Validation",
      "backend",
      "Client input should be validated on the server even if the frontend already validates it.",
      true,
      "Frontend checks can be bypassed. The server must validate untrusted input at the API boundary.",
    ),
    fillq(
      "d12-q4",
      "HTTP status codes",
      "backend",
      "A request for a resource that does not exist should usually return status code _____.",
      ["404"],
      "404 Not Found indicates the requested resource could not be found.",
    ),
    predictq(
      "d12-q5",
      "Route decisions",
      "backend",
      "What is the output?",
      "def solve(method, path, body):\n    if method == 'GET' and path == '/health':\n        return (200, 'ok')\n    return (404, 'not found')\n\nprint(solve('GET', '/health', {}))",
      "python",
      ["(200, 'ok')"],
      "The method and path match the health route, so the function returns the success tuple.",
    ),
    mcq(
      "d12-q6",
      "CORS",
      "backend",
      "What is CORS primarily concerned with?",
      [
        "Browser rules for cross-origin HTTP requests",
        "Compressing images on the server",
        "Encrypting database rows automatically",
        "Replacing authentication",
      ],
      0,
      "CORS controls how browsers allow web pages from one origin to call APIs on another origin.",
      2,
    ),
    tf(
      "d12-q7",
      "Secrets",
      "backend",
      "A private API key is safe inside a Next.js client component because the code is written in TypeScript.",
      false,
      "TypeScript compiles to JavaScript that runs in the browser. Client-side code is visible to users and cannot protect secrets.",
    ),
    mcq(
      "d12-q8",
      "FastAPI and Pydantic",
      "backend",
      "What is a key benefit of using a Pydantic model in FastAPI?",
      [
        "It automatically creates CSS styles",
        "It validates request data against an expected shape",
        "It removes the need for HTTP status codes",
        "It makes the API public without security",
      ],
      1,
      "Pydantic models define expected fields and types, allowing FastAPI to validate incoming request data.",
    ),
  ],
  summary: [
    "HTTP APIs use methods, paths, and status codes to communicate request intent and result.",
    "REST-style routes are predictable when paths represent resources and methods represent actions.",
    "Validation protects your backend by rejecting bad input before it reaches business logic.",
    "FastAPI and Pydantic make request contracts explicit and automate many validation errors.",
    "CORS is a browser rule, and private secrets must stay on the server in environment variables.",
  ],
  cheatsheet: [
    { term: "GET / POST", def: "Common HTTP methods for reading and creating resources." },
    { term: "Status code", def: "Numeric response summary such as 200, 201, 400, 404, or 500." },
    { term: "Resource", def: "A noun-based object exposed by an API, such as /students/42." },
    { term: "Validation", def: "Checking incoming data shape and values before processing it." },
    { term: "CORS", def: "Browser mechanism controlling cross-origin requests." },
    { term: "Environment variable", def: "Server-side configuration value, often used for secrets." },
  ],
  glossary: [
    { term: "API", def: "A defined interface that allows software systems to communicate." },
    { term: "Route", def: "A mapping from an HTTP method and path to handler code." },
    { term: "REST", def: "A resource-oriented style for designing web APIs." },
    { term: "Pydantic model", def: "A Python class that describes and validates data fields and types." },
    { term: "Origin", def: "The scheme, domain, and port that identify where a web page came from." },
    { term: "Secret", def: "Sensitive configuration such as an API key or password that must not be exposed publicly." },
  ],
  resources: [
    {
      title: "MDN - HTTP overview",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview",
      note: "Review request/response structure and status codes from the browser and server perspective.",
    },
    {
      title: "FastAPI Tutorial - First Steps",
      url: "https://fastapi.tiangolo.com/tutorial/first-steps/",
      note: "Read how routes are declared and how FastAPI returns responses for a path and method.",
    },
    {
      title: "FastAPI Tutorial - Request Body",
      url: "https://fastapi.tiangolo.com/tutorial/body/",
      note: "Focus on how Pydantic models validate incoming JSON and produce clear errors for invalid input.",
    },
  ],
  optionalChallenge:
    "Extend the route decision helper to support GET /students/1 by returning (200, \"student\") for that path and (404, \"not found\") for other ids.",
};


