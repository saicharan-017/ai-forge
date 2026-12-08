"use client";

import { ArrowDown, ArrowUp, Check, RotateCcw, X } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/components/ui";
import type { QuizQuestion } from "@/lib/types";
import { CodeBlock } from "@/components/lesson/CodeBlock";

const LETTERS = "ABCDEFGHIJ";

function seededShuffle<T>(items: T[], seed: string): T[] {
  let value = 0;
  for (let i = 0; i < seed.length; i += 1) value = (value * 31 + seed.charCodeAt(i)) % 2147483647;
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    value = (value * 48271) % 2147483647;
    const j = value % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function correctIndex(question: QuizQuestion): number | null {
  return typeof question.correct === "number" ? question.correct : null;
}

function isRight(question: QuizQuestion, value: unknown): boolean {
  switch (question.type) {
    case "mcq":
      return value === question.correct;
    case "truefalse":
      return value === question.correct;
    case "multi": {
      const expected = Array.isArray(question.correct) ? [...(question.correct as number[])].sort() : [];
      const given = Array.isArray(value) ? [...(value as number[])].sort() : [];
      return expected.length === given.length && expected.every((item, index) => item === given[index]);
    }
    case "fill":
    case "predict": {
      const accepted = Array.isArray(question.correct) ? question.correct.map((v) => String(v)) : [String(question.correct ?? "")];
      const normalise = (v: unknown) => String(v ?? "").trim().toLowerCase().replace(/\s+/g, " ");
      return accepted.some((item) => normalise(item) === normalise(value));
    }
    case "order": {
      const expected = Array.isArray(question.correct) ? (question.correct as string[]) : [];
      const given = Array.isArray(value) ? (value as string[]) : [];
      return expected.length === given.length && expected.every((item, index) => item === given[index]);
    }
    default:
      return false;
  }
}

export function QuestionView({
  question,
  value,
  onChange,
  reveal = false,
  disabled = false,
  compact = false,
}: {
  question: QuizQuestion;
  value: unknown;
  onChange: (value: unknown) => void;
  reveal?: boolean;
  disabled?: boolean;
  compact?: boolean;
}) {
  const correct = isRight(question, value);
  const options = question.options ?? [];
  const orderOptions = useMemo(
    () => (question.type === "order" ? seededShuffle(question.options ?? [], question.id) : question.options ?? []),
    [question.options, question.id, question.type],
  );

  if (question.type === "open") {
    const text = typeof value === "string" ? value : "";
    return (
      <div>
        <textarea
          className="answer-input"
          rows={compact ? 4 : 6}
          value={text}
          disabled={disabled}
          placeholder="Write your reasoning in a few complete sentences."
          onChange={(event) => onChange(event.target.value)}
          aria-label="Your answer"
        />
        {reveal ? (
          <div style={{ marginTop: 12 }}>
            {question.modelAnswer ? (
              <div className="model-answer">
                <strong style={{ display: "block", marginBottom: 4, color: "var(--violet-soft)" }}>Model answer</strong>
                {question.modelAnswer}
              </div>
            ) : null}
            {question.rubric?.length ? (
              <ul className="rubric-list">
                {question.rubric.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            <p className="question-hint">This question is self-assessed. No marks are invented; use the rubric to check your own reasoning.</p>
          </div>
        ) : (
          <p className="question-hint">This is a self-assessed question. A model answer and rubric appear after you submit.</p>
        )}
      </div>
    );
  }

  if (question.type === "fill" || question.type === "predict") {
    return (
      <div>
        {question.type === "predict" && question.code ? (
          <div className="question-code">
            <CodeBlock code={question.code} language={question.language ?? "python"} title="Predict the output" copyable={false} />
          </div>
        ) : null}
        <input
          className="answer-input"
          value={typeof value === "string" ? value : ""}
          disabled={disabled}
          placeholder={question.type === "predict" ? "Type the exact output" : "Type your answer"}
          onChange={(event) => onChange(event.target.value)}
          aria-label="Your answer"
          spellCheck={false}
        />
      </div>
    );
  }

  if (question.type === "truefalse") {
    const choices = [
      { label: "True", val: true },
      { label: "False", val: false },
    ];
    return (
      <div className="inline-options">
        {choices.map((choice, index) => {
          const selected = value === choice.val;
          const isCorrect = question.correct === choice.val;
          return (
            <button
              key={choice.label}
              type="button"
              className={cn(
                "answer-option",
                selected && !reveal && "selected",
                reveal && isCorrect && "correct",
                reveal && selected && !isCorrect && "incorrect",
              )}
              onClick={() => onChange(choice.val)}
              disabled={disabled || reveal}
              aria-pressed={selected}
            >
              <span className="option-letter">{LETTERS[index]}</span>
              <span>{choice.label}</span>
            </button>
          );
        })}
        {reveal ? (
          <div className={cn("check-feedback", correct ? "correct" : "incorrect")}>
            <strong>{correct ? "Correct" : "Not quite"}</strong>
            {question.explanation}
          </div>
        ) : null}
      </div>
    );
  }

  if (question.type === "multi") {
    const selected = Array.isArray(value) ? (value as number[]) : [];
    return (
      <div>
        <p className="multi-hint">Select every answer that applies.</p>
        <div className="inline-options">
          {options.map((option, index) => {
            const isSelected = selected.includes(index);
            const isCorrect = Array.isArray(question.correct) && (question.correct as number[]).includes(index);
            return (
              <button
                key={option}
                type="button"
                className={cn(
                  "answer-option",
                  isSelected && !reveal && "selected",
                  reveal && isCorrect && "correct",
                  reveal && isSelected && !isCorrect && "incorrect",
                )}
                onClick={() => {
                  const next = isSelected ? selected.filter((item) => item !== index) : [...selected, index];
                  onChange(next);
                }}
                disabled={disabled || reveal}
                aria-pressed={isSelected}
              >
                <span className="option-letter">{isSelected ? <Check size={11} /> : LETTERS[index]}</span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>
        {reveal ? (
          <div className={cn("check-feedback", correct ? "correct" : "incorrect")}>
            <strong>{correct ? "Correct" : "Not quite"}</strong>
            {question.explanation}
          </div>
        ) : null}
      </div>
    );
  }

  if (question.type === "order") {
    const chosen = Array.isArray(value) ? (value as string[]) : [];
    const remaining = orderOptions.filter((item) => !chosen.includes(item));
    const move = (index: number, delta: number) => {
      const next = [...chosen];
      const target = index + delta;
      if (target < 0 || target >= next.length) return;
      [next[index], next[target]] = [next[target], next[index]];
      onChange(next);
    };
    return (
      <div>
        <p className="multi-hint">Click items in the correct order, then adjust with the arrows.</p>
        <div className="steps-list" style={{ marginBottom: 10 }}>
          {chosen.length === 0 ? <p className="question-hint">Nothing selected yet.</p> : null}
          {chosen.map((item, index) => (
            <div className="step-item" key={item}>
              <span className="step-number">{index + 1}</span>
              <span style={{ flex: 1 }}>{item}</span>
              <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label={`Move ${item} up`} onClick={() => move(index, -1)} disabled={disabled || reveal}>
                <ArrowUp size={12} />
              </button>
              <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label={`Move ${item} down`} onClick={() => move(index, 1)} disabled={disabled || reveal}>
                <ArrowDown size={12} />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-icon btn-sm"
                aria-label={`Remove ${item}`}
                onClick={() => onChange(chosen.filter((entry) => entry !== item))}
                disabled={disabled || reveal}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
        {!reveal && remaining.length ? (
          <div className="inline-options">
            {remaining.map((item) => (
              <button key={item} type="button" className="answer-option" onClick={() => onChange([...chosen, item])} disabled={disabled}>
                <span className="option-letter"><Check size={11} /></span>
                <span>{item}</span>
              </button>
            ))}
          </div>
        ) : null}
        {!reveal && chosen.length > 0 ? (
          <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => onChange([])}>
            <RotateCcw size={12} /> Reset order
          </button>
        ) : null}
        {reveal ? (
          <div className={cn("check-feedback", correct ? "correct" : "incorrect")}>
            <strong>{correct ? "Correct order" : "Correct order"}</strong>
            {Array.isArray(question.correct) ? (question.correct as string[]).join(" → ") : ""}
            <div style={{ marginTop: 4 }}>{question.explanation}</div>
          </div>
        ) : null}
      </div>
    );
  }

  const chosenIndex = typeof value === "number" ? value : -1;
  const answerIndex = correctIndex(question);
  return (
    <div className="inline-options">
      {options.map((option, index) => {
        const selected = chosenIndex === index;
        const isCorrect = answerIndex === index;
        return (
          <button
            key={option}
            type="button"
            className={cn(
              "answer-option",
              selected && !reveal && "selected",
              reveal && isCorrect && "correct",
              reveal && selected && !isCorrect && "incorrect",
            )}
            onClick={() => onChange(index)}
            disabled={disabled || reveal}
            aria-pressed={selected}
          >
            <span className="option-letter">{LETTERS[index]}</span>
            <span>{option}</span>
          </button>
        );
      })}
      {reveal ? (
        <div className={cn("check-feedback", correct ? "correct" : "incorrect")}>
          <strong>{correct ? "Correct" : "Not quite"}</strong>
          {question.explanation}
        </div>
      ) : null}
    </div>
  );
}
