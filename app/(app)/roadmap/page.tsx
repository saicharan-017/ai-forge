"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock3,
  Flag,
  RotateCcw,
  Save,
  Settings2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, Callout, ConfirmDialog, GlassCard, PageHeader, StatCard, cn } from "@/components/ui";
import { useForge } from "@/lib/store";
import { effectiveSchedule, generateSchedule, validationForReschedule, weekDays } from "@/lib/scheduling";
import { addDays, formatLong, formatShort, monthGrid, monthLabel, todayKey, weekdayName } from "@/lib/date";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function RoadmapPage() {
  const profile = useForge((state) => state.profile);
  const calendar = useForge((state) => state.calendar);
  const overrides = useForge((state) => state.overrides);
  const todayDay = useForge((state) => state.todayDay);
  const stats = useForge((state) => state.stats);
  const setOverride = useForge((state) => state.setOverride);
  const removeOverride = useForge((state) => state.removeOverride);
  const updateStartDate = useForge((state) => state.updateStartDate);

  const [anchor, setAnchor] = useState(todayKey());
  const [selectedDay, setSelectedDay] = useState(todayDay);
  const [newDate, setNewDate] = useState(calendar.find((entry) => entry.day === todayDay)?.date ?? todayKey());
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [startDraft, setStartDraft] = useState(profile?.startDate ?? todayKey());
  const [confirmStart, setConfirmStart] = useState(false);

  const schedule = useMemo(() => (profile ? effectiveSchedule(profile, overrides) : []), [profile, overrides]);
  const byDate = useMemo(() => new Map(calendar.map((entry) => [entry.date, entry])), [calendar]);
  const cells = useMemo(() => monthGrid(anchor), [anchor]);
  const selected = calendar.find((entry) => entry.day === selectedDay);
  const selectedOverride = overrides.find((item) => item.day === selectedDay);

  const shift = (months: number) => {
    const [year, month] = anchor.split("-").map(Number);
    const date = new Date(year, month - 1 + months, 1, 12);
    setAnchor(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`);
  };

  const pick = (day: number) => {
    const entry = calendar.find((item) => item.day === day);
    setSelectedDay(day);
    setNewDate(entry?.date ?? todayKey());
    setReason(overrides.find((item) => item.day === day)?.reason ?? "");
    setError(null);
  };

  const applyReschedule = async () => {
    if (!profile || !selected) return;
    const validation = validationForReschedule(selected.day, newDate, profile, schedule);
    if (validation) {
      setError(validation);
      return;
    }
    setError(null);
    await setOverride(selected.day, newDate, reason.trim() || undefined);
    setAnchor(newDate.slice(0, 7) + "-01");
  };

  const restore = async () => {
    await removeOverride(selectedDay);
    if (profile) {
      const original = generateSchedule(profile.startDate, profile.studyWeekdays).find((entry) => entry.day === selectedDay);
      if (original) {
        setNewDate(original.date);
        setAnchor(original.date.slice(0, 7) + "-01");
      }
    }
    setError(null);
  };

  const missed = calendar.filter((entry) => entry.status === "missed");
  const weeks = Array.from({ length: 8 }, (_, index) => {
    const week = index + 1;
    const days = weekDays(week)
      .map((day) => calendar.find((entry) => entry.day === day))
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    return { week, days, done: days.filter((entry) => entry.status === "completed").length };
  });

  return (
    <div>
      <PageHeader
        eyebrow="My roadmap"
        title="40 study days, built around your real week"
        description="Monday to Friday are study days and weekends are rest days. If life interrupts, reschedule a day instead of letting the roadmap drift. Completion is never marked automatically."
        actions={
          <Link href="/today" className="btn btn-primary btn-sm"><Flag size={15} /> Today&apos;s session</Link>
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Study days complete" value={`${stats.completedDays}`} unit="/ 40" icon={<CheckCircle2 size={15} />} hint={`${stats.overallPercent}% verified`} />
        <StatCard label="Current streak" value={`${stats.currentStreak}`} unit="days" icon={<Flag size={15} />} hint={`Longest: ${stats.longestStreak} weekdays`} />
        <StatCard label="Missed days" value={`${missed.length}`} icon={<Clock3 size={15} />} hint="Past, incomplete, not completed" />
        <StatCard label="Rescheduled" value={`${overrides.length}`} icon={<CalendarDays size={15} />} hint="Custom study dates" />
      </div>

      {!profile ? null : (
        <div className="roadmap-layout">
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <GlassCard className="month-card" as="div">
              <div className="calendar-head">
                <strong>{monthLabel(anchor)}</strong>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Button size="sm" variant="ghost" onClick={() => setAnchor(todayKey())}>Today</Button>
                  <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => shift(-1)} aria-label="Previous month">
                    <ChevronLeft size={15} />
                  </button>
                  <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => shift(1)} aria-label="Next month">
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>

              <div className="month-grid" style={{ marginTop: 12 }} role="grid" aria-label={`Study calendar for ${monthLabel(anchor)}`}>
                {WEEKDAY_LABELS.map((label) => (
                  <div className="month-weekday" key={label} role="columnheader">{label}</div>
                ))}
                {cells.map((cell) => {
                  const entry = byDate.get(cell.date);
                  const classes = cn(
                    "month-cell",
                    !cell.inMonth && "outside",
                    entry?.status === "current" && "today",
                    entry?.status === "completed" && "completed",
                    entry?.status === "missed" && "missed",
                    cell.date === todayKey() && "today",
                    entry?.day === selectedDay && "selected",
                  );
                  return (
                    <button
                      key={cell.date}
                      type="button"
                      className={classes}
                      onClick={() => (entry ? pick(entry.day) : undefined)}
                      disabled={!entry}
                      aria-label={entry ? `Day ${entry.day}, ${entry.lessonTitle}, ${entry.status}` : cell.date}
                      aria-pressed={entry?.day === selectedDay}
                    >
                      <span className="month-day-number">{Number(cell.date.slice(-2))}</span>
                      {entry ? (
                        <>
                          <span className="month-day-chip">D{entry.day}</span>
                          <span className="month-lesson">{entry.lessonTitle}</span>
                        </>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="calendar-legend" style={{ marginTop: 12 }}>
                <span><i className="legend-dot study" /> Study day</span>
                <span><i className="legend-dot done" /> Complete</span>
                <span><i className="legend-dot today" /> Today / next</span>
                <span><i className="legend-dot missed" /> Missed</span>
              </div>
            </GlassCard>

            <section className="glass" style={{ padding: 18 }}>
              <div className="week-group-head">
                <Badge tone="violet">Eight weeks</Badge>
                <h3>Every study day, grouped by week</h3>
                <Badge>{stats.weeksComplete}/8 weeks complete</Badge>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {weeks.map((week) => (
                  <div className="week-group" key={week.week}>
                    <div className="week-group-head">
                      <Badge tone={week.done === 5 ? "success" : "default"}>Week {week.week}</Badge>
                      <h3>{week.done}/5 complete</h3>
                    </div>
                    <div className="week-days">
                      {week.days.map((entry) => (
                        <div key={entry.day} className={cn("schedule-row", entry.status === "completed" && "completed", entry.status === "current" && "current", entry.status === "missed" && "missed")}>
                          <span className="schedule-date">
                            <strong>{Number(entry.date.slice(-2))}</strong>
                            <span>{WEEKDAY_LABELS[(new Date(`${entry.date}T12:00:00`).getDay() + 6) % 7]}</span>
                          </span>
                          <span className="schedule-copy">
                            <strong>{entry.lessonTitle}</strong>
                            <span>
                              Day {entry.day} · {formatShort(entry.date)} · {entry.status === "completed" ? "Complete" : entry.status === "missed" ? "Missed — reschedule" : entry.status === "current" ? "Current focus" : "Upcoming"}
                            </span>
                          </span>
                          <span className="schedule-actions">
                            {entry.status === "completed" ? <CheckCircle2 size={16} style={{ color: "var(--success)" }} /> : <Circle size={15} style={{ color: "var(--text-tertiary)" }} />}
                            <Button size="sm" variant="ghost" onClick={() => pick(entry.day)}>Manage</Button>
                            <Link href={`/lessons/${entry.day}`} className="btn btn-ghost btn-icon btn-sm" aria-label={`Open Day ${entry.day}`}>
                              <ArrowRight size={14} />
                            </Link>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <GlassCard className="glass" as="div">
              <div style={{ padding: 18 }}>
                <div className="eyebrow"><CalendarDays size={12} /> Reschedule a study day</div>
                {selected ? (
                  <>
                    <h3 style={{ fontSize: "0.92rem", marginTop: 8 }}>Day {selected.day}: {selected.lessonTitle}</h3>
                    <p className="muted" style={{ fontSize: "0.73rem", marginTop: 3 }}>
                      Currently {formatLong(selected.date)} · {selected.status === "completed" ? "Complete" : selected.status === "missed" ? "Missed" : selected.status === "current" ? "Current focus" : "Upcoming"}
                    </p>
                    <label className="field-label" style={{ marginTop: 12 }} htmlFor="reschedule-date">New study date</label>
                    <input
                      id="reschedule-date"
                      type="date"
                      className="answer-input"
                      value={newDate}
                      onChange={(event) => {
                        setNewDate(event.target.value);
                        setError(null);
                      }}
                    />
                    <label className="field-label" style={{ marginTop: 10 }} htmlFor="reschedule-reason">Reason (optional)</label>
                    <input
                      id="reschedule-reason"
                      className="answer-input"
                      value={reason}
                      placeholder="Work travel, sick day, family commitment"
                      onChange={(event) => setReason(event.target.value)}
                    />
                    {error ? <p className="question-hint" style={{ color: "var(--error)" }}>{error}</p> : null}
                    <div style={{ display: "flex", gap: 7, marginTop: 10, flexWrap: "wrap" }}>
                      <Button variant="primary" size="sm" icon={<Save size={13} />} onClick={() => void applyReschedule()}>Save new date</Button>
                      {selectedOverride ? <Button variant="ghost" size="sm" icon={<RotateCcw size={13} />} onClick={() => void restore()}>Restore original</Button> : null}
                    </div>
                    <div className="reschedule-note">
                      Weekends are protected. A new date must be one of your study weekdays and cannot clash with another study day. Rescheduling never marks anything complete.
                    </div>
                    <Link href={`/lessons/${selected.day}`} className="btn btn-secondary btn-block btn-sm" style={{ marginTop: 10 }}>
                      Open Day {selected.day} <ArrowRight size={13} />
                    </Link>
                  </>
                ) : (
                  <p className="muted" style={{ fontSize: "0.78rem", marginTop: 6 }}>Pick a study day on the calendar.</p>
                )}
              </div>
            </GlassCard>

            {missed.length ? (
              <Callout tone="warning" title={`${missed.length} missed study day${missed.length === 1 ? "" : "s"}`}>
                Nothing is auto-completed. Choose the day you missed and set a realistic new date, or continue from today and leave the past day as history.
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                  {missed.slice(0, 3).map((entry) => (
                    <button key={entry.day} type="button" className="btn btn-ghost btn-sm" style={{ justifyContent: "space-between" }} onClick={() => pick(entry.day)}>
                      <span>Day {entry.day} · {formatShort(entry.date)}</span>
                      <ArrowRight size={13} />
                    </button>
                  ))}
                </div>
              </Callout>
            ) : null}

            <GlassCard className="glass" as="div">
              <div style={{ padding: 18 }}>
                <div className="eyebrow"><Settings2 size={12} /> Start date</div>
                <p className="muted" style={{ fontSize: "0.72rem", marginTop: 5, lineHeight: 1.55 }}>
                  Changing the start date regenerates all 40 study dates and clears custom reschedules. It never removes learning progress.
                </p>
                <label className="field-label" style={{ marginTop: 10 }} htmlFor="start-date">Start date</label>
                <input id="start-date" type="date" className="answer-input" value={startDraft} onChange={(event) => setStartDraft(event.target.value)} />
                <Button
                  variant="secondary"
                  size="sm"
                  style={{ marginTop: 9 }}
                  disabled={!startDraft || startDraft === profile.startDate}
                  onClick={() => setConfirmStart(true)}
                >
                  Regenerate calendar
                </Button>
                <div className="reschedule-note">
                  Current plan: {weekdayName(new Date(`${profile.startDate}T12:00:00`).getDay() === 0 ? 7 : new Date(`${profile.startDate}T12:00:00`).getDay())} start · {profile.studyWeekdays.length} study days per week · weekends rest.
                </div>
              </div>
            </GlassCard>

            <GlassCard className="glass" as="div">
              <div style={{ padding: 18 }}>
                <div className="eyebrow"><ArrowLeft size={12} /> Quick links</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 9 }}>
                  <Link href="/tests" className="btn btn-ghost btn-block btn-sm">Assessment schedule</Link>
                  <Link href="/projects" className="btn btn-ghost btn-block btn-sm">Project milestones</Link>
                  <Link href="/analytics" className="btn btn-ghost btn-block btn-sm">Weekly performance</Link>
                </div>
              </div>
            </GlassCard>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={confirmStart}
        onClose={() => setConfirmStart(false)}
        onConfirm={() => {
          void updateStartDate(startDraft);
          setAnchor(addDays(startDraft, 0).slice(0, 7) + "-01");
        }}
        title="Regenerate the 40-day calendar?"
        description="All study dates are recalculated from the new start date and any custom reschedules are cleared. Your lessons, practicals, notes, and assessment attempts stay intact."
        confirmLabel="Regenerate calendar"
        tone="primary"
      />
    </div>
  );
}
