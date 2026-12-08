"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, monthGrid, monthLabel, todayKey } from "@/lib/date";
import { useForge } from "@/lib/store";
import { GlassCard } from "@/components/ui";
import { weekDays, weekOfDay } from "@/lib/scheduling";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function StudyCalendar() {
  const calendar = useForge((state) => state.calendar);
  const [anchor, setAnchor] = useState(todayKey());

  const byDate = useMemo(() => new Map(calendar.map((day) => [day.date, day])), [calendar]);
  const cells = useMemo(() => monthGrid(anchor), [anchor]);
  const today = todayKey();

  const shift = (months: number) => {
    const [year, month] = anchor.split("-").map(Number);
    const date = new Date(year, month - 1 + months, 1, 12);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    setAnchor(`${y}-${m}-01`);
  };

  const weeks = useMemo(() => {
    return Array.from({ length: 8 }, (_, index) => {
      const week = index + 1;
      const days = weekDays(week)
        .map((day) => calendar.find((entry) => entry.day === day))
        .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
      const done = days.filter((entry) => entry.status === "completed").length;
      return { week, days, done };
    });
  }, [calendar]);

  const currentWeek = weekOfDay(useForge((state) => state.todayDay));

  return (
    <div className="overview-column">
      <GlassCard className="mini-calendar" soft>
        <div className="calendar-head">
          <strong>{monthLabel(anchor)}</strong>
          <div className="calendar-nav">
            <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => shift(-1)} aria-label="Previous month">
              <ChevronLeft size={15} />
            </button>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => shift(1)} aria-label="Next month">
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        <div className="calendar-grid" role="grid" aria-label={`Study calendar for ${monthLabel(anchor)}`}>
          {WEEKDAY_LABELS.map((label) => (
            <div className="calendar-weekday" key={label} role="columnheader">
              {label.slice(0, 1)}
            </div>
          ))}
          {cells.map((cell) => {
            const entry = byDate.get(cell.date);
            const isToday = cell.date === today;
            const classes = [
              "calendar-cell",
              !cell.inMonth && "outside",
              entry?.status === "completed" && "completed",
              entry && entry.status !== "completed" && "study",
              isToday && "today",
              entry?.status === "missed" && "missed",
            ]
              .filter(Boolean)
              .join(" ");
            const dayNumber = Number(cell.date.slice(-2));
            if (!entry) {
              return (
                <div className={classes} key={cell.date} aria-hidden={!cell.inMonth}>
                  {dayNumber}
                </div>
              );
            }
            return (
              <Link
                key={cell.date}
                href={`/lessons/${entry.day}`}
                className={classes}
                title={`Day ${entry.day}: ${entry.lessonTitle}${entry.status === "completed" ? " (complete)" : entry.status === "missed" ? " (needs rescheduling)" : ""}`}
                aria-label={`Day ${entry.day}, ${entry.lessonTitle}, ${entry.status}`}
              >
                {dayNumber}
                <span className="cell-dot" aria-hidden="true" />
              </Link>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span>
            <i className="legend-dot study" /> Study
          </span>
          <span>
            <i className="legend-dot done" /> Complete
          </span>
          <span>
            <i className="legend-dot today" /> Today
          </span>
          <span>
            <i className="legend-dot missed" /> Missed
          </span>
        </div>
      </GlassCard>

      <GlassCard className="card" soft>
        <div className="card-header" style={{ marginBottom: 10 }}>
          <div>
            <div className="card-title">Eight-week map</div>
            <div className="card-subtitle">Only completed study days count.</div>
          </div>
          <Link href="/roadmap" className="card-link">
            Roadmap
          </Link>
        </div>
        <div className="week-strip">
          {weeks.map((week) => (
            <div className="week-strip-row" key={week.week}>
              <span className="week-strip-label">W{week.week}</span>
              <span className="week-strip-bars">
                {week.days.map((entry) => (
                  <span
                    key={entry.day}
                    className={`week-strip-bar ${
                      entry.status === "completed"
                        ? "done"
                        : entry.status === "current"
                          ? "current"
                          : entry.status === "missed"
                            ? "missed"
                            : ""
                    }`}
                    title={`Day ${entry.day}: ${entry.status}`}
                  />
                ))}
              </span>
              <span className="week-strip-count">
                {week.done}/5
              </span>
            </div>
          ))}
        </div>
        <div className="muted" style={{ marginTop: 10, fontSize: "0.7rem" }}>
          {currentWeek >= 1 && currentWeek <= 8 ? `You are in Week ${currentWeek}.` : "Every week is available to revisit."}
        </div>
      </GlassCard>

      <GlassCard className="card" soft>
        <div className="card-title" style={{ fontSize: "0.86rem" }}>
          Next study dates
        </div>
        <div style={{ marginTop: 9, display: "flex", flexDirection: "column", gap: 7 }}>
          {calendar
            .filter((entry) => entry.status !== "completed" && entry.date >= addDays(today, -1))
            .slice(0, 4)
            .map((entry) => (
              <Link key={entry.day} href={`/lessons/${entry.day}`} className="hstack" style={{ gap: 9 }}>
                <span className="schedule-date" style={{ width: 34, height: 34 }}>
                  <strong style={{ fontSize: "0.76rem" }}>{Number(entry.date.slice(-2))}</strong>
                  <span style={{ fontSize: "0.5rem" }}>{WEEKDAY_LABELS[(new Date(`${entry.date}T12:00:00`).getDay() + 6) % 7]}</span>
                </span>
                <span className="grow" style={{ minWidth: 0 }}>
                  <span className="truncate" style={{ display: "block", fontSize: "0.75rem", color: "var(--text)" }}>
                    Day {entry.day}: {entry.lessonTitle}
                  </span>
                  <span style={{ fontSize: "0.64rem", color: "var(--text-tertiary)" }}>
                    {entry.status === "missed" ? "Missed — reschedule it" : entry.status === "current" ? "Up next" : "Scheduled"}
                  </span>
                </span>
              </Link>
            ))}
        </div>
      </GlassCard>
    </div>
  );
}
