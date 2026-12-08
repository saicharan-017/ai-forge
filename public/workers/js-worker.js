/* Isolated JavaScript runner. Runs learner code inside a dedicated worker. */
"use strict";

const MAX_OUTPUT = 12000;

function safeString(value) {
  if (typeof value === "string") return value;
  if (typeof value === "undefined") return "undefined";
  if (value instanceof Error) return value.message;
  try {
    return JSON.stringify(value, null, 0);
  } catch (error) {
    return String(value);
  }
}

function makeConsole(logs) {
  const push = (...args) => {
    if (logs.length < 500) logs.push(args.map(safeString).join(" "));
  };
  return {
    log: push,
    info: push,
    warn: push,
    error: (...args) => logs.push("[error] " + args.map(safeString).join(" ")),
    debug: push,
    table: push,
  };
}

function deepEqual(actual, expected) {
  if (Object.is(actual, expected)) return true;
  if (typeof actual !== typeof expected) return false;
  if (actual === null || expected === null) return false;
  if (typeof actual !== "object") return false;
  if (Array.isArray(actual) !== Array.isArray(expected)) return false;
  const aKeys = Object.keys(actual).sort();
  const bKeys = Object.keys(expected).sort();
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every((key, index) => key === bKeys[index] && deepEqual(actual[key], expected[key]));
}

function execute(code, inputText) {
  const logs = [];
  const queue = String(inputText || "").split(/\r?\n/);
  const input = () => (queue.length ? queue.shift() : "");
  const noop = () => undefined;
  const fakeConsole = makeConsole(logs);
  const runner = new Function(
    "console",
    "input",
    "prompt",
    "alert",
    "window",
    "document",
    '"use strict";\n' +
      code +
      "\n;return typeof solve === 'function' ? solve : null;",
  );
  let solve = null;
  let error = null;
  try {
    solve = runner(fakeConsole, input, () => "", noop, undefined, undefined);
  } catch (err) {
    error = err && err.stack ? String(err.stack) : String(err);
  }
  return { solve, stdout: logs.join("\n"), error };
}

self.onmessage = (event) => {
  const { code, tests, stdin } = event.data || {};
  const results = [];
  try {
    if (!Array.isArray(tests) || tests.length === 0) {
      const run = execute(code, stdin);
      results.push({
        id: "run",
        name: "Run",
        mode: "run",
        passed: !run.error,
        expected: "",
        actual: run.stdout.slice(0, MAX_OUTPUT),
        error: run.error,
      });
    } else {
      for (const test of tests) {
        const run = execute(code, test.stdin != null ? test.stdin : stdin);
        let passed = false;
        let actual = run.stdout;
        let error = run.error;
        if (!error && test.mode === "function") {
          if (typeof run.solve !== "function") {
            error = "Define a function named solve(...) so the tests can call it.";
          } else {
            try {
              const args = Array.isArray(test.args) ? test.args : [];
              const value = run.solve.apply(null, args);
              let parsedExpected;
              try {
                parsedExpected = JSON.parse(test.expected);
              } catch (parseError) {
                parsedExpected = test.expected;
              }
              actual = typeof value === "string" ? value : safeString(value);
              passed = deepEqual(value, parsedExpected);
            } catch (callError) {
              error = callError && callError.stack ? String(callError.stack) : String(callError);
            }
          }
        } else if (!error) {
          passed = run.stdout.trim() === String(test.expected || "").trim();
        }
        results.push({
          id: test.id,
          name: test.name,
          mode: test.mode,
          passed,
          expected: String(test.expected || ""),
          actual: String(actual || "").slice(0, MAX_OUTPUT),
          error,
        });
      }
    }
  } catch (fatal) {
    results.push({
      id: "fatal",
      name: "Runner error",
      mode: "run",
      passed: false,
      expected: "",
      actual: "",
      error: fatal && fatal.stack ? String(fatal.stack) : String(fatal),
    });
  }
  self.postMessage({ type: "result", results });
};
