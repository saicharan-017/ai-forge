"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckSquare,
  ChevronRight,
  Circle,
  Clock3,
  Flag,
  Layers,
  RefreshCw,
  Sparkles,
  Target,
  TriangleAlert,
} from "lucide-react";
import { useForge } from "@/lib/store";
import { getLesson, PROJECTS } from "@/lib/curriculum";
import { nextMilestone } from "@/lib/stats";
import { todayKey, formatShort } from "@/lib/date";
import { Badge, GlassCard, IconBox, ProgressBar, ProgressRing } from "@/components/ui";
import { formatXP } from "@/lib/format";

export function ObjectiveCard() {
  const todayDay = useForge((state) => state.todayDay);
  const progress = useForge((state) => state.progress);
  const lesson = getLesson(todayDay);
  if (!lesson) return null;
  const record = progress.find((item) => item.day === lesson.day);
  const steps = lesson.sections.slice(0, 5);
  const doneCount = steps.filter((section) => record?.sections.includes(section.id)).length;

  return (
    <section className="objective-card" aria-labelledby="objective-title">
      <div className="objective-kicker">
        <Target size={13} /> Today&apos;s objective
      </div>
      <div className="objective-title" id="objective-title">
        {lesson.title}
      </div>
      <div className="objective-steps">
        {steps.map((section) => {
          const done = Boolean(record?.sections.includes(section.id));
          return (
            <div className={`objective-step${done ? " done" : ""}`} key={section.id}>
              {done ? <CheckSquare /> : <Circle />}
              <span>{section.title}</span>
            </div>
          );
        })}
      </div>
      <div className="objective-time">
        <Clock3 size={13} /> {doneCount}/{steps.length} sections · {lesson.minutes} min planned
      </div>
      <Link href={`/lessons/${lesson.day}`} className="btn btn-secondary btn-block btn-sm" style={{ marginTop: 12 }}>
        Open Day {lesson.day}
        <ArrowRight size={14} />
      </Link>
    </section>
  );
}

export function RevisionCard() {
  const cards = useForge((state) => state.cards);
  const today = todayKey();
  const due = cards.filter((card) => card.dueDate <= today);
  const reviewed = cards.filter((card) => card.lastReviewedAt);

  return (
    <GlassCard className="card" soft>
      <div className="card-header" style={{ marginBottom: 10 }}>
        <div>
          <div className="card-title">
            <RefreshCw size={15} /> Smart revision
          </div>
          <div className="card-subtitle">Spaced flashcards from completed days.</div>
        </div>
        <IconBox size="sm" tone="violet">
          <Layers size={15} />
        </IconBox>
      </div>
      <div className="hstack" style={{ justifyContent: "space-between", marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: "1.45rem", fontWeight: 650, letterSpacing: "-0.03em" }}>{due.length}</div>
          <div style={{ fontSize: "0.68rem", color: "var(--text-tertiary)" }}>cards due today</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "1.05rem", fontWeight: 600 }}>{reviewed.length}</div>
          <div style={{ fontSize: "0.68rem", color: "var(--text-tertiary)" }}>reviewed</div>
        </div>
      </div>
      <Link href="/revision" className="btn btn-secondary btn-block btn-sm">
        {due.length ? "Start revision" : "Browse flashcards"}
        <ChevronRight size={14} />
      </Link>
    </GlassCard>
  );
}

export function ProgressCard() {
  const stats = useForge((state) => state.stats);
  return (
    <GlassCard className="ring-card" soft>
      <ProgressRing value={stats.overallPercent} size={88} label={`${stats.overallPercent}%`} sublabel="course" />
      <div className="ring-copy">
        <strong>{stats.level.name}</strong>
        <p>
          {stats.completedDays} of 40 days verified · {formatXP(stats.totalXP)}
        </p>
        <Badge tone={stats.level.next ? "violet" : "success"}>
          {stats.level.next ? `${formatXP(stats.level.toNext)} to next level` : "Highest level reached"}
        </Badge>
        <ProgressBar value={Math.round(stats.level.progress * 100)} size="thin" label="Level progress" />
      </div>
    </GlassCard>
  );
}

