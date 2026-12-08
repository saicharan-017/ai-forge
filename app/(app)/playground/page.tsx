"use client";

import {
  Check,
  Copy,
  Download,
  Eye,
  FileCode2,
  Info,
  Play,
  RotateCcw,
  Save,
  Square,
  Terminal,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, Callout, PageHeader, Segmented, cn } from "@/components/ui";
import { CodeEditor } from "@/components/editor/CodeEditor";
import { buildHtmlPreview, explainError, isRunnable, LANGUAGE_LABELS, startRun, type RunHandle, type RunResult } from "@/lib/runtime";
import type { RunLanguage } from "@/lib/types";
import { useForge } from "@/lib/store";

const PLAYGROUND_LANGUAGES: RunLanguage[] = ["python", "javascript", "typescript", "sql", "html", "css", "json"];

const TEMPLATES: Record<string, string> = {
  python: `# AI FORGE playground — Python
# The code runs in an isolated worker with a time limit.

def average(values):
    if not values:
        return 0
    return sum(values) / len(values)

marks = [72, 88, 65, 94]
print("Marks:", marks)
print("Average:", round(average(marks), 1))
print("Passed:", [mark for mark in marks if mark >= 70])
`,
  javascript: `// AI FORGE playground — JavaScript
const tasks = [
  { title: "Read HTML", done: true },
  { title: "Practice CSS", done: false },
  { title: "Build a card", done: false },
];

const summary = {
  total: tasks.length,
  done: tasks.filter((task) => task.done).length,
};

console.log("Summary:", summary);
console.log("Open tasks:", tasks.filter((task) => !task.done).map((task) => task.title));
`,
  typescript: `// AI FORGE playground — TypeScript
// TypeScript is transpiled in the browser, then run in the same isolated worker as JavaScript.

interface Task {
  title: string;
  done: boolean;
}

const tasks: Task[] = [
  { title: "Read HTML", done: true },
  { title: "Practice CSS", done: false },
];

const remaining = tasks.filter((task) => !task.done).map((task) => task.title);
console.log("Remaining:", remaining);
`,
  sql: `-- AI FORGE playground — SQLite
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT,
  score INTEGER
);

INSERT INTO students VALUES (1, 'Asha', 88);
INSERT INTO students VALUES (2, 'Ravi', 64);
INSERT INTO students VALUES (3, 'Mira', 91);

SELECT name, score
FROM students
WHERE score >= 70
ORDER BY score DESC;
`,
  html: `<!-- AI FORGE playground — HTML -->
<main class="card">
  <h1>Learning profile</h1>
  <p>AI Product Engineer in training.</p>
  <ul>
    <li>Week 1: Python</li>
    <li>Week 2: The web</li>
  </ul>
</main>

<style>
  body { font-family: system-ui, sans-serif; margin: 24px; color: #1e1b2e; background: #f6f4fb; }
  .card { max-width: 420px; padding: 22px; border-radius: 14px; background: #fff; box-shadow: 0 10px 30px rgba(30, 27, 46, 0.12); }
  h1 { font-size: 1.2rem; margin: 0 0 6px; }
  p { color: #5b5670; }
</style>
`,
  css: `/* AI FORGE playground — CSS
   The preview uses a fixed sample dashboard so you can style real structure. */

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f4f1fb;
  color: #241f38;
}

.dashboard {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  padding: 24px;
}

.card {
  padding: 18px;
  border-radius: 14px;
  border: 1px solid #ddd6f3;
  background: #ffffff;
  box-shadow: 0 8px 24px rgba(36, 31, 56, 0.08);
}

.card h2 { margin: 0 0 6px; font-size: 0.95rem; }
.card p { margin: 0; color: #6d6784; font-size: 0.84rem; }

@media (max-width: 640px) {
  .dashboard { grid-template-columns: 1fr; }
}
`,
  json: `{
  "product": "AI FORGE",
  "tagline": "Learn. Practice. Build. Become.",
  "weeks": 8,
  "days": 40,
  "hours": 80
}
`,
};

const SAMPLE_DASHBOARD = `<main class="dashboard">
  <section class="card"><h2>Focus</h2><p>Three lessons this week.</p></section>
  <section class="card"><h2>Streak</h2><p>Keep the weekday rhythm.</p></section>
  <section class="card"><h2>Next</h2><p>Build the practice project.</p></section>
</main>`;

const EXTENSIONS: Record<string, string> = {
  python: "py",
  javascript: "js",
  typescript: "ts",
  sql: "sql",
  html: "html",
  css: "css",
  json: "json",
};

