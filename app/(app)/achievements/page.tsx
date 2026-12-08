"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Lock,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, Callout, GlassCard, PageHeader, ProgressBar, ProgressRing, StatCard, cn } from "@/components/ui";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { ACHIEVEMENT_ICONS } from "@/components/shell/nav";
import { achievementStats } from "@/lib/stats";
import { relativeTime } from "@/lib/date";
import { useForge } from "@/lib/store";
import { LEVELS, XP_LABELS } from "@/lib/xp";

type Filter = "all" | "unlocked" | "locked";

const ACTIVITY_ICONS: Record<string, typeof CheckCircle2> = {
  lesson: CheckCircle2,
  quiz: Target,
  coding: Zap,
  project: Trophy,
  revision: Sparkles,
  note: CheckCircle2,
  milestone: Trophy,
};

export default function AchievementsPage() {
  const stats = useForge((state) => state.stats);
  const notes = useForge((state) => state.notes);
  const achievements = useForge((state) => state.achievements);
  const activity = useForge((state) => state.activity);
  const [filter, setFilter] = useState<Filter>("all");

  const unlocked = useMemo(() => new Map(achievements.map((item) => [item.id, item.unlockedAt])), [achievements]);
  const aStats = useMemo(() => achievementStats(stats, notes.length), [stats, notes.length]);
  const visible = ACHIEVEMENTS.filter((def) => filter === "all" || (filter === "unlocked" ? unlocked.has(def.id) : !unlocked.has(def.id)));
  const xpEntries = Object.entries(stats.xpByKind).sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <PageHeader
        eyebrow="Achievements"
        title="Proof of steady work"
        description="Every achievement is computed from real recorded activity: completed days, passed assessments, coding challenges, milestones, revision, and notes. Nothing unlocks for simply visiting a page."
        actions={<Badge tone="violet"><Trophy size={11} /> {unlocked.size}/{ACHIEVEMENTS.length} unlocked</Badge>}
      />

      <GlassCard className="level-hero" as="div">
        <ProgressRing value={Math.round(stats.level.progress * 100)} size={118} stroke={8} sublabel="to next" />
        <div className="level-hero-copy">
          <div className="eyebrow"><Sparkles size={12} /> Current level</div>
          <h2>{stats.level.name}</h2>
          <p>{stats.totalXP} XP earned from verified learning activity{stats.level.next ? ` · ${stats.level.toNext} XP to ${stats.level.next.name}` : " · highest level reached"}.</p>
          <div className="level-path">
            {LEVELS.map((level, index) => (
              <span key={level.name} className={cn("level-pill", index === stats.level.index && "current")}>
                {level.name}
                <span style={{ opacity: 0.7 }}>{level.minXP}</span>
              </span>
            ))}
          </div>
        </div>
      </GlassCard>

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Total XP" value={`${stats.totalXP}`} icon={<Zap size={15} />} hint={stats.level.next ? `${stats.level.toNext} to next level` : "Top level"} />
        <StatCard label="Current streak" value={`${stats.currentStreak}`} unit="days" icon={<Flame size={15} />} hint={`Longest: ${stats.longestStreak} weekdays`} />
        <StatCard label="Study days complete" value={`${stats.completedDays}`} unit="/ 40" icon={<CheckCircle2 size={15} />} hint={`${stats.weeksComplete}/8 weeks finished`} />
        <StatCard label="Milestones" value={`${stats.milestonesDone}`} icon={<Trophy size={15} />} hint="Marked in project workspaces" />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap", marginBottom: 16 }}>
        <span className="eyebrow">Show</span>
        {(["all", "unlocked", "locked"] as Filter[]).map((value) => (
          <Button key={value} size="sm" variant={filter === value ? "primary" : "ghost"} onClick={() => setFilter(value)}>
            {value === "all" ? "All" : value === "unlocked" ? "Unlocked" : "Locked"}
          </Button>
        ))}
        <span className="muted" style={{ marginLeft: "auto", fontSize: "0.7rem" }}>{visible.length} shown</span>
      </div>

      <div className="achievement-grid" style={{ marginBottom: 20 }}>
        {visible.map((def) => {
          const isUnlocked = unlocked.has(def.id);
          const Icon = ACHIEVEMENT_ICONS[def.icon] ?? Trophy;
          const progress = def.progress(aStats);
          const percent = Math.round((Math.min(progress.current, progress.target) / Math.max(1, progress.target)) * 100);
          const unlockedAt = unlocked.get(def.id);
          return (
            <div key={def.id} className={cn("achievement-card", isUnlocked ? "unlocked" : "locked")}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className={cn("icon-box", isUnlocked ? "violet" : undefined)}><Icon size={17} /></span>
                {isUnlocked ? (
                  <Badge tone="success"><CheckCircle2 size={10} /> Unlocked</Badge>
                ) : (
                  <Badge><Lock size={10} /> Locked</Badge>
                )}
              </div>
              <h3>{def.title}</h3>
              <p>{def.description}</p>
              <div className="achievement-progress">
                <ProgressBar value={percent} tone={isUnlocked ? "success" : undefined} size="thin" label={`${def.title} progress`} />
                <span>
                  {unlockedAt ? `Unlocked ${relativeTime(unlockedAt)}` : `${Math.min(progress.current, progress.target)} / ${progress.target}`}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="two-even">
        <section className="glass" style={{ padding: 18 }}>
          <div className="week-group-head">
            <Badge tone="violet"><Zap size={11} /> XP breakdown</Badge>
            <h3>Where your XP came from</h3>
          </div>
          {xpEntries.length === 0 ? (
            <p className="muted" style={{ fontSize: "0.76rem" }}>No XP yet. Complete a lesson section to start earning.</p>
          ) : (
            <div className="xp-breakdown">
              {xpEntries.map(([kind, value]) => (
                <div className="xp-row" key={kind}>
                  <span>{XP_LABELS[kind as keyof typeof XP_LABELS] ?? (kind === "achievement" ? "Achievements" : kind)}</span>
                  <ProgressBar value={(value / Math.max(1, stats.totalXP)) * 100} size="thin" label={`${kind} XP`} />
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass" style={{ padding: 18 }}>
          <div className="week-group-head">
            <Badge tone="violet"><Flame size={11} /> Recent activity</Badge>
            <h3>Latest recorded events</h3>
            <Link href="/analytics" className="card-link" style={{ marginLeft: "auto" }}>Analytics</Link>
          </div>
          {activity.length === 0 ? (
            <p className="muted" style={{ fontSize: "0.76rem" }}>Your activity timeline appears here as you learn. Lesson completions, assessments, coding passes, notes, and milestones are recorded.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {activity.slice(0, 8).map((event) => {
                const Icon = ACTIVITY_ICONS[event.kind] ?? CheckCircle2;
                return (
                  <div key={event.id} style={{ display: "flex", alignItems: "flex-start", gap: 9 }}>
                    <span className="icon-box sm" style={{ flex: "none" }}><Icon size={13} /></span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ display: "block", fontSize: "0.76rem", fontWeight: 550 }}>{event.label}</strong>
                      <span className="muted" style={{ fontSize: "0.66rem" }}>{event.detail ? `${event.detail} · ` : ""}{relativeTime(event.createdAt)}</span>
                    </div>
                    {event.href ? (
                      <Link href={event.href} className="btn btn-ghost btn-icon btn-sm" aria-label="Open activity">
                        <ArrowRight size={13} />
                      </Link>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <div style={{ marginTop: 18 }}>
        <Callout tone="tip" title="Keep achievements honest">
          Achievements are a side effect of the work, not the goal. If an unlock feels surprising, open Analytics to see exactly which recorded action triggered it. There are no random rewards or fake counters.
        </Callout>
      </div>
    </div>
  );
}
