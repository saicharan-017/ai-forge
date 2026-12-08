"use client";

import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock3,
  Code2,
  FolderKanban,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge, Callout, GlassCard, PageHeader, ProgressBar, StatCard, cn } from "@/components/ui";
import { StudyMinutesChart, WeeklyScoreChart } from "@/components/dashboard/Charts";
import { formatMinutes } from "@/lib/format";
import { formatShort } from "@/lib/date";
import { PROJECTS } from "@/lib/curriculum";
import { useForge } from "@/lib/store";
import { LEVELS, XP_LABELS } from "@/lib/xp";

const XP_KIND_LABELS: Record<string, string> = {
  lesson: "Lessons",
  practice: "Practice answers",
  coding: "Coding challenges",
  "daily-quiz": "Daily assessments",
  "weekly-assessment": "Weekly assessments",
  project: "Project milestones",
  achievement: "Achievements",
};

function ReadinessTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: { label: string; readiness: number } }> }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="forge-tooltip">
      <strong>{item.label}</strong>
      <span>{item.readiness}% readiness</span>
    </div>
  );
}

export default function AnalyticsPage() {
  const stats = useForge((state) => state.stats);
  const attempts = useForge((state) => state.attempts);
  const submissions = useForge((state) => state.submissions);
  const sessions = useForge((state) => state.sessions);
  const milestones = useForge((state) => state.milestones);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const skillData = stats.skills.map((skill) => ({ label: skill.label, readiness: skill.readiness }));
  const xpEntries = useMemo(
    () => Object.entries(stats.xpByKind).sort((a, b) => b[1] - a[1]),
    [stats.xpByKind],
  );
  const xpTotal = xpEntries.reduce((sum, [, value]) => sum + value, 0);
  const doneMilestones = milestones.filter((item) => item.done).length;
  const totalMilestones = PROJECTS.reduce((sum, project) => sum + project.milestones.length, 0);
  const sessionsCount = sessions.length;
  const avgSession = sessionsCount ? Math.round(stats.minutesStudied / sessionsCount) : 0;
  const passedSubmissions = submissions.filter((item) => item.passed).length;
  const recent = [...attempts].sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1)).slice(0, 8);

  return (
    <div>
      <PageHeader
        eyebrow="Analytics"
        title="Evidence, not vanity metrics"
        description="Every number here comes from something you actually did: a timer you ran, a section you completed, a question you answered, or a milestone you marked. Nothing is estimated for you."
        actions={
          <Link href="/tests" className="btn btn-secondary btn-sm"><Target size={14} /> Assessments</Link>
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Course completion" value={`${stats.overallPercent}`} unit="%" icon={<CheckCircle2 size={15} />} hint={`${stats.completedDays} of 40 study days verified`} />
        <StatCard label="Assessment average" value={stats.averageScore === null ? "—" : `${stats.averageScore}`} unit={stats.averageScore === null ? undefined : "%"} icon={<BarChart3 size={15} />} hint={`${attempts.length} submitted attempts`} />
        <StatCard label="Active study time" value={formatMinutes(stats.minutesStudied)} icon={<Clock3 size={15} />} hint={`${sessionsCount} timer sessions · ${avgSession} min average`} />
        <StatCard label="Coding passes" value={`${passedSubmissions}`} icon={<Code2 size={15} />} hint={`${stats.codingAttempts} saved submissions`} />
      </div>

      <div className="grid-2" style={{ marginBottom: 18 }}>
        <StudyMinutesChart />
        <WeeklyScoreChart />
      </div>

      <div className="two-column" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <section className="glass" style={{ padding: 18 }}>
            <div className="week-group-head">
              <Badge tone="violet"><TrendingUp size={11} /> Skill readiness</Badge>
              <h3>Content coverage and graded accuracy</h3>
            </div>
            <p className="muted" style={{ fontSize: "0.74rem", marginBottom: 8 }}>
              Readiness blends lesson coverage (35%) with accuracy on graded questions (65%). Open-ended answers are never scored.
            </p>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {stats.skills.map((skill) => (
                <div className="skill-row" key={skill.domain}>
                  <span>{skill.label}</span>
                  <ProgressBar value={skill.readiness} size="thin" label={`${skill.label} readiness`} />
                  <div className="skill-stat">
                    <strong>{skill.readiness}%</strong>
                    <span>{skill.accuracy === null ? "no answers" : `${Math.round(skill.accuracy * 100)}% acc`}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass" style={{ padding: 18 }}>
            <div className="week-group-head">
              <Badge tone="violet"><BarChart3 size={11} /> Domain readiness</Badge>
              <h3>Where the foundation is strongest</h3>
            </div>
            <div className="chart-wrap" style={{ minHeight: 220 }}>
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={skillData} margin={{ top: 8, right: 6, left: -26, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} interval={0} tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tickLine={false} axisLine={false} width={36} />
                    <Tooltip content={<ReadinessTooltip />} cursor={{ fill: "rgba(139,92,246,0.08)" }} />
                    <Bar dataKey="readiness" radius={[5, 5, 0, 0]} maxBarSize={30}>
                      {skillData.map((entry, index) => (
                        <Cell key={index} fill={entry.readiness >= 70 ? "#8b5cf6" : entry.readiness >= 35 ? "#a78bfa" : "rgba(167,139,250,0.35)"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="skeleton" style={{ height: 200, borderRadius: 10 }} />
              )}
            </div>
          </section>

          <section className="glass" style={{ padding: 18 }}>
            <div className="week-group-head">
              <Badge tone="violet"><Target size={11} /> Weekly assessments</Badge>
              <h3>Latest score and attempt count</h3>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Latest score</th>
                  <th>Attempts</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.weeklyByWeek.map((week) => (
                  <tr key={week.week}>
                    <td><strong>Week {week.week}</strong></td>
                    <td>{week.percent === null ? "—" : `${week.percent}%`}</td>
                    <td>{week.attempts}</td>
                    <td>
                      {week.percent === null ? (
                        <Badge>Not attempted</Badge>
                      ) : week.percent >= 70 ? (
                        <Badge tone="success">Passed</Badge>
                      ) : (
                        <Badge tone="warning">Retry</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <GlassCard className="glass" as="div">
            <div style={{ padding: 18 }}>
              <div className="eyebrow"><Trophy size={12} /> Level progress</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 8 }}>
                <strong style={{ fontSize: "1rem" }}>{stats.level.name}</strong>
                <Badge tone="violet">{stats.totalXP} XP</Badge>
              </div>
              <div style={{ marginTop: 10 }}>
                <ProgressBar value={Math.round(stats.level.progress * 100)} size="thick" label="Level progress" />
              </div>
              <p className="muted" style={{ fontSize: "0.7rem", marginTop: 6 }}>
                {stats.level.next ? `${stats.level.toNext} XP to ${stats.level.next.name}` : "Highest level reached"}
              </p>
              <div className="level-path">
                {LEVELS.map((level, index) => (
                  <span key={level.name} className={cn("level-pill", index === stats.level.index && "current")}>{level.name}</span>
                ))}
              </div>
            </div>
          </GlassCard>

          {stats.weakTopics.length ? (
            <section className="glass" style={{ padding: 18 }}>
              <div className="week-group-head">
                <Badge tone="warning"><Target size={11} /> Weak topics</Badge>
                <h3>Practice these next</h3>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {stats.weakTopics.map((topic) => (
                  <div key={topic.topic} className="weak-topic-card">
                    <strong>{topic.topic}</strong>
                    <span>{topic.accuracy}% accuracy · {topic.wrong} missed of {topic.attempts}</span>
                  </div>
                ))}
              </div>
              <Link href="/practice" className="btn btn-secondary btn-block btn-sm" style={{ marginTop: 10 }}>
                Open practice drills <ArrowRight size={12} />
              </Link>
            </section>
          ) : (
            <Callout tone="success" title="No weak topics right now">
              Once you have at least two graded answers on a topic, topics below 70% accuracy appear here with a direct route to practice.
            </Callout>
          )}

          <section className="glass" style={{ padding: 18 }}>
            <div className="week-group-head">
              <Badge tone="violet"><FolderKanban size={11} /> Projects</Badge>
              <h3>Build progress</h3>
            </div>
            <div className="revision-stat-row">
              <span>Milestones complete</span>
              <strong>{doneMilestones}/{totalMilestones}</strong>
            </div>
            <div className="revision-stat-row">
              <span>Projects started</span>
              <strong>{PROJECTS.filter((project) => project.milestones.some((milestone) => milestones.some((item) => item.id === `${project.id}:${milestone.id}` && item.done))).length}/{PROJECTS.length}</strong>
            </div>
            <div style={{ marginTop: 9 }}>
              <ProgressBar value={Math.round((doneMilestones / Math.max(1, totalMilestones)) * 100)} size="thin" label="Milestone progress" />
            </div>
            <Link href="/projects" className="btn btn-secondary btn-block btn-sm" style={{ marginTop: 10 }}>
              Open projects <ArrowRight size={12} />
            </Link>
          </section>

          <section className="glass" style={{ padding: 18 }}>
            <div className="week-group-head">
              <Badge tone="violet"><BookOpen size={11} /> XP sources</Badge>
              <h3>How the total was earned</h3>
            </div>
            {xpEntries.length === 0 ? (
              <p className="muted" style={{ fontSize: "0.74rem", marginTop: 8 }}>No XP yet. Complete a lesson section, practical, or assessment to start the ledger.</p>
            ) : (
              <div className="xp-breakdown" style={{ marginTop: 4 }}>
                {xpEntries.map(([kind, value]) => (
                  <div className="xp-row" key={kind}>
                    <span>{XP_KIND_LABELS[kind] ?? XP_LABELS[kind as keyof typeof XP_LABELS] ?? kind}</span>
                    <ProgressBar value={(value / Math.max(1, xpTotal)) * 100} size="thin" label={`${kind} XP share`} />
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>

      <section className="glass" style={{ padding: 18 }}>
        <div className="week-group-head">
          <Badge tone="violet"><BarChart3 size={11} /> Recent assessments</Badge>
          <h3>Latest submissions</h3>
          <Link href="/tests" className="card-link" style={{ marginLeft: "auto" }}>All assessments</Link>
        </div>
        {recent.length === 0 ? (
          <p className="muted" style={{ fontSize: "0.78rem", padding: "8px 0" }}>
            No assessments submitted yet. Your first daily knowledge check appears here after you submit it.
          </p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Assessment</th>
                <th>Submitted</th>
                <th>Score</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {recent.map((attempt) => (
                <tr key={attempt.id}>
                  <td>
                    <strong>
                      {attempt.kind === "final" ? "Final comprehensive assessment" : attempt.kind === "weekly" ? `Week ${attempt.week} assessment` : `Day ${attempt.day} knowledge check`}
                    </strong>
                  </td>
                  <td>{formatShort(attempt.submittedAt.slice(0, 10))}</td>
                  <td>{attempt.score}/{attempt.maxScore} · {attempt.percent}%</td>
                  <td>{attempt.passed ? <Badge tone="success">Passed</Badge> : <Badge tone="warning">Below 70%</Badge>}</td>
                  <td style={{ textAlign: "right" }}>
                    <Link href={`/tests/${attempt.assessmentId}`} className="card-link">Review <ArrowRight size={12} /></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <div style={{ marginTop: 18 }}>
        <Callout tone="info" title="What is not measured">
          Optional AI feedback, self-assessed written answers, and project quality are not converted into invented scores. Keep your notes, rubrics, and acceptance checklists as the human record of that work.
        </Callout>
      </div>
    </div>
  );
}