export default function PlaygroundPage() {
  const editorFontSize = useForge((state) => state.settings.editorFontSize);
  const addToast = useForge((state) => state.addToast);
  const [language, setLanguage] = useState<RunLanguage>("python");
  const [code, setCode] = useState(TEMPLATES.python);
  const [stdin, setStdin] = useState("");
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("");
  const [preview, setPreview] = useState("");
  const [copied, setCopied] = useState(false);
  const runRef = useRef<RunHandle | null>(null);

  const storageKey = `forge-playground:${language}`;
  const isPreviewLanguage = language === "html" || language === "css";

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      setCode(saved ?? TEMPLATES[language]);
    } catch {
      setCode(TEMPLATES[language]);
    }
    setResult(null);
    setStatus("");
    setPreview("");
    // Load the draft for the selected language only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  useEffect(() => {
    return () => {
      runRef.current?.cancel();
    };
  }, []);

  const lineCount = useMemo(() => code.split("\n").length, [code]);

  const stop = () => {
    runRef.current?.cancel();
    runRef.current = null;
    setRunning(false);
    setStatus("Stopped by you.");
  };

  const run = () => {
    if (running) return;
    setResult(null);
    setStatus("Starting…");

    if (isPreviewLanguage) {
      setPreview(language === "css" ? buildHtmlPreview(SAMPLE_DASHBOARD, code) : buildHtmlPreview(code));
      setStatus("Preview updated. HTML and CSS render inside a sandboxed frame.");
      setResult({
        language,
        stdout: "",
        error: null,
        tests: [],
        passed: true,
        timedOut: false,
        cancelled: false,
        durationMs: 0,
      });
      return;
    }

    setRunning(true);
    const handle = startRun({ language, code, stdin }, (text) => setStatus(text));
    runRef.current = handle;
    void handle.result.then((runResult) => {
      runRef.current = null;
      setRunning(false);
      setResult(runResult);
      setStatus(runResult.cancelled ? "Stopped." : runResult.timedOut ? "Stopped at the time limit." : runResult.error ? "Finished with an error." : `Finished in ${(runResult.durationMs / 1000).toFixed(1)}s.`);
    });
  };

  const reset = () => {
    setCode(TEMPLATES[language]);
    setResult(null);
    setStatus("Template restored.");
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
      addToast({ tone: "info", title: "Code copied" });
    } catch {
      addToast({ tone: "error", title: "Clipboard unavailable", message: "Select the code and copy it manually." });
    }
  };

  const save = () => {
    try {
      window.localStorage.setItem(storageKey, code);
      addToast({ tone: "success", title: "Draft saved locally", message: `Your ${LANGUAGE_LABELS[language]} playground is saved in this browser.` });
    } catch {
      addToast({ tone: "error", title: "Could not save", message: "Browser storage is unavailable." });
    }
  };

  const download = () => {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `playground.${EXTENSIONS[language] ?? "txt"}`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Playground"
        title="A real, isolated code workspace"
        description="Write and run Python, JavaScript, TypeScript, SQL, HTML, CSS, and JSON. Learner code never runs in the main page: each run uses a dedicated worker or a sandboxed frame, with time and output limits."
        actions={
          <Badge tone="success"><Check size={11} /> {isRunnable(language) ? `${LANGUAGE_LABELS[language]} ready` : "Read-only"}</Badge>
        }
      />

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        <Segmented
          ariaLabel="Playground language"
          options={PLAYGROUND_LANGUAGES.map((item) => ({ value: item, label: LANGUAGE_LABELS[item] }))}
          value={language}
          onChange={setLanguage}
        />
        <span className="muted" style={{ fontSize: "0.7rem" }}>{lineCount} lines · saved only when you press Save</span>
      </div>

      <div className={isPreviewLanguage ? "editor-split" : undefined}>
        <div className="workspace">
          <div className="workspace-toolbar">
            <div className="workspace-file">
              <FileCode2 size={13} /> playground.{EXTENSIONS[language] ?? "txt"}
              <Badge tone="violet">{LANGUAGE_LABELS[language]}</Badge>
            </div>
            <div className="workspace-actions" style={{ marginLeft: "auto" }}>
              {running ? (
                <Button size="sm" variant="danger" icon={<Square size={12} />} onClick={stop}>Stop</Button>
              ) : (
                <Button size="sm" variant="primary" icon={isPreviewLanguage ? <Eye size={13} /> : <Play size={13} />} onClick={run}>
                  {isPreviewLanguage ? "Update preview" : "Run code"}
                </Button>
              )}
              <Button size="sm" variant="ghost" icon={copied ? <Check size={13} /> : <Copy size={13} />} onClick={() => void copy()}>{copied ? "Copied" : "Copy"}</Button>
              <Button size="sm" variant="ghost" icon={<Save size={13} />} onClick={save}>Save</Button>
              <Button size="sm" variant="ghost" icon={<Download size={13} />} onClick={download} aria-label="Download code" />
              <Button size="sm" variant="ghost" icon={<RotateCcw size={13} />} onClick={reset}>Reset</Button>
            </div>
          </div>

          <CodeEditor
            value={code}
            onChange={setCode}
            language={language}
            minHeight={360}
            maxHeight={560}
            fontSize={editorFontSize}
            ariaLabel={`${LANGUAGE_LABELS[language]} playground editor`}
          />

          {!isPreviewLanguage && (language === "python" || language === "javascript" || language === "typescript") ? (
            <div style={{ borderTop: "1px solid var(--border)", padding: "10px 12px" }}>
              <label className="field-label" htmlFor="playground-stdin">Program input (sent to input()/prompt, one line per read)</label>
              <textarea
                id="playground-stdin"
                className="answer-input"
                rows={2}
                value={stdin}
                onChange={(event) => setStdin(event.target.value)}
                placeholder="Optional stdin"
                spellCheck={false}
              />
            </div>
          ) : null}

          {!isPreviewLanguage ? (
            <div className="console-panel">
              <div className="console-head">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Terminal size={12} /> Console</span>
                <span>{status || "Run the code to see real output"}</span>
              </div>
              <pre className={cn("console-output", result?.error ? "error" : result?.passed ? "success" : "")} aria-live="polite">
                {running
                  ? "Running in an isolated worker…"
                  : result?.error
                    ? result.error
                    : result?.stdout
                      ? result.stdout
                      : result
                        ? "The program produced no output. Use print() or console.log()."
                        : <span className="console-empty">No output yet.</span>}
              </pre>
              {result?.error ? (
                <div style={{ padding: "0 13px 12px", fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: 1.55 }}>
                  <strong style={{ color: "var(--warning)", display: "block", marginBottom: 4 }}>How to read this error</strong>
                  <ul style={{ paddingLeft: 16, margin: 0 }}>
                    {explainError(result.error, language).map((tip) => <li key={tip} style={{ marginBottom: 3 }}>{tip}</li>)}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {isPreviewLanguage ? (
          <div className="editor-side">
            <div className="preview-wrap">
              <div className="preview-toolbar">
                <span className="dot" /><span className="dot" /><span className="dot" />
                <span className="url">preview://playground</span>
              </div>
              <iframe
                className="preview-frame"
                title="Sandboxed playground preview"
                sandbox="allow-scripts allow-forms"
                srcDoc={preview || (language === "css" ? buildHtmlPreview(SAMPLE_DASHBOARD, code) : buildHtmlPreview(code))}
                style={{ minHeight: 360 }}
              />
            </div>
            <Callout tone="tip" title="How the preview is isolated">
              HTML and CSS render inside a sandboxed iframe without access to this page, your saved progress, or your keys. Scripts can run, but they cannot reach the app.
            </Callout>
          </div>
        ) : null}
      </div>

      <section className="glass" style={{ padding: 18, marginTop: 16 }}>
        <div className="week-group-head">
          <Badge tone="violet"><Info size={11} /> Workspace facts</Badge>
          <h3>What this playground really does</h3>
        </div>
        <div className="grid-3" style={{ marginTop: 4 }}>
          <div>
            <strong style={{ fontSize: "0.8rem" }}>Isolation</strong>
            <p className="muted" style={{ fontSize: "0.74rem", lineHeight: 1.55, marginTop: 3 }}>
              Python uses Pyodide in a worker, JavaScript and TypeScript use a worker sandbox, SQL uses SQLite compiled to WebAssembly, and HTML/CSS use a sandboxed iframe.
            </p>
          </div>
          <div>
            <strong style={{ fontSize: "0.8rem" }}>Limits</strong>
            <p className="muted" style={{ fontSize: "0.74rem", lineHeight: 1.55, marginTop: 3 }}>
              Runs stop automatically after 8 seconds for JavaScript, 12 seconds for SQL, and 90 seconds for the first Python download plus execution. Output is capped at 12,000 characters.
            </p>
          </div>
          <div>
            <strong style={{ fontSize: "0.8rem" }}>Privacy</strong>
            <p className="muted" style={{ fontSize: "0.74rem", lineHeight: 1.55, marginTop: 3 }}>
              Drafts stay in this browser. Nothing you type is uploaded. The Python runtime is downloaded from a public CDN the first time you run Python.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
