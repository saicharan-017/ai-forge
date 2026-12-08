"use client";

import { Check, Copy, Terminal } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import type { RunLanguage } from "@/lib/types";

const KEYWORDS = new Set([
  "and","as","assert","async","await","break","case","catch","class","const","continue","def","default","delete","do","elif","else","except","export","extends","false","finally","for","from","function","global","if","import","in","interface","is","lambda","let","new","None","not","null","or","pass","raise","return","self","static","switch","this","throw","true","try","type","typeof","var","void","while","with","yield","SELECT","FROM","WHERE","GROUP","ORDER","BY","JOIN","ON","INSERT","INTO","VALUES","CREATE","TABLE","UPDATE","SET","DELETE","LIMIT","AS","AND","OR",
]);

const TOKEN_PATTERN =
  /(#[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\/|--[^\n]*)|("[^"\n]*"|'[^'\n]*'|`[^`\n]*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

function tokenize(code: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  TOKEN_PATTERN.lastIndex = 0;
  while ((match = TOKEN_PATTERN.exec(code))) {
    if (match.index > last) nodes.push(code.slice(last, match.index));
    const [text, comment, str, num, word] = match;
    if (comment) {
      nodes.push(<span key={key++} className="tok-com">{text}</span>);
    } else if (str) {
      nodes.push(<span key={key++} className="tok-str">{text}</span>);
    } else if (num) {
      nodes.push(<span key={key++} className="tok-num">{text}</span>);
    } else if (word && KEYWORDS.has(word)) {
      nodes.push(<span key={key++} className="tok-key">{text}</span>);
    } else {
      nodes.push(text);
    }
    last = match.index + text.length;
  }
  if (last < code.length) nodes.push(code.slice(last));
  return nodes;
}

export function CodeBlock({
  code,
  language,
  title,
  output,
  explanation,
  copyable = true,
  maxHeight,
}: {
  code: string;
  language: RunLanguage;
  title?: string;
  output?: string;
  explanation?: string;
  copyable?: boolean;
  maxHeight?: number;
}) {
  const [copied, setCopied] = useState(false);
  const highlighted = useMemo(() => tokenize(code), [code]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be blocked; the code remains selectable.
    }
  };

  return (
    <div className="code-block">
      <div className="code-block-head">
        <span className="code-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="code-title">{title ?? `example.${language === "javascript" ? "js" : language}`}</span>
        <span className="code-lang">{language}</span>
        {copyable ? (
          <button type="button" className="code-copy" onClick={copy} aria-label={copied ? "Code copied" : "Copy code"}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
          </button>
        ) : null}
      </div>
      <pre style={maxHeight ? { maxHeight, overflowY: "auto" } : undefined} tabIndex={0}>
        <code>{highlighted}</code>
      </pre>
      {output ? (
        <div className="code-output">
          <div className="code-output-label">
            <Terminal size={11} /> Output
          </div>
          <pre>{output}</pre>
        </div>
      ) : null}
      {explanation ? <div className="code-explanation">{explanation}</div> : null}
    </div>
  );
}
