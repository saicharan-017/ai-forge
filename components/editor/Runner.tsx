"use client";

import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  Eye,
  FileCode2,
  Lightbulb,
  Play,
  RotateCcw,
  Save,
  Send,
  Square,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Badge, Button, cn } from "@/components/ui";
import { CodeEditor } from "@/components/editor/CodeEditor";
import { buildHtmlPreview, explainError, LANGUAGE_LABELS, startRun, type RunHandle, type RunResult } from "@/lib/runtime";
import type { RunLanguage, TestCase } from "@/lib/types";
import { useForge } from "@/lib/store";

const SAMPLES: Record<string, string> = {
  css: `<main class="dashboard">
  <section class="card"><h2>Focus</h2><p>Three lessons this week.</p></section>
  <section class="card"><h2>Streak</h2><p>Keep the weekday rhythm.</p></section>
  <section class="card"><h2>Next</h2><p>Build the practice project.</p></section>
</main>
<style>
  /* The learner styles the elements above using their CSS. */
  .dashboard { padding: 20px; display: flex; gap: 12px; flex-wrap: wrap; }
  .card { border: 1px dashed #94a3b8; padding: 12px; border-radius: 8px; }
</style>`,
};

const EXTENSIONS: Record<RunLanguage, string> = {
  python: "py",
  javascript: "js",
  typescript: "ts",
  html: "html",
  css: "css",
  sql: "sql",
  bash: "sh",
  json: "json",
  text: "txt",
};

