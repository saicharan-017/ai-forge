"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Code2,
  Flag,
  History,
  Info,
  RotateCcw,
  Send,
  Target,
  Timer,
  Trophy,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, Callout, ConfirmDialog, GlassCard, ProgressBar, ProgressRing, Switch, cn } from "@/components/ui";
import { QuestionView } from "@/components/questions/QuestionView";
import { CodeBlock } from "@/components/lesson/CodeBlock";
import { RichText } from "@/components/lesson/RichText";
import { LESSONS, getAssessment } from "@/lib/curriculum";
import { formatClock, formatMinutes } from "@/lib/format";
import { formatShort } from "@/lib/date";
import { gradeAssessment, isAnswered } from "@/lib/grading";
import { makeId, useForge } from "@/lib/store";
import type { AssessmentAttempt, QuizQuestion } from "@/lib/types";

const TYPE_LABEL: Record<QuizQuestion["type"], string> = {
  mcq: "Multiple choice",
  multi: "Select all",
  truefalse: "True or false",
  fill: "Fill the blank",
  predict: "Predict output",
  order: "Put in order",
  open: "Self-assessed written",
};

function answerText(question: QuizQuestion, answer: unknown): string {
  if (answer === undefined || answer === null || answer === "" || (Array.isArray(answer) && answer.length === 0)) return "No answer";
  if (question.type === "mcq" && typeof answer === "number") {
    return `${String.fromCharCode(65 + answer)}. ${question.options?.[answer] ?? ""}`;
  }
  if (question.type === "multi" && Array.isArray(answer)) {
    return (answer as number[])
      .map((index) => `${String.fromCharCode(65 + index)}. ${question.options?.[index] ?? ""}`)
      .join(" · ");
  }
  if (question.type === "truefalse") return answer ? "True" : "False";
  if (question.type === "order" && Array.isArray(answer)) return (answer as string[]).join(" → ");
  return String(answer);
}

