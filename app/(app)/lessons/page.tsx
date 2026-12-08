"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle2, Circle, Clock3, Filter, Play } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, PageHeader, ProgressBar, StatCard, cn } from "@/components/ui";
import { LESSONS, WEEKS, lessonsForWeek } from "@/lib/curriculum";
import { useForge } from "@/lib/store";
import { formatShort } from "@/lib/date";
import { completionSummary } from "@/lib/stats";

export default function LessonsPage() {
  const progress = useForge((state) => state.progress);
  const attempts = useForge((state) => state.attempts);
  const calendar = useForge((state) => state.calendar);
  const todayDay = useForge((state) => state.todayDay);
  const [week, setWeek] = useState<number | "all">("all");

  const progressMap = useMemo(() => new Map(progress.map((item) => [item.day, item])), [progress]);
  const dateMap = useMemo(() => new Map(calendar.map((item) => [item.day, item])), [calendar]);
  const visibleWeeks = week === "all" ? WEEKS : WEEKS.filter((item) => item.week === week);
  const completed = LESSONS.filter((lesson) => {
    const record = progressMap.get(lesson.day);
    const summary = completionSummary(lesson, record, attempts);
    return summary.sections.ok && summary.practical.ok && summary.assessment.ok;
  }).length;

  return (
    <div>
      <PageHeader
        eyebrow="Curriculum"
        title="40 days of applied learning"
        description="Every day has a full lesson, a runnable practical or worksheet, and an assessment. Open the next incomplete day, or revisit any concept."
        actions={
          <Link href={`/lessons/${todayDay}`} className="btn btn-primary">
            <Play size={15} /> Continue Day {todayDay}
          </Link>
        }
      />

      <div className="grid-3" style={{ marginBottom: 18 }}>
        <StatCard label="Days complete" value={`${completed}/40`} icon={<CheckCircle2 size={15} />} hint="Lesson + practical + assessment" />
        <StatCard label="Weeks complete" value={`${useForge.getState().stats.weeksComplete}/8`} icon={<CalendarDays size={15} />} hint="All five weekdays verified" />
        <StatCard label="Study time" value={useForge.getState().stats.hoursStudied} unit=" hr" icon={<Clock3 size={15} />} hint="From active study timers only" />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        <span className="eyebrow" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <Filter size={12} /> Filter
        </span>
        <Button size="sm" variant={week === "all" ? "primary" : "ghost"} onClick={() => setWeek("all")}>
          All weeks
        </Button>
        {WEEKS.map((item) => (
          <Button key={item.week} size="sm" variant={week === item.week ? "primary" : "ghost"} onClick={() => setWeek(item.week)}>
            W{item.week}
          </Button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {visibleWeeks.map((meta) => {
          const days = lessonsForWeek(meta.week);
          const done = days.filter((lesson) => {
            const summary = completionSummary(lesson, progressMap.get(lesson.day), attempts);
            return summary.sections.ok && summary.practical.ok && summary.assessment.ok;
          }).length;
          return (
            <section className="glass" key={meta.week} style={{ padding: 18 }}>
              <div className="week-group-head">
                <Badge tone="violet">Week {meta.week}</Badge>
                <h3>{meta.title}</h3>
                <Badge tone={done === 5 ? "success" : "default"}>{done}/5 complete</Badge>
              </div>
              <p className="muted" style={{ fontSize: "0.76rem", marginBottom: 12 }}>{meta.summary}</p>
              <div className="week-days">
                {days.map((lesson) => {
                  const record = progressMap.get(lesson.day);
                  const summary = completionSummary(lesson, record, attempts);
                  const isComplete = summary.sections.ok && summary.practical.ok && summary.assessment.ok;
                  const entry = dateMap.get(lesson.day);
                  const isCurrent = lesson.day === todayDay;
                  const missed = entry?.status === "missed";
                  const pct = Math.round((summary.sections.done / Math.max(1, summary.sections.total)) * 100);
                  return (
                    <Link
                      key={lesson.day}
                      href={`/lessons/${lesson.day}`}
                      className={cn("schedule-row", isComplete && "completed", isCurrent && "current", missed && "missed")}
                      style={{ color: "inherit" }}
                    >
                      <span className="schedule-date">
                        <strong>{lesson.day}</strong>
                        <span>Day</span>
                      </span>
                      <span className="schedule-copy">
                        <strong>{lesson.title}</strong>
                        <span>
                          {entry ? formatShort(entry.date) : `Week ${lesson.week}`} · {lesson.minutes} min · {lesson.sections.length} sections
                          {lesson.assessmentWeek ? ` · Week ${lesson.assessmentWeek} assessment` : ""}
                        </span>
                      </span>
                      <span style={{ minWidth: 74, display: "flex", flexDirection: "column", gap: 4 }}>
                        <ProgressBar value={pct} size="thin" label={`Day ${lesson.day} reading progress`} />
                        <span style={{ fontSize: "0.62rem", color: "var(--text-tertiary)" }}>{summary.sections.done}/{summary.sections.total} read</span>
                      </span>
                      <span className="schedule-actions">
                        {isComplete ? <CheckCircle2 size={17} style={{ color: "var(--success)" }} /> : <Circle size={17} style={{ color: "var(--text-tertiary)" }} />}
                        <ArrowRight size={15} style={{ color: "var(--text-tertiary)" }} />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