export function Runner({
  language,
  starter,
  exerciseId,
  title,
  tests = [],
  hints = [],
  checklist,
  isWorksheet = false,
  onPassed,
  onWorksheetComplete,
  completed = false,
}: {
  language: RunLanguage;
  starter: string;
  exerciseId: string;
  title?: string;
  tests?: TestCase[];
  hints?: string[];
  checklist?: string[];
  isWorksheet?: boolean;
  onPassed?: (result: RunResult, code: string) => void;
  onWorksheetComplete?: (checked: string[]) => void;
  completed?: boolean;
}) {
  const editorFontSize = useForge((state) => state.settings.editorFontSize);
  const storageKey = `forge-workspace:${exerciseId}`;
  const checklistKey = `forge-checklist:${exerciseId}`;
  const [code, setCode] = useState(starter);
  const [status, setStatus] = useState("idle");
  const [statusText, setStatusText] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [worksheetDone, setWorksheetDone] = useState(completed);
  const [preview, setPreview] = useState("");
  const [attempted, setAttempted] = useState(false);
  const runRef = useRef<RunHandle | null>(null);

  useEffect(() => {
    try {
      const draft = window.localStorage.getItem(storageKey);
      if (draft) setCode(draft);
      const savedChecks = window.localStorage.getItem(checklistKey);
      if (savedChecks) setChecked(JSON.parse(savedChecks) as string[]);
    } catch {
      // A restricted browser may block localStorage; the workspace still works in memory.
    }
    if (isWorksheet && (language === "html" || language === "css")) {
      setPreview(language === "css" ? buildHtmlPreview(SAMPLES.css, starter) : buildHtmlPreview(starter));
    }
    return () => {
      runRef.current?.cancel();
    };
    // Drafts are loaded once per exercise.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseId]);

  useEffect(() => setWorksheetDone(completed), [completed]);

  const passCount = result?.tests.filter((test) => test.passed).length ?? 0;

  const setRuntime = (next: string, text = "") => {
    setStatus(next);
    setStatusText(text);
  };

  const execute = (withTests: boolean) => {
    if (running) return;
    setRunning(true);
    setAttempted(true);
    setResult(null);
    setRuntime("loading", withTests ? "Preparing tests…" : "Starting…");
    const handle = startRun(
      { language, code, tests: withTests ? tests : [] },
      (text) => setRuntime("loading", text),
    );
    runRef.current = handle;
    handle.result.then((run) => {
      runRef.current = null;
      setRunning(false);
      setResult(run);
      if (run.cancelled) {
        setRuntime("idle", "Stopped by you");
        return;
      }
      if (run.timedOut) {
        setRuntime("error", "Stopped after the time limit");
        return;
      }
      if (withTests) {
        setRuntime(run.passed ? "ready" : "error", run.passed ? "All checks passed" : "Some checks need attention");
        if (run.passed && tests.length > 0) {
          try {
            window.localStorage.setItem(storageKey, code);
          } catch {
            // ignore
          }
          onPassed?.(run, code);
        }
      } else {
        setRuntime(run.error ? "error" : "ready", run.error ? "Error" : `Finished in ${(run.durationMs / 1000).toFixed(1)}s`);
      }
      if (isWorksheet && (language === "html" || language === "css")) {
        setPreview(language === "css" ? buildHtmlPreview(SAMPLES.css, code) : buildHtmlPreview(code));
      }
    });
  };

  const stop = () => {
    runRef.current?.cancel();
    runRef.current = null;
    setRunning(false);
    setRuntime("idle", "Stopped by you");
  };

  const reset = () => {
    setCode(starter);
    setResult(null);
    setStatus("idle");
    setStatusText("");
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
    } catch {
      // ignore
    }
  };

  const save = () => {
    try {
      window.localStorage.setItem(storageKey, code);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1600);
    } catch {
      // ignore
    }
  };

  const download = () => {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${exerciseId || "exercise"}.${EXTENSIONS[language]}`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const toggleCheck = (item: string) => {
    const next = checked.includes(item) ? checked.filter((entry) => entry !== item) : [...checked, item];
    setChecked(next);
    try {
      window.localStorage.setItem(checklistKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const checklistComplete = !checklist?.length || checklist.every((item) => checked.includes(item));
  const showPreview = isWorksheet && (language === "html" || language === "css");

  if (showPreview) {
    return (
      <div className="workspace">
        <div className="workspace-toolbar">
          <div className="workspace-file">
            <FileCode2 size={13} />
            {exerciseId}.{EXTENSIONS[language]}
            <Badge tone="violet">{LANGUAGE_LABELS[language]}</Badge>
          </div>
          <div className="workspace-actions" style={{ marginLeft: "auto" }}>
            <Button
              size="sm"
              variant="primary"
              icon={<Eye size={13} />}
              onClick={() => setPreview(language === "css" ? buildHtmlPreview(SAMPLES.css, code) : buildHtmlPreview(code))}
            >
              Update preview
            </Button>
            <Button size="sm" variant="ghost" icon={copied ? <Check size={13} /> : <Copy size={13} />} onClick={copy} aria-label="Copy code">
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button size="sm" variant="ghost" icon={<Save size={13} />} onClick={save}>
              {saved ? "Saved" : "Save"}
            </Button>
            <Button size="sm" variant="ghost" icon={<RotateCcw size={13} />} onClick={reset}>
              Reset
            </Button>
          </div>
        </div>
        <div className="editor-split">
          <div>
            <CodeEditor value={code} onChange={setCode} language={language} minHeight={300} maxHeight={520} fontSize={editorFontSize} ariaLabel={`${title ?? "Worksheet"} editor`} />
          </div>
          <div className="editor-side">
            <div className="preview-wrap">
              <div className="preview-toolbar">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
                <span className="url">preview://{exerciseId}</span>
              </div>
              <iframe
                className="preview-frame"
                title="Sandboxed preview"
                sandbox="allow-scripts allow-forms allow-modals"
                srcDoc={preview}
                style={{ minHeight: 300 }}
              />
            </div>
            {checklist?.length ? (
              <div className="glass" style={{ padding: 14 }}>
                <strong style={{ fontSize: "0.78rem" }}>Completion checklist</strong>
                <div className="checklist" style={{ marginTop: 8 }}>
                  {checklist.map((item) => (
                    <label key={item} className={cn("checklist-item", checked.includes(item) && "done")}>
                      <input type="checkbox" checked={checked.includes(item)} onChange={() => toggleCheck(item)} />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            ) : null}
            <Button
              variant={worksheetDone ? "success" : "primary"}
              icon={worksheetDone ? <CheckCircle2 size={14} /> : undefined}
              disabled={worksheetDone || !checklistComplete}
              onClick={() => {
                setWorksheetDone(true);
                onWorksheetComplete?.(checked);
              }}
            >
              {worksheetDone ? "Practical complete" : "Mark practical complete"}
            </Button>
            {!checklistComplete ? <p className="question-hint" style={{ marginTop: 0 }}>Tick every checklist item before marking this practical complete.</p> : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="workspace">
      <div className="workspace-toolbar">
        <div className="workspace-file">
          <FileCode2 size={13} />
          {exerciseId}.{EXTENSIONS[language]}
          <Badge tone="violet">{LANGUAGE_LABELS[language]}</Badge>
        </div>
        <span className={cn("runtime-status", status === "loading" ? "loading" : status === "error" ? "error" : status === "ready" ? "ready" : "idle")}>
          {status === "loading" ? "Running" : status === "error" ? "Needs attention" : status === "ready" ? "Ready" : "Idle"}
        </span>
        <div className="workspace-actions" style={{ marginLeft: "auto" }}>
          {running ? (
            <Button size="sm" variant="danger" icon={<Square size={12} />} onClick={stop}>
              Stop
            </Button>
          ) : (
            <Button size="sm" variant="secondary" icon={<Play size={13} />} onClick={() => execute(false)}>
              Run
            </Button>
          )}
          {tests.length > 0 ? (
            <Button size="sm" variant="primary" icon={<Send size={13} />} onClick={() => execute(true)} disabled={running}>
              Submit tests
            </Button>
          ) : null}
          <Button size="sm" variant="ghost" icon={copied ? <Check size={13} /> : <Copy size={13} />} onClick={copy} aria-label="Copy code">
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button size="sm" variant="ghost" icon={<Save size={13} />} onClick={save}>
            {saved ? "Saved" : "Save"}
          </Button>
          <Button size="sm" variant="ghost" icon={<Download size={13} />} onClick={download} aria-label="Download code" />
          <Button size="sm" variant="ghost" icon={<RotateCcw size={13} />} onClick={reset}>
            Reset
          </Button>
        </div>
      </div>

      <CodeEditor value={code} onChange={setCode} language={language} minHeight={260} maxHeight={460} fontSize={editorFontSize} ariaLabel={`${title ?? "Exercise"} editor`} />

      <div className="console-panel">
        <div className="console-head">
          Output
          <span>{statusText || "Run your code to see output"}</span>
        </div>
        <pre className={cn("console-output", result?.error ? "error" : result?.passed && attempted ? "success" : "")} aria-live="polite">
          {running ? "Running in an isolated worker…" : result?.error ? result.error : result?.stdout ? result.stdout : result ? "The program produced no output." : <span className="console-empty">No output yet.</span>}
        </pre>
        {result?.error ? (
          <div style={{ padding: "0 13px 12px", fontSize: "0.74rem", color: "var(--text-secondary)", lineHeight: 1.55 }}>
            <strong style={{ color: "var(--warning)", display: "block", marginBottom: 4 }}>How to read this error</strong>
            <ul style={{ paddingLeft: 16, margin: 0 }}>
              {explainError(result.error, language).map((tip) => (
                <li key={tip} style={{ marginBottom: 3 }}>{tip}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {tests.length > 0 ? (
        <div className="test-list" aria-live="polite">
          {tests.map((test) => {
            const outcome = result?.tests.find((entry) => entry.id === test.id);
            const hidden = Boolean(test.hidden);
            return (
              <div className={cn("test-row", !outcome ? "pending" : outcome.passed ? "pass" : "fail")} key={test.id}>
                {!outcome ? <Circle size={14} /> : outcome.passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                <div style={{ minWidth: 0 }}>
                  <strong>{hidden ? "Hidden check" : test.name}</strong>
                  {outcome ? (
                    hidden && !outcome.passed ? (
                      <code>The hidden check did not pass. Re-read the requirements and test again.</code>
                    ) : (
                      <code>
                        {outcome.passed ? "Passed" : `Expected: ${outcome.expected || "(no output)"}\nReceived: ${outcome.actual || "(no output)"}`}
                      </code>
                    )
                  ) : (
                    <code>Not run yet</code>
                  )}
                  {outcome?.error ? <code style={{ color: "var(--error)" }}>{outcome.error.split("\n").slice(-2).join(" ")}</code> : null}
                </div>
              </div>
            );
          })}
          {result && tests.length > 0 ? (
            <div className="test-row" style={{ justifyContent: "space-between", color: result.passed ? "var(--success)" : "var(--text-tertiary)" }}>
              <span>{result.passed ? "Every visible and hidden check passed. Practical recorded." : `${passCount} of ${result.tests.length} checks passed. Keep iterating.`}</span>
            </div>
          ) : null}
        </div>
      ) : null}

      {hints.length ? (
        <div style={{ borderTop: "1px solid var(--border)", padding: "10px 12px" }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowHints((value) => !value)} aria-expanded={showHints}>
            <Lightbulb size={13} /> {showHints ? "Hide hints" : `Show ${hints.length} hints`}
          </button>
          {showHints ? (
            <div className="hint-list" style={{ marginTop: 8 }}>
              {hints.map((hint) => (
                <div className="hint-item" key={hint}>
                  <Lightbulb size={14} />
                  <span>{hint}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