export function AssessmentRunner({ assessmentId }: { assessmentId: string }) {
  const attempts = useForge((state) => state.attempts);
  const saveDraft = useForge((state) => state.saveDraft);
  const loadDraft = useForge((state) => state.loadDraft);
  const clearDraft = useForge((state) => state.clearDraft);
  const saveAttempt = useForge((state) => state.saveAttempt);
  const addToast = useForge((state) => state.addToast);

  const assessment = useMemo(() => getAssessment(assessmentId, LESSONS), [assessmentId]);
  const history = useMemo(
    () => [...attempts].filter((attempt) => attempt.assessmentId === assessmentId).sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1)),
    [attempts, assessmentId],
  );

  const [phase, setPhase] = useState<"intro" | "running" | "done">("intro");
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);
  const [startedAt, setStartedAt] = useState("");
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [now, setNow] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [lastAttempt, setLastAttempt] = useState<AssessmentAttempt | null>(null);
  const submittedRef = useRef(false);
  const submitRef = useRef<() => void>(() => undefined);
  const startedRef = useRef(false);

  const educationalDay = assessment?.day ?? (assessment?.week ? LESSONS.find((lesson) => lesson.assessmentWeek === assessment.week)?.day : undefined);
  const codingLesson = assessment?.codingTask ? LESSONS.find((lesson) => lesson.exercise.id === assessment.codingTask?.id) : undefined;
  const topics = useMemo(() => [...new Set(assessment?.questions.map((question) => question.topic) ?? [])], [assessment]);

  useEffect(() => {
    let alive = true;
    if (!assessment) return;
    void loadDraft(assessment.id).then((draft) => {
      if (!alive) return;
      if (draft) {
        setAnswers(draft.answers);
        setFlagged(draft.flagged);
        setStartedAt(draft.startedAt);
        setCurrent(draft.currentIndex);
        setPhase("running");
        submittedRef.current = false;
      }
      setDraftReady(true);
    });
    return () => {
      alive = false;
    };
    // The draft is loaded once per assessment id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessmentId]);

  useEffect(() => {
    if (phase !== "running" || !draftReady || !assessment || !startedAt) return;
    const handle = window.setTimeout(() => {
      void saveDraft(assessment.id, answers, flagged, startedAt, current);
    }, 600);
    return () => window.clearTimeout(handle);
  }, [answers, flagged, current, phase, draftReady, assessment, startedAt, saveDraft]);

  useEffect(() => {
    if (phase !== "running") return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  const elapsedSeconds = startedAt ? Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000)) : 0;
  const limitSeconds = (assessment?.minutes ?? 20) * 60;
  const remaining = Math.max(0, limitSeconds - elapsedSeconds);

  useEffect(() => {
    if (phase === "running" && timerEnabled && startedAt && remaining <= 0) {
      submitRef.current();
    }
  }, [phase, timerEnabled, startedAt, remaining]);

  const questions = assessment?.questions ?? [];
  const question = questions[current];
  const answeredCount = questions.filter((item) => isAnswered(item, answers[item.id])).length;
  const objectiveCount = questions.filter((item) => item.type !== "open").length;

  const submit = async () => {
    if (!assessment || submittedRef.current) return;
    submittedRef.current = true;
    const durationSeconds = startedAt ? Math.max(1, Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)) : elapsedSeconds;
    const attempt = gradeAssessment(questions, answers, {
      id: makeId(),
      assessmentId: assessment.id,
      kind: assessment.kind,
      day: assessment.day,
      week: assessment.week,
      startedAt: startedAt || new Date().toISOString(),
      durationSeconds,
    });
    await saveAttempt(attempt);
    await clearDraft(assessment.id);
    setLastAttempt(attempt);
    setPhase("done");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  useEffect(() => {
    submitRef.current = () => {
      if (!submittedRef.current) {
        void submit();
      }
    };
  });

  if (!assessment) {
    return (
      <GlassCard>
        <div style={{ padding: 28, textAlign: "center" }}>
          <h1>Assessment not found</h1>
          <p className="muted" style={{ marginTop: 6 }}>The assessment id <code>{assessmentId}</code> does not match a daily, weekly, or final assessment.</p>
          <Link href="/tests" className="btn btn-primary" style={{ marginTop: 14 }}>Browse assessments</Link>
        </div>
      </GlassCard>
    );
  }

  const begin = (fresh: boolean) => {
    submittedRef.current = false;
    startedRef.current = true;
    setNow(Date.now());
    if (fresh) {
      void clearDraft(assessment.id);
      setAnswers({});
      setFlagged([]);
      setCurrent(0);
    }
    setStartedAt(new Date().toISOString());
    setPhase("running");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const resume = () => {
    if (!startedAt) {
      begin(true);
      return;
    }
    submittedRef.current = false;
    setPhase("running");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const retry = () => {
    setLastAttempt(null);
    submittedRef.current = false;
    begin(true);
  };

  if (phase === "intro") {
    return (
      <div className="assessment-runner">
        <Link href="/tests" className="btn btn-ghost btn-sm" style={{ marginBottom: 12, paddingLeft: 0 }}>
          <ArrowLeft size={14} /> All assessments
        </Link>
        <div className="lesson-header">
          <div className="lesson-header-top">
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <Badge tone="violet">{assessment.kind === "daily" ? "Daily check" : assessment.kind === "weekly" ? "Weekly assessment" : "Final assessment"}</Badge>
              {assessment.day ? <Badge>Day {assessment.day}</Badge> : null}
              {assessment.week ? <Badge>Week {assessment.week}</Badge> : null}
              <Badge tone="success"><Target size={11} /> {assessment.targetScore}% target</Badge>
            </div>
            <span className="muted" style={{ fontSize: "0.72rem" }}>{startedAt ? "Saved attempt found" : "Not started"}</span>
          </div>
          <h1>{assessment.title}</h1>
          <p className="lesson-subtitle">{assessment.description}</p>
          <div className="lesson-meta">
            <span><ClipboardList /> {questions.length} questions</span>
            <span><Clock3 /> {assessment.minutes} min limit</span>
            <span><Trophy /> {objectiveCount} objectively scored</span>
            {questions.some((item) => item.type === "open") ? <span><BookOpen /> Written answers are self-assessed</span> : null}
          </div>
        </div>

        <div className="lesson-layout">
          <div className="lesson-main">
            <GlassCard>
              <div style={{ padding: 20 }}>
                <div className="eyebrow">What this assessment covers</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
                  {topics.map((topic) => <Badge key={topic}>{topic}</Badge>)}
                </div>
                <div className="callout info" style={{ marginTop: 16 }}>
                  <Info size={16} />
                  <div className="callout-copy">
                    <strong>How scoring works</strong>
                    <div>
                      Objective questions are graded automatically. Written questions show a model answer and rubric; they add no invented marks. You can retake any assessment. A pass is {assessment.targetScore}% or higher, and your best attempt remains visible in history.
                    </div>
                  </div>
                </div>
                {history.length ? (
                  <div style={{ marginTop: 18 }}>
                    <div className="eyebrow"><History size={12} /> Previous attempts</div>
                    <div className="assessment-list" style={{ marginTop: 8 }}>
                      {history.slice(0, 4).map((attempt) => (
                        <div className={cn("assessment-row", attempt.passed && "passed")} key={attempt.id}>
                          <span className="assessment-icon">{attempt.passed ? <CheckCircle2 size={17} /> : <RotateCcw size={17} />}</span>
                          <div className="assessment-copy">
                            <strong>{attempt.percent}% · {attempt.passed ? "Passed" : "Below target"}</strong>
                            <span>{formatShort(attempt.submittedAt.slice(0, 10))} · {formatMinutes(Math.round(attempt.durationSeconds / 60))} used · {attempt.score}/{attempt.maxScore} marks</span>
                          </div>
                          <div className="assessment-score">
                            <strong className={attempt.passed ? "pass" : "fail"}>{attempt.passed ? "Pass" : "Retry"}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
                <div style={{ display: "flex", gap: 8, marginTop: 20, flexWrap: "wrap" }}>
                  {startedAt && Object.keys(answers).length > 0 ? (
                    <>
                      <Button variant="primary" icon={<ArrowRight size={15} />} onClick={resume}>Resume saved attempt</Button>
                      <Button variant="ghost" icon={<RotateCcw size={15} />} onClick={() => begin(true)}>Start over</Button>
                    </>
                  ) : (
                    <Button variant="primary" icon={<ArrowRight size={15} />} onClick={() => begin(true)}>Start assessment</Button>
                  )}
                  <Link href={educationalDay ? `/lessons/${educationalDay}` : "/lessons"} className="btn btn-secondary">
                    <BookOpen size={15} /> Review the lesson
                  </Link>
                </div>
              </div>
            </GlassCard>
            {assessment.codingTask ? (
              <GlassCard>
                <div style={{ padding: 18 }}>
                  <div className="eyebrow"><Code2 size={12} /> Hands-on component</div>
                  <h3 style={{ marginTop: 6, fontSize: "0.95rem" }}>{assessment.codingTask.title}</h3>
                  <p className="muted" style={{ fontSize: "0.8rem", marginTop: 4, lineHeight: 1.6 }}>{assessment.codingTask.brief}</p>
                  <p className="question-hint">The coding task is completed and verified in the lesson workspace. It is recorded separately from the question score.</p>
                  <Link href={codingLesson ? `/lessons/${codingLesson.day}#practice` : "/playground"} className="btn btn-secondary btn-sm">
                    Open coding task <ArrowRight size={13} />
                  </Link>
                </div>
              </GlassCard>
            ) : null}
          </div>

          <aside className="lesson-rail">
            <GlassCard className="requirements-card">
              <div className="eyebrow">Attempt rules</div>
              <ul className="objectives-list">
                <li><Check size={14} /> Timer is optional and visible.</li>
                <li><Check size={14} /> Answers autosave in this browser.</li>
                <li><Check size={14} /> Flag questions for review.</li>
                <li><Check size={14} /> Explanations appear after submission.</li>
                <li><Check size={14} /> Retry as many times as you need.</li>
              </ul>
            </GlassCard>
            <div className="rail-actions">
              <Link href="/revision" className="btn btn-secondary btn-block"><BookOpen size={14} /> Revise weak topics</Link>
              <Link href="/analytics" className="btn btn-ghost btn-block"><Target size={14} /> Topic accuracy</Link>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (phase === "done" && lastAttempt) {
    const objectiveAnswers = lastAttempt.answers.filter((answer) => answer.max > 0);
    const topicMap = new Map<string, { correct: number; total: number }>();
    for (const answer of objectiveAnswers) {
      const entry = topicMap.get(answer.topic) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (answer.correct) entry.correct += 1;
      topicMap.set(answer.topic, entry);
    }
    return (
      <div className="assessment-runner">
        <div className={cn("result-hero", lastAttempt.passed ? "pass" : "fail")}>
          <ProgressRing value={lastAttempt.percent} size={124} stroke={9} />
          <div className="result-copy">
            <Badge tone={lastAttempt.passed ? "success" : "warning"}>{lastAttempt.passed ? "Passed" : "Below target"}</Badge>
            <h1 style={{ marginTop: 8 }}>{assessment.title}</h1>
            <p>{lastAttempt.passed ? `You reached the ${assessment.targetScore}% target. Explanations and topic accuracy are below.` : `You scored ${lastAttempt.percent}%. Review the explanations, then retry when ready.`}</p>
            <div className="result-meta">
              <span><CheckCircle2 /> {lastAttempt.score}/{lastAttempt.maxScore} objective marks</span>
              <span><Clock3 /> {formatMinutes(Math.max(1, Math.round(lastAttempt.durationSeconds / 60)))}</span>
              <span><CalendarIcon /> {formatShort(lastAttempt.submittedAt.slice(0, 10))}</span>
              <span><History /> Attempt {history.length + 1}</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <Button variant="primary" icon={<RotateCcw size={15} />} onClick={retry}>Retry assessment</Button>
            {educationalDay ? <Link href={`/lessons/${educationalDay}`} className="btn btn-secondary"><BookOpen size={15} /> Back to Day {educationalDay}</Link> : null}
            <Link href="/tests" className="btn btn-ghost">All assessments</Link>
          </div>
        </div>

        <div className="lesson-layout">
          <div className="lesson-main">
            <GlassCard>
              <div style={{ padding: 18 }}>
                <div className="eyebrow">Topic accuracy</div>
                <div className="result-breakdown" style={{ marginTop: 10 }}>
                  {[...topicMap.entries()].map(([topic, value]) => {
                    const percent = Math.round((value.correct / Math.max(1, value.total)) * 100);
                    return (
                      <div className="metric" key={topic} style={{ marginBottom: 8 }}>
                        <div className="metric-head">
                          <span>{topic}</span>
                          <strong style={{ color: percent >= 70 ? "var(--success)" : "var(--warning)" }}>{percent}% · {value.correct}/{value.total}</strong>
                        </div>
                        <ProgressBar value={percent} tone={percent >= 70 ? "success" : "warning"} size="thin" label={`${topic} accuracy`} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </GlassCard>

            <section className="lesson-section">
              <div className="lesson-section-header">
                <div>
                  <h2>Question review</h2>
                  <div className="lesson-section-meta">Your answer, the correct result where objective, and the explanation.</div>
                </div>
              </div>
              {questions.map((item, index) => {
                const record = lastAttempt.answers.find((answer) => answer.questionId === item.id);
                const open = item.type === "open";
                const correct = record?.correct;
                return (
                  <div className="result-answer" key={item.id}>
                    <div className={cn("result-answer-head", open ? "open" : correct ? "correct" : "incorrect")}>
                      {open ? <BookOpen size={15} /> : correct ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      <div className="result-answer-copy">
                        <strong>{index + 1}. {item.prompt}</strong>
                        <span>Your answer: {answerText(item, record?.answer)} · {TYPE_LABEL[item.type]} · {item.topic}</span>
                      </div>
                      <Badge tone={open ? "info" : correct ? "success" : "error"}>{open ? "Self-assessed" : correct ? "Correct" : "Incorrect"}</Badge>
                    </div>
                    <div className="result-explanation">
                      {item.explanation}
                      {open ? (
                        <>
                          {item.modelAnswer ? (
                            <div className="model-answer">
                              <strong style={{ display: "block", marginBottom: 4, color: "var(--violet-soft)" }}>Model answer</strong>
                              {item.modelAnswer}
                            </div>
                          ) : null}
                          {item.rubric?.length ? (
                            <ul className="rubric-list">
                              {item.rubric.map((rubric) => <li key={rubric}>{rubric}</li>)}
                            </ul>
                          ) : null}
                          <p className="question-hint">No marks are recorded for this written answer. Compare your reasoning with the rubric.</p>
                        </>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </section>

            {assessment.codingTask ? (
              <GlassCard>
                <div style={{ padding: 18, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                  <span className="assessment-icon"><Code2 size={17} /></span>
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <strong style={{ fontSize: "0.84rem" }}>{assessment.codingTask.title}</strong>
                    <p className="muted" style={{ fontSize: "0.74rem", marginTop: 2 }}>Complete this hands-on task in the lesson workspace; passing tests are recorded separately.</p>
                  </div>
                  <Link href={codingLesson ? `/lessons/${codingLesson.day}#practice` : "/playground"} className="btn btn-secondary btn-sm">
                    Open task <ArrowRight size={13} />
                  </Link>
                </div>
              </GlassCard>
            ) : null}
          </div>

          <aside className="lesson-rail">
            <GlassCard className="requirements-card">
              <div className="eyebrow">Attempt summary</div>
              <div className="result-meta" style={{ marginTop: 8, flexDirection: "column", gap: 8 }}>
                <span><CheckCircle2 /> {lastAttempt.answers.filter((answer) => answer.correct).length} correct objective answers</span>
                <span><XCircle /> {lastAttempt.answers.filter((answer) => answer.correct === false).length} incorrect</span>
                <span><BookOpen /> {lastAttempt.answers.filter((answer) => answer.correct === null).length} self-assessed</span>
                <span><Target /> {lastAttempt.percent}% overall</span>
              </div>
            </GlassCard>
            {lastAttempt.answers.some((answer) => answer.correct === false) ? (
              <Callout tone="warning" title="Review saves time">
                Open the revision page and practice the topics you missed. Incorrect answers are already reflected in your weak-topic analytics.
              </Callout>
            ) : null}
            <div className="rail-actions">
              <Link href="/revision" className="btn btn-secondary btn-block"><BookOpen size={14} /> Smart revision</Link>
              <Link href="/analytics" className="btn btn-ghost btn-block"><Target size={14} /> Analytics</Link>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  const remainingWarning = remaining <= 120 ? "danger" : remaining <= 300 ? "warning" : "";

  return (
    <div className="assessment-runner">
      <div className="assessment-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPhase("intro")} aria-label="Pause and return to assessment details">
          <ChevronLeft size={15} /> Details
        </button>
        <div className="assessment-title">
          <strong>{assessment.title}</strong>
          <span>{answeredCount} of {questions.length} answered · autosaved</span>
        </div>
        {timerEnabled ? (
          <span className={cn("assessment-timer", remainingWarning)} aria-live="off">
            <Timer size={13} /> {formatClock(remaining)}
          </span>
        ) : (
          <span className="assessment-timer"><Clock3 size={13} /> Untimed</span>
        )}
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "var(--text-tertiary)" }}>
          Timer
          <Switch checked={timerEnabled} onChange={setTimerEnabled} label="Use the assessment timer" />
        </label>
        <Button variant="primary" size="sm" icon={<Send size={13} />} onClick={() => setConfirmOpen(true)}>
          Submit
        </Button>
      </div>

      <div className="assessment-layout">
        <div>
          {question ? (
            <div className="question-card" key={question.id}>
              <div className="question-meta">
                <span className="question-number">Question {current + 1} of {questions.length}</span>
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                  <Badge>{TYPE_LABEL[question.type]}</Badge>
                  <Badge tone="violet">{question.topic}</Badge>
                  <Badge>Level {question.difficulty}</Badge>
                </div>
              </div>
              <RichText content={question.prompt} className="question-prompt" />
              {question.code ? (
                <div className="question-code">
                  <CodeBlock code={question.code} language={question.language ?? "python"} title="Read this code" copyable={false} />
                </div>
              ) : null}
              <QuestionView
                question={question}
                value={answers[question.id]}
                onChange={(value) => setAnswers((prev) => ({ ...prev, [question.id]: value }))}
                reveal={false}
              />
              <div className="question-actions">
                <button
                  type="button"
                  className={cn("flag-button", flagged.includes(question.id) && "active")}
                  onClick={() =>
                    setFlagged((prev) => (prev.includes(question.id) ? prev.filter((id) => id !== question.id) : [...prev, question.id]))
                  }
                  aria-pressed={flagged.includes(question.id)}
                >
                  <Flag size={13} /> {flagged.includes(question.id) ? "Marked for review" : "Mark for review"}
                </button>
                <div className="question-actions-right">
                  <Button variant="ghost" size="sm" icon={<ChevronLeft size={14} />} onClick={() => setCurrent((index) => Math.max(0, index - 1))} disabled={current === 0}>
                    Previous
                  </Button>
                  {current < questions.length - 1 ? (
                    <Button variant="primary" size="sm" iconRight={<ChevronRight size={14} />} onClick={() => setCurrent((index) => Math.min(questions.length - 1, index + 1))}>
                      Next question
                    </Button>
                  ) : (
                    <Button variant="primary" size="sm" icon={<Send size={13} />} onClick={() => setConfirmOpen(true)}>
                      Review and submit
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {assessment.codingTask ? (
            <div className="assessment-row" style={{ marginTop: 14 }}>
              <span className="assessment-icon"><Code2 size={17} /></span>
              <div className="assessment-copy">
                <strong>Hands-on: {assessment.codingTask.title}</strong>
                <span>This coding task is verified in the lesson workspace and recorded separately from question marks.</span>
              </div>
              <Link href={codingLesson ? `/lessons/${codingLesson.day}#practice` : "/playground"} className="btn btn-secondary btn-sm">
                Open <ArrowRight size={12} />
              </Link>
            </div>
          ) : null}
        </div>

        <aside>
          <GlassCard className="question-nav">
            <div className="eyebrow">Question navigator</div>
            <div className="navigator-grid">
              {questions.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={cn("nav-cell", isAnswered(item, answers[item.id]) && "answered", flagged.includes(item.id) && "flagged", index === current && "current")}
                  onClick={() => setCurrent(index)}
                  aria-label={`Question ${index + 1}${isAnswered(item, answers[item.id]) ? ", answered" : ", unanswered"}${flagged.includes(item.id) ? ", marked for review" : ""}`}
                  aria-current={index === current ? "step" : undefined}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            <div className="nav-legend">
              <span><i className="nav-dot answered" /> Answered</span>
              <span><i className="nav-dot flagged" /> Marked for review</span>
              <span><i className="nav-dot unanswered" /> Not answered</span>
            </div>
            <div style={{ marginTop: 12 }}>
              <div className="metric-head" style={{ fontSize: "0.68rem" }}>
                <span>Answered</span>
                <strong>{answeredCount}/{questions.length}</strong>
              </div>
              <ProgressBar value={(answeredCount / Math.max(1, questions.length)) * 100} size="thin" label="Questions answered" />
            </div>
          </GlassCard>
          <div className="rail-actions" style={{ marginTop: 10 }}>
            <Button variant="primary" icon={<Send size={14} />} onClick={() => setConfirmOpen(true)}>Submit assessment</Button>
            <Button variant="ghost" icon={<AlertTriangle size={14} />} onClick={() => addToast({ tone: "info", title: "Progress is autosaved", message: "You can close this tab and resume later from the assessment page." })}>
              Autosave information
            </Button>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void submit()}
        title="Submit this assessment?"
        description={
          answeredCount < questions.length
            ? `${questions.length - answeredCount} question(s) are unanswered. Unanswered objective questions score zero. You can still submit and retry later.`
            : "All questions have an answer. Objective questions are graded immediately and written answers show a model answer."
        }
        confirmLabel="Submit and grade"
        tone="primary"
      />
    </div>
  );
}

function CalendarIcon() {
  return <Clock3 size={14} />;
}
