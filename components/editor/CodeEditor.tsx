"use client";

import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import { EditorView } from "@codemirror/view";
import CodeMirror, { type Extension } from "@uiw/react-codemirror";
import { useMemo } from "react";
import type { RunLanguage } from "@/lib/types";

const forgeTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "transparent",
      color: "#e4e4e7",
      fontSize: "13px",
    },
    ".cm-content": {
      caretColor: "#c4b5fd",
      fontFamily: "var(--font-mono)",
      padding: "12px 0",
    },
    ".cm-line": { padding: "0 12px" },
    ".cm-gutters": {
      backgroundColor: "rgba(255,255,255,0.02)",
      color: "#52525b",
      border: "none",
    },
    ".cm-activeLineGutter": { backgroundColor: "rgba(139,92,246,0.10)", color: "#c4b5fd" },
    ".cm-activeLine": { backgroundColor: "rgba(139,92,246,0.055)" },
    ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection": {
      backgroundColor: "rgba(139,92,246,0.28) !important",
    },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "#c4b5fd" },
    ".cm-tooltip": { backgroundColor: "#171522", border: "1px solid rgba(255,255,255,0.14)" },
    ".cm-keyword": { color: "#c4b5fd" },
    ".cm-string": { color: "#86efac" },
    ".cm-number": { color: "#fcd34d" },
    ".cm-comment": { color: "#6b7280", fontStyle: "italic" },
    ".cm-def": { color: "#7dd3fc" },
    ".cm-variableName": { color: "#e4e4e7" },
    ".cm-typeName": { color: "#fbbf24" },
    ".cm-propertyName": { color: "#93c5fd" },
    ".cm-bool": { color: "#fbbf24" },
    ".cm-punctuation": { color: "#a1a1aa" },
  },
  { dark: true },
);

function languageExtension(language: RunLanguage): Extension[] {
  switch (language) {
    case "python":
      return [python()];
    case "javascript":
      return [javascript()];
    case "typescript":
      return [javascript({ typescript: true })];
    case "html":
      return [html()];
    case "css":
      return [css()];
    case "sql":
      return [sql()];
    default:
      return [];
  }
}

export function CodeEditor({
  value,
  onChange,
  language,
  readOnly = false,
  minHeight = 240,
  maxHeight = 460,
  fontSize = 13,
  ariaLabel,
}: {
  value: string;
  onChange?: (value: string) => void;
  language: RunLanguage;
  readOnly?: boolean;
  minHeight?: number;
  maxHeight?: number;
  fontSize?: number;
  ariaLabel?: string;
}) {
  const extensions = useMemo(() => [...languageExtension(language), EditorView.lineWrapping], [language]);
  const theme = useMemo(
    () => [
      forgeTheme,
      EditorView.theme({
        ".cm-scroller": { maxHeight: `${maxHeight}px`, overflow: "auto" },
        "&": { fontSize: `${fontSize}px` },
      }),
    ],
    [fontSize, maxHeight],
  );

  return (
    <div className="editor-shell" style={{ minHeight }} aria-label={ariaLabel}>
      <CodeMirror
        value={value}
        height={`${minHeight}px`}
        extensions={extensions}
        theme={theme}
        editable={!readOnly}
        readOnly={readOnly}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLine: !readOnly,
          highlightActiveLineGutter: !readOnly,
          foldGutter: false,
          autocompletion: true,
          bracketMatching: true,
          closeBrackets: true,
          searchKeymap: true,
        }}
        onChange={(next) => onChange?.(next)}
        aria-label={ariaLabel ?? `${language} code editor`}
      />
    </div>
  );
}
