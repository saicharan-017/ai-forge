"use client";

import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FolderKanban,
  Lock,
  NotebookPen,
  RefreshCw,
  Trophy,
  XCircle,
} from "lucide-react";
import { useForge } from "@/lib/store";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { achievementStats } from "@/lib/stats";
import { relativeTime } from "@/lib/date";
import { ACHIEVEMENT_ICONS } from "@/components/shell/nav";
import { GlassCard, ProgressBar } from "@/components/ui";

function labelForAttempt(attempt: { kind: string; day?: number; week?: number }): string {
  if (attempt.kind === "final") return "Final comprehensive assessment";
  if (attempt.kind === "weekly") return `Week ${attempt.week} assessment`;
  return `Day ${attempt.day} knowledge check`;
}

export function AssessmentHistoryCard() {
  const attempts = useForge((state) => state.stats.recentAttempts);
  return (
    <GlassCard className="card">
      <div className="card-header" style={{ marginBottom: 6 }}>
        <div>
          <div className="card-title">Assessment history</div>
          <div className="card-subtitle">Every submitted attempt is stored locally.</div>
        </div>
        <Link href="/tests" className="card-link">
          All tests
        </Link>
      </div>
      {attempts.length === 0 ? (
        <div className="muted" style={{ padding: "14px 0", fontSize: "0.76rem", lineHeight: 1.55 }}>
          No attempts yet. Daily checks unlock after you read the lesson sections and complete the practical.
        </div>
      ) : (
        <div>
          {attempts.slice(0, 5).map((attempt) => (
            <Link key={attempt.id} href={`/tests/${attempt.assessmentId}`} className="history-row">
              <span className={`history-score ${attempt.passed ? "pass" : "fail"}`}>{attempt.percent}%</span>
              <span className="history-copy">
                <strong>{labelForAttempt(attempt)}</strong>
                <span>
                  {attempt.passed ? "Passed" : "Below target"} · {relativeTime(attempt.submittedAt)}
                </span>
              </span>
              <span style={{ color: attempt.passed ? "var(--success)" : "var(--warning)", display: "flex" }}>
                {attempt.passed ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
              </span>
            </Link>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

const ACTIVITY_ICONS = {
  lesson: BookOpen,
  quiz: ClipboardCheck,
  coding: Code2,
  project: FolderKanban,
  revision: RefreshCw,
  note: NotebookPen,
  milestone: Trophy,
};

export function ActivityTimelineCard() {
  const activity = useForge((state) => state.activity);
  return (
    <GlassCard className="card">
      <div className="card-header" style={{ marginBottom: 10 }}>
        <div>
          <div className="card-title">Recent activity</div>
          <div className="card-subtitle">Only real, recorded learning events.</div>
        </div>
      </div>
      {activity.length === 0 ? (
        <div className="muted" style={{ padding: "8px 0", fontSize: "0.76rem", lineHeight: 1.55 }}>
          Your timeline starts when you read a section, pass a test, or complete a milestone.
        </div>
      ) : (
        <div className="timeline">
          {activity.slice(0, 6).map((event) => {
            const Icon = ACTIVITY_ICONS[event.kind] ?? BookOpen;
            return (
              <div className="timeline-row" key={event.id}>
                <span className="timeline-dot">
                  <Icon />
                </span>
                <Link href={event.href ?? "/"} className="timeline-copy">
                  <strong>{event.label}</strong>
                  {event.detail ? <span>{event.detail}</span> : null}
                  <small>{relativeTime(event.createdAt)}</small>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
}

export function AchievementsStrip() {
  const achievements = useForge((state) => state.achievements);
  const stats = useForge((state) => state.stats);
  const notes = useForge((state) => state.notes);
  const unlocked = new Set(achievements.map((item) => item.id));
  const summary = achievementStats(stats, notes.length);

  const ordered = [...ACHIEVEMENTS].sort((a, b) => {
    const aUnlocked = unlocked.has(a.id) ? 0 : 1;
    const bUnlocked = unlocked.has(b.id) ? 0 : 1;
    return aUnlocked - bUnlocked;
  });

  return (
    <GlassCard className="card">
      <div className="card-header" style={{ marginBottom: 10 }}>
        <div>
          <div className="card-title">Achievements</div>
          <div className="card-subtitle">
            {unlocked.size} of {ACHIEVEMENTS.length} unlocked
          </div>
        </div>
        <Link href="/achievements" className="card-link">
          View all
        </Link>
      </div>
      <div className="achievement-strip">
        {ordered.slice(0, 4).map((def) => {
          const Icon = ACHIEVEMENT_ICONS[def.icon] ?? Trophy;
          const isUnlocked = unlocked.has(def.id);
          const progress = def.progress(summary);
          return (
            <div className={`achievement-tile${isUnlocked ? "" : " locked"}`} key={def.id}>
              <span className={`icon-box${isUnlocked ? " violet" : ""}`}>{isUnlocked ? <Icon size={15} /> : <Lock size={14} />}</span>
              <span className="achievement-tile-copy">
                <strong>{def.title}</strong>
                <span>{isUnlocked ? "Unlocked" : `${progress.current}/${progress.target}`}</span>
              </span>
            </div>
          );
        })}
      </div>
      {unlocked.size < ACHIEVEMENTS.length ? (
        <div style={{ marginTop: 12 }}>
          <ProgressBar value={(unlocked.size / ACHIEVEMENTS.length) * 100} size="thin" label="Achievement completion" />
        </div>
      ) : null}
    </GlassCard>
  );
}
