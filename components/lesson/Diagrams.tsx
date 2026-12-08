"use client";

import { ArrowRight, Database, RefreshCw } from "lucide-react";
import type { DiagramId } from "@/lib/types";

const TITLES: Record<DiagramId, string> = {
  "python-execution": "How Python runs your code",
  "variables-memory": "Variables and memory",
  loops: "How a loop repeats work",
  functions: "Input, function, output",
  "client-server": "Client and server",
  "http-flow": "An HTTP request, step by step",
  "react-tree": "React component tree",
  database: "A relational database",
  "ai-model": "Inside a language model",
  embeddings: "Embeddings and similarity",
  "rag-pipeline": "Retrieval-augmented generation",
  "agent-loop": "The agent loop",
  "product-lifecycle": "Product lifecycle",
};

const NODES: Record<DiagramId, { title: string; detail: string }[]> = {
  "python-execution": [
    { title: "Source file", detail: "hello.py — text you write" },
    { title: "Compiler", detail: "Checks syntax, builds bytecode" },
    { title: "Interpreter", detail: "Runs bytecode on the CPU" },
    { title: "Output", detail: "Text in your terminal" },
  ],
  "variables-memory": [
    { title: "name = \"Ada\"", detail: "You create a label" },
    { title: "Reference", detail: "The name points to a value" },
    { title: "\"Ada\"", detail: "Stored in memory" },
    { title: "print(name)", detail: "Looks up the value" },
  ],
  loops: [
    { title: "Start", detail: "Set a counter or collection" },
    { title: "Condition", detail: "Is another pass needed?" },
    { title: "Body", detail: "Run the repeated work" },
    { title: "Update", detail: "Move to the next item" },
    { title: "End", detail: "Condition is false" },
  ],
  functions: [
    { title: "Arguments", detail: "Values passed in" },
    { title: "Function body", detail: "Named, reusable steps" },
    { title: "Return value", detail: "One result handed back" },
    { title: "Caller", detail: "Uses the result" },
  ],
  "client-server": [
    { title: "Browser", detail: "HTML, CSS, JavaScript" },
    { title: "Network", detail: "HTTPS request over the internet" },
    { title: "Server", detail: "Validates and runs logic" },
    { title: "Database", detail: "Stores durable data" },
    { title: "Response", detail: "JSON travels back to the browser" },
  ],
  "http-flow": [
    { title: "DNS", detail: "Find the server address" },
    { title: "Connection", detail: "Secure TLS channel" },
    { title: "Request", detail: "Method, path, headers, body" },
    { title: "Server", detail: "Route handler runs" },
    { title: "Response", detail: "Status code, headers, body" },
    { title: "Render", detail: "Browser updates the page" },
  ],
  "react-tree": [
    { title: "App", detail: "Owns providers and routes" },
    { title: "Page", detail: "Composes the screen" },
    { title: "Components", detail: "Cards, charts, buttons" },
    { title: "DOM", detail: "The browser paints the result" },
  ],
  database: [
    { title: "Table: users", detail: "Rows are records, columns are fields" },
    { title: "Primary key", detail: "Uniquely identifies each row" },
    { title: "Relationships", detail: "Foreign keys link tables" },
    { title: "SQL query", detail: "Ask for exactly the rows you need" },
  ],
  "ai-model": [
    { title: "Prompt", detail: "Your text plus system instructions" },
    { title: "Tokens", detail: "Text split into small units" },
    { title: "Transformer", detail: "Weighs relationships between tokens" },
    { title: "Probabilities", detail: "A distribution over next tokens" },
    { title: "Output", detail: "Tokens generated one at a time" },
  ],
  embeddings: [
    { title: "Text", detail: "\"reset my password\"" },
    { title: "Embedding model", detail: "Converts meaning to numbers" },
    { title: "Vector", detail: "[0.12, -0.44, 0.91, ...]" },
    { title: "Similarity", detail: "Compare direction, not spelling" },
    { title: "Nearest matches", detail: "Closest stored passages" },
  ],
  "rag-pipeline": [
    { title: "Question", detail: "The user asks something" },
    { title: "Embed", detail: "Turn the question into a vector" },
    { title: "Retrieve", detail: "Find relevant source chunks" },
    { title: "Build prompt", detail: "Question + evidence + rules" },
    { title: "Model", detail: "Answers using the evidence" },
    { title: "Cited answer", detail: "Claims point back to sources" },
  ],
  "agent-loop": [
    { title: "Goal", detail: "A task the agent must complete" },
    { title: "Plan", detail: "Choose the next action" },
    { title: "Tool call", detail: "Search, calculate, read a file" },
    { title: "Observation", detail: "The tool returns a result" },
    { title: "Decide", detail: "Answer, retry, or take another step" },
  ],
  "product-lifecycle": [
    { title: "Discover", detail: "Talk to users, find a real problem" },
    { title: "Define", detail: "Choose scope and success metrics" },
    { title: "Build", detail: "Ship the smallest useful version" },
    { title: "Test", detail: "Verify behavior and usability" },
    { title: "Launch", detail: "Deploy, document, monitor" },
    { title: "Learn", detail: "Use evidence to improve" },
  ],
};

function Flow({ id }: { id: DiagramId }) {
  const nodes = NODES[id];
  return (
    <div className="diagram-flow">
      {nodes.map((node, index) => (
        <div key={node.title} style={{ display: "contents" }}>
          <div className="diagram-node">
            <strong>{node.title}</strong>
            <span>{node.detail}</span>
          </div>
          {index < nodes.length - 1 ? (
            <div className="diagram-arrow" aria-hidden="true">
              <ArrowRight />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function Loop({ id }: { id: DiagramId }) {
  const nodes = NODES[id];
  return (
    <div className="diagram-layers">
      {nodes.map((node, index) => (
        <div className="diagram-layer" key={node.title} style={{ ["--i" as string]: index }}>
          <strong>{node.title}</strong>
          <span>{node.detail}</span>
        </div>
      ))}
      <div className="diagram-caption" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <RefreshCw size={12} aria-hidden="true" /> The body repeats until the condition becomes false.
      </div>
    </div>
  );
}

function Stack({ id }: { id: DiagramId }) {
  const nodes = [...NODES[id]].reverse();
  return (
    <div className="diagram-layers">
      {nodes.map((node, index) => (
        <div className="diagram-layer" key={node.title} style={{ ["--i" as string]: index }}>
          <strong>{node.title}</strong>
          <span>{node.detail}</span>
        </div>
      ))}
    </div>
  );
}

export function Diagram({ id, caption }: { id: DiagramId; caption?: string }) {
  const isLoop = id === "agent-loop" || id === "loops";
  return (
    <figure className="diagram-card" style={{ margin: 0 }}>
      <div className="diagram-title">{TITLES[id]}</div>
      {isLoop ? <Loop id={id} /> : id === "variables-memory" || id === "database" || id === "react-tree" || id === "ai-model" ? <Stack id={id} /> : <Flow id={id} />}
      <figcaption className="diagram-caption">
        {caption ?? (id === "database" ? "Tables stay on the server; the browser only receives the rows it needs." : "Follow the flow from left to right.")}
      </figcaption>
      {id === "database" ? (
        <div className="diagram-caption" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 4 }}>
          <Database size={12} aria-hidden="true" /> Durable data belongs in a database, not in a component.
        </div>
      ) : null}
    </figure>
  );
}
