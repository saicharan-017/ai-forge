"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  Clock3,
  Code2,
  Flame,
  Gauge,
  Target,
} from "lucide-react";
import { useForge } from "@/lib/store";
import { PageHeader, StatCard } from "@/components/ui";
import { StudyCalendar } from "@/components/dashboard/StudyCalendar";
import { ContinueCard } from "@/components/dashboard/ContinueCard";
import { ObjectiveCard, RevisionCard, ProgressCard, WeakTopicsCard, NextMilestoneCard } from "@/components/dashboard/RailCards";
import { StudyMinutesChart, WeeklyScoreChart } from "@/components/dashboard/Charts";
import { AssessmentHistoryCard, ActivityTimelineCard, AchievementsStrip } from "@/components/dashboard/HistoryCards";
import { getLesson } from "@/lib/curriculum";
import { formatMinutes } from "@/lib/format";

const QUICK_ACTIONS = [
  {
    href: "/lessons",
    label: "All lessons",
    hint: "Browse the 40-day path",
    icon: BookOpen,
  },
  {
    href: "/playground",
    label: "Practice",
    hint: "Open the coding workspace",
    icon: Code2,
  },
  {
    href: "/analytics",
    label: "Progress",
    hint: "See what is improving",
    icon: ChartNoAxesCombined,
  },
];

export default function OverviewPage() {
  const profile = useForge((state) => state.profile);
  const stats = useForge((state) => state.stats);
  const calendar = useForge((state) => state.calendar);
  const todayDay = useForge((state) => state.todayDay);
  const entry = calendar.find((item) => item.day === todayDay);
  const lesson = getLesson(todayDay);
  const firstName = (profile?.name ?? "Learner").trim().split(/\s+/)[0];

  return (
    <>
      <PageHeader
        eyebrow={`Week ${entry?.week ?? lesson?.week ?? 1} · Day ${todayDay} of 40`}
        title={`Welcome back, ${firstName}`}
        description={`${lesson?.title ?? "Pick up where you left off"} — one focused block, one practical, one quick check.`}
        actions={
          <Link href="/today" className="btn btn-primary">
            <Target size={16} /> Today&apos;s session
          </Link>
        }
      />

      <div className="home-stack">
        <ContinueCard />

        <div className="stats-grid">
          <StatCard
            label="Days complete"
            value={`${stats.completedDays}`}
            unit="/ 40"
            hint={`${stats.overallPercent}% of the roadmap verified`}
            icon={<CalendarDays />}
          />
          <StatCard
            label="Active study time"
            value={formatMinutes(stats.minutesStudied)}
            hint="Timer-based, weekends never counted"
            icon={<Clock3 />}
          />
          <StatCard
            label="Weekday streak"
            value={`${stats.currentStreak}`}
            unit="days"
            hint={`Longest: ${stats.longestStreak} weekdays`}
            icon={<Flame />}
          />
          <StatCard
            label="Average score"
            value={stats.avgQuizPercent === null ? "—" : `${stats.avgQuizPercent}`}
            unit={stats.avgQuizPercent === null ? undefined : "%"}
            hint={stats.quizzesTaken ? `${stats.quizzesPassed} of ${stats.quizzesTaken} attempts passed` : "No attempts yet"}
            icon={<Gauge />}
          />
        </div>

        <div className="quick-actions" aria-label="Quick actions">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href} className="quick-action">
                <span className="quick-action-icon">
                  <Icon size={18} />
                </span>
                <span className="quick-action-copy">
                  <strong>{action.label}</strong>
                  <small>{action.hint}</small>
                </span>
                <ArrowRight size={16} className="quick-action-arrow" />
              </Link>
            );
          })}
        </div>

        <details className="details-panel">
          <summary>
            <span className="details-summary-copy">
              <strong>More details</strong>
              <small>Calendar, charts, history and achievements</small>
            </span>
            <ChevronDown size={18} className="details-chevron" aria-hidden="true" />
          </summary>

          <div className="details-body">
            <div className="overview-grid">
              <StudyCalendar />

              <div className="overview-main">
                <div className="chart-grid">
                  <StudyMinutesChart />
                  <WeeklyScoreChart />
                </div>

                <div className="two-even">
                  <AssessmentHistoryCard />
                  <ActivityTimelineCard />
                </div>

                <AchievementsStrip />
              </div>

              <div className="overview-rail">
                <ObjectiveCard />
                <RevisionCard />
                <ProgressCard />
                <WeakTopicsCard />
                <NextMilestoneCard />
              </div>
            </div>
          </div>
        </details>
      </div>
    </>
  );
}