export function WeakTopicsCard() {
  const weak = useForge((state) => state.stats.weakTopics);
  return (
    <GlassCard className="card" soft>
      <div className="card-header" style={{ marginBottom: 4 }}>
        <div>
          <div className="card-title">
            <TriangleAlert size={15} /> Weak topics
          </div>
          <div className="card-subtitle">Built from real assessment answers.</div>
        </div>
        <Link href="/analytics" className="card-link">
          Analytics
        </Link>
      </div>
      {weak.length === 0 ? (
        <div className="muted" style={{ padding: "12px 0", fontSize: "0.74rem", lineHeight: 1.55 }}>
          No weak topics yet. Topics appear here after at least two answered questions fall below 70% accuracy.
        </div>
      ) : (
        <div>
          {weak.slice(0, 4).map((topic) => (
            <div className="topic-row" key={topic.topic}>
              <div className="topic-copy">
                <strong>{topic.topic}</strong>
                <span>
                  {topic.wrong} missed of {topic.attempts} answers
                </span>
              </div>
              <div className="topic-meter">
                <strong>{topic.accuracy}%</strong>
                <ProgressBar value={topic.accuracy} tone={topic.accuracy >= 70 ? "success" : "warning"} size="thin" label={topic.topic} />
              </div>
            </div>
          ))}
        </div>
      )}
      <Link href="/practice" className="btn btn-ghost btn-sm" style={{ marginTop: 8, paddingLeft: 0 }}>
        Practice these topics
        <ArrowRight size={13} />
      </Link>
    </GlassCard>
  );
}

export function NextMilestoneCard() {
  const milestones = useForge((state) => state.milestones);
  const next = nextMilestone(PROJECTS, milestones);
  const done = new Set(milestones.filter((item) => item.done).map((item) => item.id));

  if (!next) {
    return (
      <GlassCard className="milestone-card" soft>
        <div className="milestone-project">
          <IconBox size="sm" tone="success">
            <Flag size={15} />
          </IconBox>
          <div className="milestone-project-copy">
            <strong>All milestones complete</strong>
            <span>Every project milestone is checked.</span>
          </div>
        </div>
        <Link href="/projects" className="btn btn-secondary btn-block btn-sm">
          Review your projects
        </Link>
      </GlassCard>
    );
  }

  const projectDone = next.project.milestones.filter((m) => done.has(`${next.project.id}:${m.id}`)).length;

  return (
    <GlassCard className="milestone-card" soft>
      <div className="milestone-project">
        <IconBox size="sm" tone="violet">
          <Flag size={15} />
        </IconBox>
        <div className="milestone-project-copy">
          <strong>{next.project.title}</strong>
          <span>
            Week {next.project.week} · {projectDone}/{next.project.milestones.length} milestones
          </span>
        </div>
      </div>
      <div className="milestone-next">
        <strong>{next.milestone.title}</strong>
        <span>
          {next.milestone.tasks.length} tasks · <CalendarClock size={10} style={{ verticalAlign: "-1px" }} /> next up
        </span>
      </div>
      <Link href={`/projects/${next.project.id}`} className="btn btn-secondary btn-block btn-sm" style={{ marginTop: 10 }}>
        Open project
        <ChevronRight size={14} />
      </Link>
    </GlassCard>
  );
}

export function TodayMetaCard() {
  const todayDay = useForge((state) => state.todayDay);
  const calendar = useForge((state) => state.calendar);
  const entry = calendar.find((item) => item.day === todayDay);
  if (!entry) return null;
  return (
    <GlassCard className="card-sm" soft>
      <div className="hstack" style={{ justifyContent: "space-between" }}>
        <span className="hstack" style={{ gap: 7, fontSize: "0.74rem", color: "var(--text-secondary)" }}>
          <Sparkles size={13} style={{ color: "var(--violet-bright)" }} /> Scheduled
        </span>
        <span style={{ fontSize: "0.74rem", color: "var(--text-tertiary)" }}>{formatShort(entry.date)}</span>
      </div>
    </GlassCard>
  );
}
