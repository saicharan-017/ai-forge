import type { RunLanguage, TestCase } from "./types";

export interface RunTestResult {
  id: string;
  name: string;
  mode: string;
  passed: boolean;
  expected: string;
  actual: string;
  error?: string | null;
}

export interface RunResult {
  language: RunLanguage;
  stdout: string;
  error: string | null;
  tests: RunTestResult[];
  passed: boolean;
  timedOut: boolean;
  cancelled: boolean;
  durationMs: number;
  skipped?: boolean;
}

export interface RunOptions {
  language: RunLanguage;
  code: string;
  tests?: TestCase[];
  stdin?: string;
}

export interface RunHandle {
  result: Promise<RunResult>;
  cancel: () => void;
}

const MAX_STDOUT = 12000;
const MAX_ERROR = 4000;

export function clampText(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max)}\n… output truncated at ${max.toLocaleString()} characters.`;
}

export function explainError(message: string, _language: RunLanguage): string[] {
  const text = message.toLowerCase();
  const tips: string[] = [];
  const add = (tip: string) => {
    if (!tips.includes(tip)) tips.push(tip);
  };
  if (/syntaxerror|syntax error|unexpected token|invalid syntax/.test(text)) {
    add("Check the line named in the error first: a missing quote, bracket, colon, or comma is the usual cause.");
    add("In Python, a line that ends with a colon must be followed by an indented block.");
  }
  if (/indentationerror|unexpected indent|expected an indented block/.test(text)) {
    add("Python uses indentation to define blocks. Use four spaces consistently and do not mix tabs and spaces.");
  }
  if (/nameerror|is not defined|referenceerror|cannot find name/.test(text)) {
    add("A name is being used before it exists. Check spelling, capitalisation, and that you defined it earlier.");
  }
  if (/typeerror|unsupported operand|is not a function|of undefined|of null/.test(text)) {
    add("The value has a different type than the operation expects. Convert input text with int()/float() in Python, or Number() in JavaScript.");
  }
  if (/indexerror|out of range|index out of bounds/.test(text)) {
    add("An index points past the end of a list or string. Remember that the first item is index 0.");
  }
  if (/keyerror|no such column|unknown column/.test(text)) {
    add("A key or column name does not exist. Compare the spelling with the data definition.");
  }
  if (/zerodivisionerror|division by zero/.test(text)) {
    add("You divided by zero. Guard the calculation when a count or total can be zero.");
  }
  if (/modulenotfounderror|no module named|cannot find module/.test(text)) {
    add("That module is not available. In this browser runner, use the built-in language features or preloaded libraries only.");
  }
  if (/rangeerror|maximum call stack|recursion/.test(text)) {
    add("The recursion never reached a stopping condition, or an array size is invalid. Add or fix the base case.");
  }
  if (/no such table/.test(text)) {
    add("Create the table (CREATE TABLE) before querying it, and keep its name consistent.");
  }
  if (/sqlite|near .* syntax error/.test(text)) {
    add("SQL syntax is strict. Check commas, quotes, and the order of SELECT, FROM, WHERE, and ORDER BY.");
  }
  if (/fetch|network|failed to load|could not load/.test(text)) {
    add("A runtime file could not be downloaded. Check your internet connection and try again.");
  }
  if (tips.length === 0) {
    add("Read the last line of the error first. Then inspect the line numbers above it from the bottom up.");
    add("Print intermediate values to see where the real value differs from what you expected.");
  }
  return tips.slice(0, 3);
}

function emptyResult(language: RunLanguage, overrides: Partial<RunResult>): RunResult {
  return {
    language,
    stdout: "",
    error: null,
    tests: [],
    passed: false,
    timedOut: false,
    cancelled: false,
    durationMs: 0,
    ...overrides,
  };
}

function workerPath(language: RunLanguage): string | null {
  if (language === "python") return "/workers/python-worker.js";
  if (language === "javascript" || language === "typescript") return "/workers/js-worker.js";
  if (language === "sql") return "/workers/sql-worker.js";
  return null;
}

function timeoutFor(language: RunLanguage): number {
  if (language === "python") return 90_000;
  if (language === "sql") return 12_000;
  return 8_000;
}

export function startRun(options: RunOptions, onStatus?: (status: string) => void): RunHandle {
  const started = Date.now();
  let cancelled = false;
  let settle: (result: RunResult) => void = () => undefined;
  const result = new Promise<RunResult>((resolve) => {
    settle = resolve;
  });
  let worker: Worker | null = null;
  let timer: number | null = null;
  let finished = false;

  const finish = (runResult: RunResult, terminate = true) => {
    if (finished) return;
    finished = true;
    if (timer !== null) window.clearTimeout(timer);
    if (terminate && worker) {
      worker.terminate();
      worker = null;
    }
    settle(runResult);
  };

  const cancel = () => {
    cancelled = true;
    finish(emptyResult(options.language, { cancelled: true, skipped: false }), true);
  };

  const startWorker = (code: string) => {
    const path = workerPath(options.language);
    if (!path) {
      finish(
        emptyResult(options.language, {
          skipped: true,
          error: "This example is read-only. Open the Playground for runnable Python, JavaScript, TypeScript, SQL, HTML, and CSS.",
        }),
      );
      return;
    }
    try {
      worker = new Worker(path);
    } catch (error) {
      finish(emptyResult(options.language, { error: `The ${options.language} runner could not start: ${String(error)}` }));
      return;
    }

    timer = window.setTimeout(() => {
      finish(
        emptyResult(options.language, {
          timedOut: true,
          error: `Execution stopped after ${Math.round(timeoutFor(options.language) / 1000)} seconds. This usually means an infinite loop, a very slow operation, or a blocked request.`,
        }),
      );
    }, timeoutFor(options.language));

    worker.onmessage = (event: MessageEvent) => {
      const data = event.data as
        | { type: "status"; text: string }
        | { type: "ready" }
        | { type: "error"; error: string }
        | { type: "result"; results: RunTestResult[] };
      if (!data || typeof data !== "object") return;
      if (data.type === "status") {
        onStatus?.(data.text);
        return;
      }
      if (data.type === "error") {
        finish(emptyResult(options.language, { error: data.error, durationMs: Date.now() - started }));
        return;
      }
      if (data.type !== "result") return;
      const tests = data.results.map((test) => ({
        ...test,
        expected: clampText(String(test.expected ?? ""), MAX_ERROR),
        actual: clampText(String(test.actual ?? ""), MAX_STDOUT),
        error: test.error ? clampText(String(test.error), MAX_ERROR) : null,
      }));
      const runTest = tests.find((test) => test.mode === "run");
      const firstError = tests.find((test) => test.error)?.error ?? null;
      const stdout = clampText(runTest ? runTest.actual : tests.map((test) => test.actual).filter(Boolean).join("\n"), MAX_STDOUT);
      const passed = tests.length > 0 ? tests.every((test) => test.passed) : !firstError;
      finish(
        emptyResult(options.language, {
          stdout,
          error: firstError,
          tests,
          passed,
          durationMs: Date.now() - started,
        }),
      );
    };

    worker.onerror = (event: ErrorEvent) => {
      finish(
        emptyResult(options.language, {
          error: clampText(event.message || "The code runner crashed.", MAX_ERROR),
          durationMs: Date.now() - started,
        }),
      );
    };

    onStatus?.("Starting the isolated runner…");
    worker.postMessage({
      code,
      tests: options.tests ?? [],
      stdin: options.stdin ?? "",
    });
  };

  (async () => {
    let code = options.code;
    if (options.language === "typescript") {
      try {
        onStatus?.("Compiling TypeScript…");
        const { transform } = await import("sucrase");
        code = transform(code, { transforms: ["typescript"] }).code;
      } catch (error) {
        finish(
          emptyResult(options.language, {
            error: `TypeScript could not compile: ${String(error instanceof Error ? error.message : error)}`,
            durationMs: Date.now() - started,
          }),
        );
        return;
      }
    }
    if (cancelled) return;
    if (options.language === "json") {
      try {
        const formatted = JSON.stringify(JSON.parse(code), null, 2);
        finish(emptyResult(options.language, { stdout: formatted, passed: true, durationMs: Date.now() - started }));
      } catch (error) {
        finish(
          emptyResult(options.language, {
            error: `Invalid JSON: ${String(error instanceof Error ? error.message : error)}`,
            durationMs: Date.now() - started,
          }),
        );
      }
      return;
    }
    startWorker(code);
  })();

  return { result, cancel };
}

export function buildHtmlPreview(html: string, css?: string, js?: string): string {
  const style = css ? `<style>${css}</style>` : "";
  const script = js ? `<script>${js}<\/script>` : "";
  if (/<html[\s>]/i.test(html)) {
    if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, `${style}</head>`).replace(/<\/body>/i, `${script}</body>`);
    return `${html}${style}${script}`;
  }
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />${style}</head><body>${html}${script}</body></html>`;
}

export const LANGUAGE_LABELS: Record<RunLanguage, string> = {
  python: "Python",
  javascript: "JavaScript",
  typescript: "TypeScript",
  html: "HTML",
  css: "CSS",
  sql: "SQLite",
  bash: "Terminal",
  json: "JSON",
  text: "Text",
};

export function isRunnable(language: RunLanguage): boolean {
  return ["python", "javascript", "typescript", "sql", "html", "css", "json"].includes(language);
}
