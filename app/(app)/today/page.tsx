"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Code2,
  Coffee,
  Flag,
  Lightbulb,
  ListChecks,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Target,
  Timer,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, Callout, CheckLine, GlassCard, PageHeader, ProgressBar, ProgressRing, StatCard, cn } from "@/components/ui";
import { getLesson } from "@/lib/curriculum";
import { completionSummary, assessmentIdForDay } from "@/lib/stats";
import { formatShort, todayKey, weekdayName, weekdayOf } from "@/lib/date";
import { formatClock, formatMinutes } from "@/lib/format";
import { useForge } from "@/lib/store";

export default function TodayPage() {
  const profile = useForge((state) => state.profile);
  const todayDay = useForge((state) => state.todayDay);
  const calendar = useForge((state) => state.calendar);
  const progress = useForge((state) => state.progress);
  const attempts = useForge((state) => state.attempts);
  const cards = useForge((state) => state.cards);
  const timer = useForge((state) => state.timer);
  const stats = useForge((state) => state.stats);
  const startTimer = useForge((state) => state.startTimer);
  const pauseTimer = useForge((state) => state.pauseTimer);
  const resetTimer = useForge((state) => state.resetTimer);
  const [confirmReset, setConfirmReset] = useState(false);

  const lesson = getLesson(todayDay);
  const record = progress.find((item) => item.day === todayDay);
  const entry = calendar.find((item) => item.day === todayDay);
  const summary = useMemo(() => (lesson ? completionSummary(lesson, record, attempts) : null), [lesson, record, attempts]);
  const dueCards = cards.filter((card) => card.dueDate <= todayKey());
  const readingMinutes = lesson ? lesson.sections.reduce((sum, section) => sum + section.minutes, 0) : 0;
  const timerForToday = timer.active && timer.dayId === todayDay;
  const pausedForToday = !timer.active && timer.dayId === todayDay && timer.seconds > 0;
  const timerSeconds = timer.active || timer.dayId === todayDay ? timer.seconds : 0;

  const readSections = new Set(record?.sections ?? []);
  const nextSection = lesson?.sections.find((section) => !section.optional && !readSections.has(section.id));
  const assessmentId = lesson ? assessmentIdForDay(lesson) : null;
  const assessmentDone = summary?.assessment.ok ?? false;

  const nextAction = !lesson
    ? { label: "Browse lessons", href: "/lessons", icon: <BookOpen size={15} />, copy: "Choose a study day." }
    : nextSection
      ? { label: `Read: ${nextSection.title}`, href: `/lessons/${lesson.day}#${nextSection.id}`, icon: <BookOpen size={15} />, copy: `${nextSection.minutes} minutes · required section` }
      : !summary?.practical.ok
        ? { label: "Complete the practical", href: `/lessons/${lesson.day}#practice`, icon: <Code2 size={15} />, copy: "Run the code, pass the tests or tick the checklist." }
        : !assessmentDone
          ? { label: "Take the assessment", href: `/tests/${assessmentId}`, icon: <ClipboardList size={15} />, copy: "An attempt is required to complete the day." }
          : { label: "Day complete — review or move on", href: "/revision", icon: <RefreshCw size={15} />, copy: "Reinforce today's glossary with a short revision session." };

  const isRestDay = !entry || (entry.status !== "current" && entry.status !== "completed" && entry.date > todayKey());
  const plan = [
    { label: "Read required sections", minutes: readingMinutes, done: summary?.sections.ok ?? false, icon: <BookOpen size={14} /> },
    { label: "Worked examples and checks", minutes: 20, done: (summary?.sections.ok ?? false) && Boolean(record?.readAt), icon: <Lightbulb size={14} /> },
    { label: "Required practical", minutes: 30, done: summary?.practical.ok ?? false, icon: <Code2 size={14} /> },
    { label: "Assessment", minutes: lesson?.assessmentWeek ? 30 : 20, done: assessmentDone, icon: <ClipboardList size={14} /> },
    { label: "Notes and revision", minutes: 15, done: dueCards.length === 0 && (record?.sections.length ?? 0) > 0, icon: <RefreshCw size={14} /> },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={`${weekdayName(weekdayOf(todayKey()))} · ${formatShort(todayKey())}`}
        title={lesson ? `Day ${lesson.day}: ${lesson.title}` : "Today's session"}
        description={
          entry
            ? `Scheduled ${entry.date === todayKey() ? "today" : `for ${formatShort(entry.date)}`}. A focused session is 120 minutes: read, practice, then check your understanding.`
            : "Your 40-day calendar is generated from your start date. Weekends are protected rest days."
        }
        actions={
          <>
            <Link href="/roadmap" className="btn btn-secondary btn-sm"><CalendarDays size={15} /> Roadmap</Link>
            {lesson ? <Link href={`/lessons/${lesson.day}`} className="btn btn-primary btn-sm"><BookOpen size={15} /> Open full lesson</Link> : null}
          </>
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Active study time" value={formatMinutes(stats.minutesStudied)} icon={<Clock3 size={15} />} hint="Recorded by the study timer" />
        <StatCard label="Weekday streak" value={`${stats.currentStreak}`} unit="days" icon={<Flag size={15} />} hint={`Longest: ${stats.longestStreak}`} />
        <StatCard label="Cards due" value={`${dueCards.length}`} icon={<RefreshCw size={15} />} hint="Spaced repetition, weekends shifted" />
        <StatCard label="This day" value={`${summary?.percent ?? 0}`} unit="%" icon={<Target size={15} />} hint="Lesson + practical + assessment" />
      </div>

      <div className="two-column">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <GlassCard className="glass" as="div">
            <div style={{ padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="icon-box violet"><Timer size={17} /></span>
                  <div>
                    <div className="card-title">Focus timer</div>
                    <div className="card-subtitle">Only active, on-screen time is counted. Hiding the tab or five minutes of inactivity pauses it.</div>
                  </div>
                </div>
                <span className={cn("runtime-status", timerForToday ? "ready" : "idle")}>
                  {timer.active
                    ? timerForToday
                      ? "Studying this day"
                      : "Timer running on another day"
                    : pausedForToday
                      ? "Paused"
                      : "Not started"}
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 16, flexWrap: "wrap" }}>
                <div className="stat-value" style={{ fontSize: "2rem", fontVariantNumeric: "tabular-nums" }}>
                  {formatClock(timerSeconds)}
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {timerForToday ? (
                    <Button variant="secondary" icon={<Pause size={15} />} onClick={() => void pauseTimer()}>Pause session</Button>
                  ) : (
                    <Button
                      variant="primary"
                      icon={<Play size={15} />}
                      onClick={() => startTimer(todayDay)}
                      disabled={timer.active}
                    >
                      {timer.active ? "Timer running elsewhere" : pausedForToday ? "Resume study timer" : "Start study timer"}
                    </Button>
                  )}
                  {pausedForToday ? (
                    <Button
                      variant="ghost"
                      icon={<RotateCcw size={14} />}
                      onBlur={() => setConfirmReset(false)}
                      onClick={() => {
                        if (!confirmReset) {
                          setConfirmReset(true);
                          return;
                        }
                        setConfirmReset(false);
                        void resetTimer();
                      }}
                    >
                      {confirmReset ? "Confirm reset" : "Reset timer"}
                    </Button>
                  ) : null}
                  <Link href="/revision" className="btn btn-ghost"><RefreshCw size={14} /> Revision</Link>
                </div>
                {profile ? <span className="muted" style={{ fontSize: "0.72rem" }}>Preferred time: {profile.preferredTime} · {profile.dailyMinutes} min per study day</span> : null}
              </div>

              <div style={{ marginTop: 16 }}>
                <div className="metric-head" style={{ fontSize: "0.7rem" }}>
                  <span>Session plan</span>
                  <strong>{plan.filter((item) => item.done).length}/{plan.length} steps</strong>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 8 }}>
                  {plan.map((item) => (
                    <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: "0.76rem", color: item.done ? "var(--success)" : "var(--text-secondary)" }}>
                      {item.done ? <CheckCircle2 size={14} /> : <span style={{ width: 14, height: 14, border: "1px solid var(--border-strong)", borderRadius: 4, flex: "none" }} />}
                      <span style={{ flex: 1 }}>{item.label}</span>
                      <span className="muted" style={{ fontSize: "0.68rem" }}>{item.minutes} min</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </GlassCard>

          {lesson ? (
            <section className="glass" style={{ padding: 18 }}>
              <div className="week-group-head">
                <Badge tone="violet">Next action</Badge>
                <h3>What to do right now</h3>
              </div>
              <div className="assessment-row ready" style={{ marginTop: 4 }}>
                <span className="assessment-icon">{nextAction.icon}</span>
                <div className="assessment-copy">
                  <strong>{nextAction.label}</strong>
                  <span>{nextAction.copy}</span>
                </div>
                <Link href={nextAction.href} className="btn btn-primary btn-sm">Start <ArrowRight size={13} /></Link>
              </div>
              <div className="checklist" style={{ marginTop: 14 }}>
                <CheckLine done={summary?.sections.ok ?? false}>Read all {summary?.sections.total ?? 0} required sections</CheckLine>
                <CheckLine done={summary?.practical.ok ?? false}>Record the required practical</CheckLine>
                <CheckLine done={assessmentDone}>Submit the {lesson.assessmentWeek ? `Week ${lesson.assessmentWeek}` : lesson.day === 40 ? "final" : "daily"} assessment</CheckLine>
              </div>
            </section>
          ) : null}

          {lesson ? (
            <section className="glass" style={{ padding: 18 }}>
              <div className="week-group-head">
                <Badge tone="violet">Today&apos;s roadmap</Badge>
                <h3>{lesson.sections.length} sections, in order</h3>
                <Badge>{formatMinutes(lesson.minutes)}</Badge>
              </div>
              <div className="week-days">
                {lesson.sections.map((section, index) => {
                  const done = readSections.has(section.id);
                  return (
                    <Link key={section.id} href={`/lessons/${lesson.day}#${section.id}`} className={cn("schedule-row", done && "completed")} style={{ color: "inherit" }}>
                      <span className="schedule-date"><strong>{index + 1}</strong><span>Step</span></span>
                      <span className="schedule-copy">
                        <strong>{section.title}</strong>
                        <span>{section.minutes} min · {section.optional ? "Optional" : "Required"}</span>
                      </span>
                      <span className="schedule-actions">
                        {done ? <CheckCircle2 size={17} style={{ color: "var(--success)" }} /> : <ArrowRight size={15} style={{ color: "var(--text-tertiary)" }} />}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <GlassCard className="glass" as="div">
            <div style={{ padding: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <ProgressRing value={summary?.percent ?? 0} size={104} stroke={8} sublabel="this day" />
              <strong style={{ fontSize: "0.84rem" }}>{summary?.percent === 100 ? "Day complete" : "In progress"}</strong>
              <p className="muted" style={{ fontSize: "0.72rem", textAlign: "center", lineHeight: 1.5 }}>
                Completion is verified from required sections, the practical, and an assessment attempt. Opening a page is not enough.
              </p>
            </div>
          </GlassCard>

          <GlassCard className="glass" as="div">
            <div style={{ padding: 18 }}>
              <div className="eyebrow"><ListChecks size={12} /> By the end of this day</div>
              <ul className="objectives-list" style={{ marginTop: 8 }}>
                {(lesson?.objectives ?? []).map((objective) => (
                  <li key={objective}><CheckCircle2 size={14} /> <span>{objective}</span></li>
                ))}
              </ul>
            </div>
          </GlassCard>

          {entry?.status === "missed" ? (
            <Callout tone="warning" title="This study day is in the past">
              Nothing is marked complete automatically. Continue the day now, or reschedule it from the roadmap. Missed days do not break your weekday streak when you have already completed a run.
              <div style={{ marginTop: 8 }}>
                <Link href="/roadmap" className="btn btn-secondary btn-sm"><CalendarDays size={13} /> Reschedule</Link>
              </div>
            </Callout>
          ) : null}

          {isRestDay && entry?.date !== todayKey() ? (
            <Callout tone="info" title="No session scheduled today">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Coffee size={13} /> Weekends are rest days. Your next study day is Day {todayDay} on {entry ? formatShort(entry.date) : "the roadmap"}.</span>
            </Callout>
          ) : null}

          <GlassCard className="glass" as="div">
            <div style={{ padding: 18 }}>
              <div className="eyebrow"><RefreshCw size={12} /> Revision due</div>
              <div className="revision-stat-row" style={{ marginTop: 4 }}>
                <span>Cards ready now</span>
                <strong>{dueCards.length}</strong>
              </div>
              <div className="revision-stat-row">
                <span>Total cards</span>
                <strong>{cards.length}</strong>
              </div>
              <div className="revision-stat-row">
                <span>Cards reviewed</span>
                <strong>{stats.cardsReviewed}</strong>
              </div>
              <div style={{ marginTop: 10 }}>
                <ProgressBar value={cards.length ? (stats.cardsReviewed / cards.length) * 100 : 0} size="thin" label="Cards reviewed" />
              </div>
              <Link href="/revision" className="btn btn-secondary btn-block btn-sm" style={{ marginTop: 12 }}>
                <RefreshCw size={13} /> Open revision
              </Link>
            </div>
          </GlassCard>

          {stats.weakTopics.length ? (
            <GlassCard className="glass" as="div">
              <div style={{ padding: 18 }}>
                <div className="eyebrow"><Target size={12} /> Weak topics</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 8 }}>
                  {stats.weakTopics.slice(0, 3).map((topic) => (
                    <div key={topic.topic} className="weak-topic-card">
                      <strong>{topic.topic}</strong>
                      <span>{topic.accuracy}% accuracy · {topic.wrong} missed of {topic.attempts}</span>
                    </div>
                  ))}
                </div>
                <Link href="/practice" className="btn btn-ghost btn-block btn-sm" style={{ marginTop: 10 }}>
                  Practice these topics <ArrowRight size={13} />
                </Link>
              </div>
            </GlassCard>
          ) : null}
        </div>
      </div>
    </div>
  );
}
