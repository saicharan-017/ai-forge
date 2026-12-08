"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Flag, FolderKanban, Layers, Star, Target } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, Callout, GlassCard, PageHeader, ProgressBar, ProgressRing, StatCard, cn } from "@/components/ui";
import { PROJECTS } from "@/lib/curriculum";
import { useForge } from "@/lib/store";

type Difficulty = "all" | "Starter" | "Foundation" | "Intermediate";

export default function ProjectsPage() {
  const milestones = useForge((state) => state.milestones);
  const stats = useForge((state) => state.stats);
  const [filter, setFilter] = useState<Difficulty>("all");

  const doneIds = useMemo(() => new Set(milestones.filter((item) => item.done).map((item) => item.id)), [milestones]);
  const totalMilestones = PROJECTS.reduce((sum, project) => sum + project.milestones.length, 0);
  const startedProjects = PROJECTS.filter((project) => project.milestones.some((milestone) => doneIds.has(`${project.id}:${milestone.id}`))).length;
  const finishedProjects = PROJECTS.filter((project) => project.milestones.every((milestone) => doneIds.has(`${project.id}:${milestone.id}`))).length;
  const capstone = PROJECTS.find((project) => project.isCapstone);
  const capstoneDone = capstone ? capstone.milestones.filter((milestone) => doneIds.has(`${capstone.id}:${milestone.id}`)).length : 0;
  const capstoneTotal = capstone?.milestones.length ?? 0;
  const capstonePercent = capstoneTotal ? Math.round((capstoneDone / capstoneTotal) * 100) : 0;

  const visible = PROJECTS.filter((project) => filter === "all" || project.difficulty === filter).sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHeader
        eyebrow="Projects"
        title="Build real products, one milestone at a time"
        description="Seven projects move from a Python script to a full AI application. Each brief includes requirements, milestones, starter code, acceptance criteria, and a deployment path. Nothing is marked complete until you tick it yourself."
        actions={
          capstone ? (
            <Link href={`/projects/${capstone.id}`} className="btn btn-primary btn-sm">
              <Star size={15} /> Capstone workspace
            </Link>
          ) : undefined
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Projects started" value={`${startedProjects}`} unit={`/ ${PROJECTS.length}`} icon={<FolderKanban size={15} />} hint={`${finishedProjects} fully complete`} />
        <StatCard label="Milestones done" value={`${doneIds.size}`} unit={`/ ${totalMilestones}`} icon={<Flag size={15} />} hint="Tick each one when it is genuinely finished" />
        <StatCard label="Project XP" value={`${stats.xpByKind.project ?? 0}`} icon={<Target size={15} />} hint="150 XP per unique milestone" />
        <StatCard label="Level" value={stats.level.name} icon={<Layers size={15} />} hint={stats.level.next ? `${stats.level.toNext} XP to ${stats.level.next.name}` : "Top level reached"} />
      </div>

      {capstone ? (
        <GlassCard className="level-hero" as="div">
          <ProgressRing value={capstonePercent} size={112} stroke={8} sublabel="capstone" />
          <div className="level-hero-copy">
            <div className="eyebrow"><Star size={12} /> Capstone project</div>
            <h2>{capstone.title}</h2>
            <p>{capstone.tagline}</p>
            <div className="level-path">
              <Badge tone="violet">Week {capstone.week}</Badge>
              <Badge>{capstone.difficulty}</Badge>
              <Badge tone={capstoneDone === capstoneTotal ? "success" : "default"}>
                {capstoneDone}/{capstoneTotal} milestones
              </Badge>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
              <Link href={`/projects/${capstone.id}`} className="btn btn-primary btn-sm">
                Open capstone <ArrowRight size={13} />
              </Link>
              <Link href="/lessons/40" className="btn btn-ghost btn-sm">Day 40 lesson</Link>
            </div>
          </div>
        </GlassCard>
      ) : null}

      <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap", marginBottom: 16 }}>
        <span className="eyebrow">Difficulty</span>
        {(["all", "Starter", "Foundation", "Intermediate"] as Difficulty[]).map((value) => (
          <Button key={value} size="sm" variant={filter === value ? "primary" : "ghost"} onClick={() => setFilter(value)}>
            {value === "all" ? "All projects" : value}
          </Button>
        ))}
      </div>

      <div className="project-grid">
        {visible.map((project) => {
          const done = project.milestones.filter((milestone) => doneIds.has(`${project.id}:${milestone.id}`)).length;
          const total = project.milestones.length;
          const percent = Math.round((done / Math.max(1, total)) * 100);
          const complete = done === total;
          return (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className={cn("project-card", project.isCapstone && "capstone")}
              style={{ color: "inherit" }}
            >
              <div className="project-card-top">
                <span className="project-number">{String(project.order).padStart(2, "0")}</span>
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginLeft: "auto" }}>
                  {project.isCapstone ? <Badge tone="violet"><Star size={10} /> Capstone</Badge> : null}
                  <Badge tone={complete ? "success" : "default"}>{project.difficulty}</Badge>
                </div>
              </div>
              <h3>{project.title}</h3>
              <p>{project.tagline}</p>
              <div className="project-meta">
                <span>Week {project.week}</span>
                <span>·</span>
                <span>{total} milestones</span>
                {complete ? (
                  <>
                    <span>·</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: "var(--success)" }}>
                      <CheckCircle2 size={11} /> Complete
                    </span>
                  </>
                ) : null}
              </div>
              <div className="project-progress">
                <div className="project-progress-head">
                  <span>Milestones</span>
                  <strong>{done}/{total}</strong>
                </div>
                <ProgressBar value={percent} tone={complete ? "success" : undefined} size="thin" label={`${project.title} progress`} />
              </div>
            </Link>
          );
        })}
      </div>

      <div style={{ display: "grid", gap: 16, marginTop: 20 }}>
        <Callout tone="info" title="How project work fits the roadmap">
          Projects are woven into the weeks, not saved for the end. Each project has milestones you tick in its workspace. A milestone awards XP once, and milestone progress is included in your analytics and achievements. Even if you build a project elsewhere, record the milestone here so your roadmap reflects reality.
        </Callout>
        <section className="glass" style={{ padding: 18 }}>
          <div className="week-group-head">
            <Badge tone="violet"><Layers size={11} /> The build path</Badge>
            <h3>From first script to AI product</h3>
          </div>
          <div className="grid-3" style={{ marginTop: 4 }}>
            <div>
              <strong style={{ fontSize: "0.8rem" }}>Weeks 1–3 · Foundations</strong>
              <p className="muted" style={{ fontSize: "0.74rem", lineHeight: 1.55, marginTop: 3 }}>
                Python, the web, React, APIs, and databases. You build a marks calculator, a dashboard, and a full-stack student app.
              </p>
            </div>
            <div>
              <strong style={{ fontSize: "0.8rem" }}>Weeks 4–6 · AI applications</strong>
              <p className="muted" style={{ fontSize: "0.74rem", lineHeight: 1.55, marginTop: 3 }}>
                Prompting, embeddings, retrieval, and tool-using agents. You build a career roadmap generator, a document retrieval system, and an automation workflow.
              </p>
            </div>
            <div>
              <strong style={{ fontSize: "0.8rem" }}>Weeks 7–8 · Product craft</strong>
              <p className="muted" style={{ fontSize: "0.74rem", lineHeight: 1.55, marginTop: 3 }}>
                Evaluation, security, accessibility, and deployment. You finish the capstone and assemble a portfolio ready to explain in an interview.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
