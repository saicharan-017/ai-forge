"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  History,
  Play,
  RotateCcw,
  Target,
  Trophy,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, PageHeader, ProgressBar, StatCard, cn } from "@/components/ui";
import { LESSONS } from "@/lib/curriculum";
import { buildAllAssessments } from "@/lib/curriculum/assessments";
import { useForge } from "@/lib/store";
import { formatShort } from "@/lib/date";

type Filter = "all" | "daily" | "weekly" | "final";

export default function TestsPage() {
  const attempts = useForge((state) => state.attempts);
  const todayDay = useForge((state) => state.todayDay);
  const [filter, setFilter] = useState<Filter>("all");

  const assessments = useMemo(() => buildAllAssessments(LESSONS), []);

  const bestByAssessment = useMemo(() => {
    const map = new Map<string, number>();
    for (const attempt of attempts) {
      map.set(attempt.assessmentId, Math.max(map.get(attempt.assessmentId) ?? 0, attempt.percent));
    }
    return map;
  }, [attempts]);

  const visible = assessments.filter((assessment) => filter === "all" || assessment.kind === filter);
  const attempted = assessments.filter((assessment) => bestByAssessment.has(assessment.id)).length;
  const passed = assessments.filter((assessment) => (bestByAssessment.get(assessment.id) ?? 0) >= 70).length;
  const average = attempts.length
    ? Math.round(attempts.reduce((sum, attempt) => sum + attempt.percent, 0) / attempts.length)
    : null;
  const recommended = assessments.find((assessment) => !(bestByAssessment.get(assessment.id) ?? 0)) ?? assessments[0];

  const groups: { key: Filter; label: string; description: string; items: typeof assessments }[] = [
    { key: "daily", label: "Daily knowledge checks", description: "One short check per study day. An attempt is required to complete the day.", items: visible.filter((a) => a.kind === "daily") },
    { key: "weekly", label: "Weekly assessments", description: "Concepts, code, debugging, and product scenarios from the full week.", items: visible.filter((a) => a.kind === "weekly") },
    { key: "final", label: "Final comprehensive assessment", description: "Covers all eight weeks. Complete it after Day 40.", items: visible.filter((a) => a.kind === "final") },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Assessments"
        title="Check what you can actually do"
        description="Daily checks, weekly assessments, and a final comprehensive exam. Objective answers are graded instantly; written answers use a model answer and rubric. Every attempt is stored locally."
        actions={
          <Link href={`/tests/${recommended.id}`} className="btn btn-primary">
            <Play size={15} /> {bestByAssessment.get(recommended.id) ? "Retake recommendation" : "Recommended next"}
          </Link>
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Assessments attempted" value={`${attempted}`} unit={`/ ${assessments.length}`} icon={<ClipboardList size={15} />} hint="At least one submitted attempt" />
        <StatCard label="Passed at 70%" value={`${passed}`} icon={<CheckCircle2 size={15} />} hint="Best attempt counts" />
        <StatCard label="Total attempts" value={`${attempts.length}`} icon={<History size={15} />} hint="Retries are unlimited" />
        <StatCard label="Average score" value={average === null ? "—" : `${average}`} unit={average === null ? undefined : "%"} icon={<Target size={15} />} hint="Across every submitted attempt" />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap", marginBottom: 18 }}>
        <span className="eyebrow">Filter</span>
        {(["all", "daily", "weekly", "final"] as Filter[]).map((value) => (
          <Button key={value} size="sm" variant={filter === value ? "primary" : "ghost"} onClick={() => setFilter(value)}>
            {value === "all" ? "All" : value === "daily" ? "Daily" : value === "weekly" ? "Weekly" : "Final"}
          </Button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {groups.map((group) => {
          if (group.items.length === 0) return null;
          return (
            <section className="glass" key={group.key} style={{ padding: 18 }}>
              <div className="week-group-head">
                <Badge tone="violet">{group.key === "daily" ? "Daily" : group.key === "weekly" ? "Weekly" : "Final"}</Badge>
                <h3>{group.label}</h3>
                <Badge>{group.items.length}</Badge>
              </div>
              <p className="muted" style={{ fontSize: "0.76rem", marginBottom: 12 }}>{group.description}</p>
              <div className="assessment-list">
                {group.items.map((assessment) => {
                  const best = bestByAssessment.get(assessment.id);
                  const isPassed = (best ?? 0) >= assessment.targetScore;
                  const isCurrent = assessment.day === todayDay || Boolean(assessment.week && Math.ceil(todayDay / 5) === assessment.week);
                  return (
                    <Link
                      key={assessment.id}
                      href={`/tests/${assessment.id}`}
                      className={cn("assessment-row", isPassed && "passed", isCurrent && !isPassed && "ready")}
                      style={{ color: "inherit" }}
                    >
                      <span className="assessment-icon">
                        {assessment.kind === "final" ? <Trophy size={17} /> : assessment.kind === "weekly" ? <CalendarDays size={17} /> : <ClipboardList size={17} />}
                      </span>
                      <div className="assessment-copy">
                        <strong>{assessment.title}</strong>
                        <span>
                          {assessment.questions.length} questions · {assessment.minutes} min · target {assessment.targetScore}%
                          {assessment.codingTask ? " · includes a hands-on task" : ""}
                          {isCurrent ? " · recommended now" : ""}
                        </span>
                      </div>
                      <div className="assessment-score">
                        {best === undefined ? (
                          <>
                            <strong className="fail">New</strong>
                            <span>Not attempted</span>
                          </>
                        ) : (
                          <>
                            <strong className={isPassed ? "pass" : "fail"}>{best}%</strong>
                            <span>{isPassed ? "Passed" : "Retry"}</span>
                          </>
                        )}
                      </div>
                      <span style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-tertiary)" }}>
                        {best !== undefined ? <RotateCcw size={14} /> : <ArrowRight size={15} />}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <section className="glass" style={{ padding: 18, marginTop: 18 }}>
        <div className="week-group-head">
          <Badge tone="violet"><History size={11} /> History</Badge>
          <h3>Recent attempts</h3>
          <Link href="/analytics" className="card-link" style={{ marginLeft: "auto" }}>Analytics</Link>
        </div>
        {attempts.length === 0 ? (
          <p className="muted" style={{ fontSize: "0.78rem", padding: "8px 0" }}>
            No submissions yet. Start with the recommended assessment above, or finish today&apos;s lesson first.
          </p>
        ) : (
          <div className="assessment-list">
            {[...attempts]
              .sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1))
              .slice(0, 10)
              .map((attempt) => (
                <Link key={attempt.id} href={`/tests/${attempt.assessmentId}`} className={cn("assessment-row", attempt.passed && "passed")} style={{ color: "inherit" }}>
                  <span className="assessment-icon">{attempt.passed ? <CheckCircle2 size={17} /> : <RotateCcw size={17} />}</span>
                  <div className="assessment-copy">
                    <strong>
                      {attempt.kind === "final" ? "Final assessment" : attempt.kind === "weekly" ? `Week ${attempt.week} assessment` : `Day ${attempt.day} knowledge check`}
                    </strong>
                    <span>{formatShort(attempt.submittedAt.slice(0, 10))} · {attempt.score}/{attempt.maxScore} marks · {Math.max(1, Math.round(attempt.durationSeconds / 60))} min</span>
                  </div>
                  <div style={{ minWidth: 90 }}>
                    <ProgressBar value={attempt.percent} tone={attempt.passed ? "success" : "warning"} size="thin" label={`${attempt.percent}%`} />
                  </div>
                  <div className="assessment-score">
                    <strong className={attempt.passed ? "pass" : "fail"}>{attempt.percent}%</strong>
                    <span>{attempt.passed ? "Pass" : "Retry"}</span>
                  </div>
                </Link>
              ))}
          </div>
        )}
      </section>

      <div className="callout info" style={{ marginTop: 18 }}>
        <BookOpen size={16} />
        <div className="callout-copy">
          <strong>How completion relates to scores</strong>
          <div>
            A day is marked complete when you submit the required assessment attempt — even below 70%. Passing at 70% unlocks the assessment XP. You can retry any assessment; your best score stays visible.
          </div>
        </div>
      </div>
    </div>
  );
}
