"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Clock3, Code2, Pause, Play, Target } from "lucide-react";
import { useForge } from "@/lib/store";
import { getLesson } from "@/lib/curriculum";
import { completionSummary } from "@/lib/stats";
import { Badge, Button, ProgressBar } from "@/components/ui";
import { formatClock } from "@/lib/format";

export function ContinueCard() {
  const todayDay = useForge((state) => state.todayDay);
  const progress = useForge((state) => state.progress);
  const attempts = useForge((state) => state.attempts);
  const timer = useForge((state) => state.timer);
  const startTimer = useForge((state) => state.startTimer);
  const pauseTimer = useForge((state) => state.pauseTimer);

  const lesson = getLesson(todayDay);
  if (!lesson) return null;

  const record = progress.find((item) => item.day === lesson.day);
  const summary = completionSummary(lesson, record, attempts);
  const complete = summary.sections.ok && summary.practical.ok && summary.assessment.ok;
  const started = Boolean(record && (record.sections.length > 0 || record.practicalDoneAt || record.readAt));
  const timerActive = timer.active && timer.dayId === lesson.day;
  const timerPaused = !timer.active && timer.dayId === lesson.day && timer.seconds > 0;

  return (
    <section className="continue-card" aria-labelledby="continue-title">
      <div className="continue-top">
        <div className="continue-badges">
          <Badge tone="violet">Week {lesson.week}</Badge>
          <Badge>Day {lesson.day} of 40</Badge>
          {complete ? <Badge tone="success">Complete</Badge> : started ? <Badge tone="info">In progress</Badge> : <Badge>Ready to start</Badge>}
        </div>
        <span className="muted" style={{ fontSize: "0.7rem" }}>
          {complete ? "Revisit any section" : "Your next verified step"}
        </span>
      </div>

      <h2 id="continue-title" className="continue-title">
        {lesson.title}
      </h2>
      <p className="continue-subtitle">{lesson.subtitle}</p>

      <div className="continue-meta">
        <span>
          <Clock3 /> {lesson.minutes} min study block
        </span>
        <span>
          <BookOpen /> {lesson.sections.length} sections
        </span>
        <span>
          <Code2 /> {lesson.exercise.kind === "code" ? "Runnable practical" : "Applied worksheet"}
        </span>
      </div>

      <div className="continue-progress">
        <div className="continue-progress-head">
          <span>Verified progress for this day</span>
          <strong style={{ color: "var(--text-secondary)" }}>{summary.percent}%</strong>
        </div>
        <ProgressBar value={summary.percent} label={`Day ${lesson.day} progress`} />
      </div>

      <div className="continue-actions">
        <Link href={`/lessons/${lesson.day}`} className="btn btn-primary">
          {complete ? "Review the lesson" : started ? "Continue learning" : "Start this day"}
          <ArrowRight size={15} />
        </Link>
        <Link href={`/lessons/${lesson.day}#practice`} className="btn btn-secondary">
          <Code2 size={15} />
          Open practical
        </Link>
        <Button
          variant="ghost"
          icon={timerActive ? <Pause size={15} /> : <Play size={15} />}
          onClick={() => (timerActive ? void pauseTimer() : startTimer(lesson.day))}
        >
          {timerActive ? `${formatClock(timer.seconds)} · Pause` : timerPaused ? `${formatClock(timer.seconds)} · Resume` : "Study timer"}
        </Button>
      </div>

      <div className="continue-milestones">
        <span className="milestone-chip done">
          <CheckCircle2 /> {summary.sections.done}/{summary.sections.total} sections
        </span>
        <span className={`milestone-chip${summary.practical.ok ? " done" : ""}`}>
          <CheckCircle2 /> Practical {summary.practical.ok ? "done" : "pending"}
        </span>
        <span className={`milestone-chip${summary.assessment.ok ? " done" : ""}`}>
          <CheckCircle2 /> Assessment {summary.assessment.ok ? "attempted" : "pending"}
        </span>
        <span className="milestone-chip">
          <Target /> {lesson.assessmentWeek ? `Week ${lesson.assessmentWeek} assessment` : "Daily check"}
        </span>
      </div>
    </section>
  );
}
