"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Code2,
  ExternalLink,
  FileText,
  Flag,
  Highlighter,
  ListChecks,
  NotebookPen,
  Pause,
  Play,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, CheckLine, GlassCard, ProgressBar, ProgressRing, cn } from "@/components/ui";
import { BlockList } from "@/components/lesson/blocks";
import { CodeBlock } from "@/components/lesson/CodeBlock";
import { Runner } from "@/components/editor/Runner";
import { getLesson } from "@/lib/curriculum";
import { assessmentIdForDay, completionSummary, hasRequiredAttempt, DOMAIN_LABELS } from "@/lib/stats";
import { formatClock } from "@/lib/format";
import { formatShort } from "@/lib/date";
import { makeId, useForge } from "@/lib/store";
import type { RunResult } from "@/lib/runtime";

export function LessonReader({ day }: { day: number }) {
  const lesson = getLesson(day);
  const progress = useForge((state) => state.progress);
  const attempts = useForge((state) => state.attempts);
  const submissions = useForge((state) => state.submissions);
  const notes = useForge((state) => state.notes);
  const bookmarks = useForge((state) => state.bookmarks);
  const highlights = useForge((state) => state.highlights);
  const calendar = useForge((state) => state.calendar);
  const timer = useForge((state) => state.timer);
  const settings = useForge((state) => state.settings);
  const completeSection = useForge((state) => state.completeSection);
  const markPracticalDone = useForge((state) => state.markPracticalDone);
  const saveSubmission = useForge((state) => state.saveSubmission);
  const toggleBookmark = useForge((state) => state.toggleBookmark);
  const addNote = useForge((state) => state.addNote);
  const deleteNote = useForge((state) => state.deleteNote);
  const addHighlight = useForge((state) => state.addHighlight);
  const removeHighlight = useForge((state) => state.removeHighlight);
  const startTimer = useForge((state) => state.startTimer);
  const pauseTimer = useForge((state) => state.pauseTimer);

  const [exampleIndex, setExampleIndex] = useState(0);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const savedRef = useRef(false);

  const record = progress.find((item) => item.day === day);
  const readSections = useMemo(() => new Set(record?.sections ?? []), [record?.sections]);
  const dayNotes = notes.filter((note) => note.dayId === day);
  const dayHighlights = highlights.filter((item) => item.dayId === day);
  const bookmarked = bookmarks.some((item) => item.id === `lesson:${day}`);
  const scheduleEntry = calendar.find((item) => item.day === day);
  const previous = day > 1 ? getLesson(day - 1) : null;
  const next = day < 40 ? getLesson(day + 1) : null;

  useEffect(() => {
    setExampleIndex(0);
    setNoteTitle("");
    setNoteBody("");
    savedRef.current = false;
    window.scrollTo({ top: 0, behavior: settings.animations === "reduced" ? "auto" : "smooth" });
    // Reset only when the lesson changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  if (!lesson) {
    return (
      <GlassCard className="glass" as="div">
        <div style={{ padding: 28, textAlign: "center" }}>
          <h1>Lesson not found</h1>
          <p className="muted" style={{ marginTop: 6 }}>There are 40 study days in this roadmap.</p>
          <Link href="/lessons" className="btn btn-primary" style={{ marginTop: 14 }}>Back to lessons</Link>
        </div>
      </GlassCard>
    );
  }

  const summary = completionSummary(lesson, record, attempts);
  const complete = summary.sections.ok && summary.practical.ok && summary.assessment.ok;
  const assessmentId = assessmentIdForDay(lesson);
  const assessmentLabel = lesson.assessmentWeek ? `Week ${lesson.assessmentWeek} assessment` : lesson.day === 40 ? "Final assessment" : "Daily knowledge check";
  const latestAttempt = assessmentId
    ? [...attempts].filter((attempt) => attempt.assessmentId === assessmentId).sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1))[0]
    : undefined;
  const assessed = assessmentId ? hasRequiredAttempt(lesson, attempts) : false;
  const timerForDay = timer.active && timer.dayId === day;
  const timerPausedForDay = !timer.active && timer.dayId === day && timer.seconds > 0;
  const exercisePassed = submissions.some((submission) => submission.exerciseId === lesson.exercise.id && submission.passed);

  const onPassed = async (result: RunResult, code: string) => {
    if (savedRef.current || exercisePassed) return;
    savedRef.current = true;
    await saveSubmission({
      id: makeId(),
      exerciseId: lesson.exercise.id,
      language: lesson.exercise.language,
      code,
      passed: result.passed,
      testsPassed: result.tests.filter((test) => test.passed).length,
      testsTotal: result.tests.length,
      createdAt: new Date().toISOString(),
      day,
    });
  };

  const saveNote = async () => {
    if (!noteBody.trim()) return;
    setSavingNote(true);
    await addNote({
      dayId: day,
      title: noteTitle.trim() || `Day ${day} note`,
      body: noteBody.trim(),
    });
    setNoteBody("");
    setNoteTitle("");
    setSavingNote(false);
  };

  const captureHighlight = async () => {
    const text = window.getSelection()?.toString() ?? "";
    if (text.trim().length < 3) return;
    const saved = await addHighlight(day, "lesson", text);
    if (saved) window.getSelection()?.removeAllRanges();
  };

  return (
    <div>
      <header className="lesson-header">
        <div className="lesson-header-top">
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Link href="/lessons" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
              <ArrowLeft size={14} /> Lessons
            </Link>
            <Badge tone="violet">Week {lesson.week}</Badge>
            <Badge>Day {lesson.day} of 40</Badge>
            {complete ? <Badge tone="success" icon={<CheckCircle2 size={11} />}>Complete</Badge> : null}
            {lesson.assessmentWeek ? <Badge tone="warning" icon={<Trophy size={11} />}>Assessment day</Badge> : null}
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Button
              size="sm"
              variant={bookmarked ? "primary" : "ghost"}
              icon={bookmarked ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
              onClick={() => void toggleBookmark("lesson", String(day), `Day ${day}: ${lesson.title}`, `/lessons/${day}`)}
            >
              {bookmarked ? "Saved" : "Save"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon={timerForDay ? <Pause size={14} /> : <Play size={14} />}
              onClick={() => (timerForDay ? void pauseTimer() : startTimer(day))}
            >
              {timerForDay ? `${formatClock(timer.seconds)} · Pause` : timerPausedForDay ? `${formatClock(timer.seconds)} · Resume` : "Study timer"}
            </Button>
          </div>
        </div>

        <h1>{lesson.title}</h1>
        <p className="lesson-subtitle">{lesson.subtitle}</p>

        <div className="lesson-meta">
          <span><Clock3 /> {lesson.minutes} min</span>
          <span><BookOpen /> {lesson.sections.length} sections</span>
          <span><Code2 /> {lesson.exercise.kind === "code" ? "Runnable practical" : "Applied worksheet"}</span>
          <span><ClipboardList /> {lesson.quiz.length} quiz questions</span>
          {scheduleEntry ? <span><Flag /> Scheduled {formatShort(scheduleEntry.date)}</span> : null}
          {lesson.domains.map((domain) => (
            <span key={domain}><Target /> {DOMAIN_LABELS[domain]}</span>
          ))}
        </div>
      </header>

      <div className="lesson-layout">
        <main className="lesson-main">
          <div className="lesson-intro-grid">
            <section className="intro-card">
              <h3><ListChecks size={14} /> By the end of this day</h3>
              <ul className="objectives-list">
                {lesson.objectives.map((objective) => (
                  <li key={objective}><Check size={14} /> <span>{objective}</span></li>
                ))}
              </ul>
            </section>
            <section className="intro-card">
              <h3><Sparkles size={14} /> Why this matters</h3>
              <p>{lesson.why}</p>
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--border-soft)" }}>
                <h3 style={{ marginBottom: 6 }}><BookOpen size={14} /> Analogy</h3>
                <p>{lesson.analogy}</p>
              </div>
            </section>
          </div>

          <div className="lesson-intro-grid">
            <section className="intro-card">
              <h3><BookOpen size={14} /> In simpler words</h3>
              <p>{lesson.simpler}</p>
            </section>
            <section className="intro-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
              <div>
                <h3><Target size={14} /> Prerequisites</h3>
                <ul className="objectives-list">
                  {lesson.prerequisites.map((item) => (
                    <li key={item}><Check size={14} /> <span>{item}</span></li>
                  ))}
                </ul>
              </div>
              <p style={{ fontSize: "0.74rem", color: "var(--text-tertiary)" }}>
                Real product connection: {lesson.realProduct}
              </p>
            </section>
          </div>

          {settings.explanationLanguage === "telugu" && lesson.telugu ? (
            <section className="intro-card telugu-card">
              <h3><Sparkles size={14} /> Telugu explanation</h3>
              <p lang="te">{lesson.telugu}</p>
            </section>
          ) : null}

          {lesson.sections.map((section) => {
            const done = readSections.has(section.id);
            return (
              <section className="lesson-section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                <div className="lesson-section-header">
                  <div>
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    <div className="lesson-section-meta">
                      <Clock3 size={11} /> {section.minutes} min
                      {section.optional ? <Badge>Optional</Badge> : null}
                      {done ? <Badge tone="success">Read</Badge> : null}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={cn("read-toggle", done && "done")}
                    onClick={() => void completeSection(day, section.id, !done)}
                    aria-pressed={done}
                  >
                    {done ? <CheckCircle2 /> : <BookOpen />}
                    {done ? "Read" : "Mark read"}
                  </button>
                </div>
                <BlockList blocks={section.blocks} />
              </section>
            );
          })}

          <section className="lesson-section" id="worked-examples">
            <div className="lesson-section-header">
              <div>
                <h2>Worked examples</h2>
                <div className="lesson-section-meta">Read the code, predict the result, then compare.</div>
              </div>
              <Badge tone="violet"><Code2 size={11} /> {lesson.workedExamples.length} examples</Badge>
            </div>
            <div className="example-tabs" role="tablist" aria-label="Worked examples">
              {lesson.workedExamples.map((example, index) => (
                <Button
                  key={example.title}
                  size="sm"
                  variant={index === exampleIndex ? "primary" : "ghost"}
                  onClick={() => setExampleIndex(index)}
                  role="tab"
                  aria-selected={index === exampleIndex}
                >
                  {index + 1}. {example.title}
                </Button>
              ))}
            </div>
            {lesson.workedExamples[exampleIndex] ? (
              <div>
                <CodeBlock
                  code={lesson.workedExamples[exampleIndex].code}
                  language={lesson.workedExamples[exampleIndex].language}
                  title={lesson.workedExamples[exampleIndex].title}
                  output={lesson.workedExamples[exampleIndex].output}
                />
                <ul className="example-walkthrough" style={{ listStyle: "none" }}>
                  {lesson.workedExamples[exampleIndex].walkthrough.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          {lesson.mistakes.length ? (
            <section className="lesson-section">
              <div className="lesson-section-header">
                <div>
                  <h2>Common mistakes to avoid</h2>
                  <div className="lesson-section-meta">These are the errors that most often slow beginners down.</div>
                </div>
              </div>
              <div className="lesson-blocks">
                {lesson.mistakes.map((item) => (
                  <div className="mistake-block" key={item.mistake}>
                    <strong>{item.mistake}</strong>
                    <p><span>Why: </span>{item.why}</p>
                    <p><span>Fix: </span>{item.fix}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="lesson-section">
            <div className="lesson-section-header">
              <div>
                <h2>Guided practice</h2>
                <div className="lesson-section-meta">{lesson.guidedPractice.title}</div>
              </div>
              <Badge><ListChecks size={11} /> Step by step</Badge>
            </div>
            <div className="steps-list">
              {lesson.guidedPractice.steps.map((step, index) => (
                <div className="step-item" key={step}>
                  <span className="step-number">{index + 1}</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="practice-card" id="practice">
            <div className="practice-head">
              <div>
                <div className="eyebrow">Required practical</div>
                <h2>{lesson.exercise.title}</h2>
              </div>
              <Badge tone={exercisePassed || record?.practicalDoneAt ? "success" : "violet"}>
                {exercisePassed || record?.practicalDoneAt ? <><CheckCircle2 size={11} /> Complete</> : `Level ${lesson.exercise.difficulty}`}
              </Badge>
            </div>
            <p className="practice-brief">{lesson.exercise.brief}</p>
            <ul className="practice-requirements">
              {lesson.exercise.requirements.map((requirement) => (
                <li key={requirement}><Check size={14} /> <span>{requirement}</span></li>
              ))}
            </ul>
            <Runner
              language={lesson.exercise.language}
              starter={lesson.exercise.starter}
              exerciseId={lesson.exercise.id}
              title={lesson.exercise.title}
              tests={lesson.exercise.tests}
              hints={lesson.exercise.hints}
              checklist={lesson.exercise.checklist ?? lesson.exercise.requirements}
              isWorksheet={lesson.exercise.kind === "worksheet"}
              completed={Boolean(record?.practicalDoneAt)}
              onPassed={(result, code) => void onPassed(result, code)}
              onWorksheetComplete={(checked) => void markPracticalDone(day, checked)}
            />
            <div style={{ marginTop: 14 }}>
              <details className="reveal">
                <summary><FileText size={14} /> Edge cases to consider</summary>
                <div className="reveal-body">
                  <ul style={{ paddingLeft: 16 }}>
                    {lesson.exercise.edgeCases.map((edgeCase) => (
                      <li key={edgeCase} style={{ marginBottom: 4 }}>{edgeCase}</li>
                    ))}
                  </ul>
                </div>
              </details>
            </div>
          </section>

          <section className="lesson-section">
            <div className="lesson-section-header">
              <div>
                <h2>{assessmentLabel}</h2>
                <div className="lesson-section-meta">
                  {lesson.quiz.length} questions · target 70% · {lesson.assessmentWeek ? 30 : 20} minutes suggested
                </div>
              </div>
              {assessed ? <Badge tone="success"><CheckCircle2 size={11} /> Attempted</Badge> : <Badge tone="warning">Required</Badge>}
            </div>
            {latestAttempt ? (
              <div className="assessment-row" style={{ marginBottom: 10 }}>
                <span className="assessment-icon"><ClipboardList size={17} /></span>
                <div className="assessment-copy">
                  <strong>Latest attempt: {latestAttempt.percent}%</strong>
                  <span>{latestAttempt.passed ? "Passed" : "Below 70% — review the explanations and retry"} · {formatShort(latestAttempt.submittedAt.slice(0, 10))}</span>
                </div>
                <div className="assessment-score">
                  <strong className={latestAttempt.passed ? "pass" : "fail"}>{latestAttempt.passed ? "Pass" : "Retry"}</strong>
                  <span>{latestAttempt.maxScore} marks</span>
                </div>
              </div>
            ) : (
              <p className="lesson-text" style={{ marginBottom: 12 }}>
                This short assessment checks understanding of today&apos;s concepts, with explanations after each answer. An attempt is required to complete the day; passing at 70% unlocks the daily quiz XP.
              </p>
            )}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Link href={`/tests/${assessmentId ?? `daily-${day}`}`} className="btn btn-primary">
                {assessed ? "Open assessment again" : "Start assessment"} <ArrowRight size={14} />
              </Link>
              <Link href="/revision" className="btn btn-secondary"><BookOpen size={14} /> Smart revision</Link>
            </div>
          </section>

          {lesson.weeklyProject ? (
            <section className="summary-card">
              <div className="lesson-section-header">
                <div>
                  <h2>Weekly project</h2>
                  <div className="lesson-section-meta">{lesson.weeklyProject.title}</div>
                </div>
                <Badge tone="violet">Portfolio outcome</Badge>
              </div>
              <p className="lesson-text">{lesson.weeklyProject.brief}</p>
              <div className="checklist" style={{ marginTop: 12 }}>
                {lesson.weeklyProject.checklist.map((item) => (
                  <div className="checklist-item" key={item} style={{ cursor: "default" }}>
                    <Check size={13} /> <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="summary-card">
            <div className="lesson-section-header">
              <div>
                <h2>Day summary</h2>
                <div className="lesson-section-meta">The minimum you should be able to explain without notes.</div>
              </div>
            </div>
            <ul className="objectives-list">
              {lesson.summary.map((item) => (
                <li key={item}><CheckCircle2 size={14} /> <span>{item}</span></li>
              ))}
            </ul>
            {lesson.optionalChallenge ? (
              <div className="callout tip" style={{ marginTop: 14 }}>
                <Sparkles size={16} />
                <div className="callout-copy">
                  <strong>Optional challenge</strong>
                  <div>{lesson.optionalChallenge}</div>
                </div>
              </div>
            ) : null}
          </section>

          <section className="lesson-section">
            <div className="lesson-section-header">
              <div>
                <h2>Cheatsheet and glossary</h2>
                <div className="lesson-section-meta">Quick reference for today&apos;s terms.</div>
              </div>
            </div>
            <div className="cheatsheet-grid">
              {lesson.cheatsheet.map((item) => (
                <div className="cheat-item" key={item.term}>
                  <code>{item.term}</code>
                  <span>{item.def}</span>
                </div>
              ))}
            </div>
            <div className="glossary-list" style={{ marginTop: 18 }}>
              {lesson.glossary.map((item) => (
                <div className="glossary-item" key={item.term}>
                  <strong>{item.term}</strong>
                  <span>{item.def}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="lesson-section">
            <div className="lesson-section-header">
              <div>
                <h2>Sources worth reading</h2>
                <div className="lesson-section-meta">Curated documentation, not a link dump.</div>
              </div>
            </div>
            {lesson.resources.map((resource) => (
              <a className="resource-row" href={resource.url} target="_blank" rel="noreferrer" key={resource.url}>
                <ExternalLink size={15} />
                <div>
                  <strong>{resource.title}</strong>
                  <span>{resource.note}</span>
                </div>
              </a>
            ))}
          </section>

          <div className="completion-card" style={{ marginTop: 2 }}>
            <ProgressRing value={summary.percent} size={64} stroke={6} />
            <div className="completion-copy">
              <strong>{complete ? "Day complete and verified" : "Your completion requirements"}</strong>
              <p>
                {complete
                  ? "Every required section is read, the practical is recorded, and the assessment has an attempt."
                  : `${summary.sections.total - summary.sections.done} section(s) left · practical ${summary.practical.ok ? "done" : "pending"} · assessment ${summary.assessment.ok ? "attempted" : "pending"}.`}
              </p>
            </div>
            {complete ? <Badge tone="success"><CheckCircle2 size={11} /> Verified</Badge> : <Badge tone="warning">In progress</Badge>}
          </div>

          <div className="lesson-footer-nav">
            {previous ? (
              <Link href={`/lessons/${previous.day}`} className="btn btn-secondary">
                <ChevronLeft size={15} /> <span>Day {previous.day}: {previous.title}</span>
              </Link>
            ) : <span />}
            {next ? (
              <Link href={`/lessons/${next.day}`} className="btn btn-secondary">
                <span>Day {next.day}: {next.title}</span> <ChevronRight size={15} />
              </Link>
            ) : (
              <Link href="/tests/final" className="btn btn-primary">
                <Trophy size={15} /> <span>Final assessment</span>
              </Link>
            )}
          </div>
        </main>

        <aside className="lesson-rail" aria-label="Lesson navigation">
          <GlassCard className="lesson-toc">
            <div className="eyebrow">On this page</div>
            <ol>
              {lesson.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className={cn(readSections.has(section.id) && "done")}>
                    <span className="dot" />
                    {section.title}
                  </a>
                </li>
              ))}
              <li><a href="#worked-examples"><span className="dot" /> Worked examples</a></li>
              <li><a href="#practice"><span className="dot" /> Practical</a></li>
            </ol>
            <div style={{ marginTop: 12 }}>
              <div className="metric-head" style={{ fontSize: "0.68rem" }}>
                <span>Reading progress</span>
                <strong>{summary.sections.done}/{summary.sections.total}</strong>
              </div>
              <ProgressBar value={(summary.sections.done / Math.max(1, summary.sections.total)) * 100} size="thin" label="Reading progress" />
            </div>
          </GlassCard>

          <GlassCard className="requirements-card">
            <div className="eyebrow">Completion requirements</div>
            <CheckLine done={summary.sections.ok}>Read {summary.sections.total} required sections</CheckLine>
            <CheckLine done={summary.practical.ok}>Complete the practical</CheckLine>
            <CheckLine done={summary.assessment.ok}>Attempt the {lesson.assessmentWeek ? "weekly" : lesson.day === 40 ? "final" : "daily"} assessment</CheckLine>
            <div style={{ marginTop: 12, fontSize: "0.68rem", color: "var(--text-tertiary)", lineHeight: 1.5 }}>
              Completion is recorded automatically only when all three are true. Reading a page or starting a timer is not enough.
            </div>
          </GlassCard>

          <div className="rail-actions">
            <Link href="/today" className="btn btn-secondary btn-block"><Clock3 size={14} /> Today&apos;s session</Link>
            <Link href="/roadmap" className="btn btn-ghost btn-block"><Flag size={14} /> Roadmap</Link>
            <Button variant="ghost" icon={<Highlighter size={14} />} onClick={() => void captureHighlight()}>
              Save selected text
            </Button>
          </div>

          <GlassCard className="glass" as="div">
            <div style={{ padding: 16 }}>
            <div className="eyebrow"><NotebookPen size={12} /> Notes</div>
            <input
              className="answer-input"
              style={{ marginTop: 8, marginBottom: 6 }}
              placeholder={`Day ${day} note title`}
              value={noteTitle}
              onChange={(event) => setNoteTitle(event.target.value)}
              aria-label="Note title"
            />
            <textarea
              className="answer-input"
              rows={3}
              placeholder="Write the idea in your own words…"
              value={noteBody}
              onChange={(event) => setNoteBody(event.target.value)}
              aria-label="Note body"
            />
            <Button size="sm" variant="secondary" style={{ marginTop: 8 }} onClick={() => void saveNote()} disabled={!noteBody.trim() || savingNote}>
              {savingNote ? "Saving…" : "Save note"}
            </Button>
            <div className="notes-panel" style={{ marginTop: 12 }}>
              {dayNotes.length === 0 ? <p className="question-hint">No notes for this day yet.</p> : null}
              {dayNotes.map((note) => (
                <div className="note-item" key={note.id}>
                  <div className="note-item-head">
                    <strong>{note.title}</strong>
                    <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Delete note" onClick={() => void deleteNote(note.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <p>{note.body}</p>
                  <small>{formatShort(note.createdAt.slice(0, 10))}</small>
                </div>
              ))}
            </div>
            </div>
          </GlassCard>

          {dayHighlights.length ? (
            <GlassCard className="glass" as="div">
              <div style={{ padding: 16 }}>
              <div className="eyebrow"><Highlighter size={12} /> Highlights</div>
              <div className="highlight-list" style={{ marginTop: 9 }}>
                {dayHighlights.map((highlight) => (
                  <div className="highlight-item" key={highlight.id}>
                    <span style={{ flex: 1 }}>{highlight.text}</span>
                    <button type="button" aria-label="Remove highlight" onClick={() => void removeHighlight(highlight.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
              </div>
            </GlassCard>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
