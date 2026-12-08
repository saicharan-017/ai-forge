"use client";

import { AlertTriangle, ArrowRight, CheckCircle2, ChevronDown, Lightbulb, RefreshCw, Sparkles, Target } from "lucide-react";
import { useState } from "react";
import { Callout, cn } from "@/components/ui";
import type { Block, QuizQuestion } from "@/lib/types";
import { CodeBlock } from "@/components/lesson/CodeBlock";
import { Diagram } from "@/components/lesson/Diagrams";
import { RichText } from "@/components/lesson/RichText";
import { QuestionView } from "@/components/questions/QuestionView";
import { isAnswered } from "@/lib/grading";

export function InlineCheck({ question }: { question: QuizQuestion }) {
  const [value, setValue] = useState<unknown>(question.type === "multi" || question.type === "order" ? [] : "");
  const [checked, setChecked] = useState(false);
  const ready = isAnswered(question, value);

  return (
    <div className="inline-check">
      <div className="inline-check-head">
        <Target size={13} /> Knowledge check
      </div>
      <p className="inline-check-prompt">{question.prompt}</p>
      <QuestionView question={question} value={value} onChange={setValue} reveal={checked} disabled={checked} compact />
      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        {!checked ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setChecked(true)} disabled={!ready}>
            <CheckCircle2 size={13} /> Check answer
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setChecked(false);
              setValue(question.type === "multi" || question.type === "order" ? [] : "");
            }}
          >
            <RefreshCw size={13} /> Try again
          </button>
        )}
        {!ready && !checked ? <span className="question-hint" style={{ marginTop: 6 }}>Choose an answer to continue.</span> : null}
      </div>
    </div>
  );
}

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.79rem" }}>
        <thead>
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                style={{
                  textAlign: "left",
                  padding: "8px 10px",
                  borderBottom: "1px solid var(--border-strong)",
                  color: "var(--violet-soft)",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  style={{
                    padding: "8px 10px",
                    borderBottom: "1px solid var(--border-soft)",
                    color: "var(--text-secondary)",
                    verticalAlign: "top",
                  }}
                >
                  <RichText content={cell} className="" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "text":
      return <RichText content={block.content} className="lesson-text" />;
    case "heading":
      return <h3 className="lesson-heading">{block.content}</h3>;
    case "callout":
      return (
        <Callout tone={block.tone} title={block.title}>
          <RichText content={block.content} className="" />
        </Callout>
      );
    case "code":
      return <CodeBlock code={block.code} language={block.language} title={block.title} output={block.output} explanation={block.explanation} />;
    case "diagram":
      return <Diagram id={block.id} caption={block.caption} />;
    case "check":
      return <InlineCheck question={block.question} />;
    case "steps":
      return (
        <div className="steps-list">
          {block.items.map((item, index) => (
            <div className="step-item" key={index}>
              <span className="step-number">{index + 1}</span>
              <span>
                <RichText content={item} className="" />
              </span>
            </div>
          ))}
        </div>
      );
    case "compare":
      return (
        <div className="compare-grid">
          <div className="compare-card">
            <h4>{block.leftTitle}</h4>
            <ul>
              {block.left.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="compare-card">
            <h4>{block.rightTitle}</h4>
            <ul>
              {block.right.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      );
    case "table":
      return <Table headers={block.headers} rows={block.rows} />;
    case "simpler":
      return (
        <div className="intro-card telugu-card">
          <h3>
            <Lightbulb size={14} /> In simpler words
          </h3>
          <RichText content={block.content} className="" />
        </div>
      );
    case "realWorld":
      return (
        <div className="intro-card">
          <h3>
            <Sparkles size={14} /> In a real product
          </h3>
          <RichText content={block.content} className="" />
        </div>
      );
    case "mistake":
      return (
        <div className="mistake-block">
          <strong>
            <AlertTriangle size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
            {block.mistake}
          </strong>
          <p>
            <span>Why it happens: </span>
            {block.why}
          </p>
          <p>
            <span>Fix: </span>
            {block.fix}
          </p>
        </div>
      );
    case "reveal":
      return (
        <details className="reveal">
          <summary>
            <ChevronDown size={14} /> {block.label}
          </summary>
          <div className="reveal-body">
            <RichText content={block.content} className="" />
          </div>
        </details>
      );
    default:
      return null;
  }
}

export function BlockList({ blocks }: { blocks: Block[] }) {
  return (
    <div className="lesson-blocks">
      {blocks.map((block, index) => (
        <BlockView block={block} key={index} />
      ))}
    </div>
  );
}

export function ArrowLabel({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      {children} <ArrowRight size={12} />
    </span>
  );
}

export { cn };
