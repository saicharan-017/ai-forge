"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Code2,
  Flag,
  FolderKanban,
  GitBranch,
  Layers,
  ListChecks,
  Rocket,
  Star,
  Target,
  TestTube2,
  Wrench,
} from "lucide-react";
import { useMemo } from "react";
import {
  Badge,
  Callout,
  EmptyState,
  GlassCard,
  PageHeader,
  ProgressBar,
  ProgressRing,
  StatCard,
  cn,
} from "@/components/ui";
import { CodeBlock } from "@/components/lesson/CodeBlock";
import { PROJECTS, lessonsForWeek } from "@/lib/curriculum";
import { useForge } from "@/lib/store";

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? decodeURIComponent(params.id) : "";
  const milestones = useForge((state) => state.milestones);
  const xp = useForge((state) => state.xp);
  const toggleMilestone = useForge((state) => state.toggleMilestone);

  const project = PROJECTS.find((item) => item.id === id);
  const index = PROJECTS.findIndex((item) => item.id === id);
  const previous = index > 0 ? PROJECTS[index - 1] : null;
  const next = index >= 0 && index < PROJECTS.length - 1 ? PROJECTS[index + 1] : null;

  const doneIds = useMemo(() => new Set(milestones.filter((item) => item.done).map((item) => item.id)), [milestones]);

  if (!project) {
    return (
      <div>
        <PageHeader eyebrow="Projects" title="Project not found" description="This project id does not match any brief in the curriculum." />
        <EmptyState
          icon={<FolderKanban size={20} />}
          title="That project does not exist"
          action={<Link href="/projects" className="btn btn-primary"><ArrowLeft size={14} /> Back to projects</Link>}
        >
          Choose a project from the project library to open its brief, milestones, and starter code.
        </EmptyState>
      </div>
    );
  }

  const done = project.milestones.filter((milestone) => doneIds.has(`${project.id}:${milestone.id}`)).length;
  const total = project.milestones.length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const nextMilestone = project.milestones.find((milestone) => !doneIds.has(`${project.id}:${milestone.id}`));
  const projectXP = xp
    .filter((entry) => entry.kind === "project" && entry.refId.startsWith(`${project.id}:`))
    .reduce((sum, entry) => sum + entry.amount, 0);
  const weekLessons = lessonsForWeek(project.week);

  const sectionStyle = { padding: 20 } as const;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <Link href="/projects" className="btn btn-ghost btn-sm"><ArrowLeft size={13} /> All projects</Link>
        {previous ? <Link href={`/projects/${previous.id}`} className="btn btn-ghost btn-sm">Previous: {previous.title}</Link> : null}
        {next ? <Link href={`/projects/${next.id}`} className="btn btn-ghost btn-sm">Next: {next.title} <ArrowRight size={13} /></Link> : null}
      </div>

      <PageHeader
        eyebrow={`Project ${String(project.order).padStart(2, "0")} · Week ${project.week}`}
        title={project.title}
        description={project.tagline}
        actions={
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {project.isCapstone ? <Badge tone="violet"><Star size={11} /> Capstone</Badge> : null}
            <Badge>{project.difficulty}</Badge>
            <Badge tone={done === total ? "success" : "default"}>{done}/{total} milestones</Badge>
          </div>
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Milestones" value={`${done}`} unit={`/ ${total}`} icon={<Flag size={15} />} hint={`${percent}% of this project`} />
        <StatCard label="Project XP earned" value={`${projectXP}`} icon={<Target size={15} />} hint="150 XP per first-time milestone" />
        <StatCard label="Difficulty" value={project.difficulty} icon={<Layers size={15} />} hint={`Built during Week ${project.week}`} />
        <StatCard label="Study days" value={`${weekLessons.length}`} icon={<BookOpen size={15} />} hint="Lessons that prepare this build" />
      </div>

      <div className="project-detail-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <GlassCard className="glass" as="div">
            <div style={sectionStyle}>
              <div className="eyebrow"><Target size={12} /> The problem</div>
              <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", lineHeight: 1.65, marginTop: 6 }}>{project.problem}</p>
              <div className="grid-2" style={{ marginTop: 16 }}>
                <div>
                  <div className="eyebrow"><CheckCircle2 size={12} /> Objectives</div>
                  <ul className="objectives-list" style={{ marginTop: 6 }}>
                    {project.objectives.map((item) => (
                      <li key={item}><CheckCircle2 size={14} /><span>{item}</span></li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="eyebrow"><ListChecks size={12} /> Features to build</div>
                  <ul className="bullet-list" style={{ marginTop: 6 }}>
                    {project.features.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </GlassCard>

          <section className="glass" style={{ padding: 20 }}>
            <div className="week-group-head">
              <Badge tone="violet"><ArrowRight size={11} /> User journey</Badge>
              <h3>What a real user experiences</h3>
            </div>
            <div className="steps-list">
              {project.userJourney.map((step, stepIndex) => (
                <div className="step-item" key={step}>
                  <span className="step-number">{stepIndex + 1}</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="glass" style={{ padding: 20 }}>
            <div className="week-group-head">
              <Badge tone="violet"><GitBranch size={11} /> Architecture</Badge>
              <h3>How the pieces fit together</h3>
            </div>
            <ul className="bullet-list">
              {project.architecture.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="eyebrow" style={{ marginTop: 18 }}>Suggested folder structure</div>
            <pre className="folder-tree" style={{ marginTop: 6 }}>{project.folderStructure}</pre>
          </section>

          <section className="glass" style={{ padding: 20 }}>
            <div className="week-group-head">
              <Badge tone="violet"><Rocket size={11} /> Setup</Badge>
              <h3>Get the project running</h3>
            </div>
            <div className="steps-list">
              {project.setup.map((step, stepIndex) => (
                <div className="step-item" key={step}>
                  <span className="step-number">{stepIndex + 1}</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
            {project.starterCode.map((snippet) => (
              <div key={snippet.label} style={{ marginTop: 14 }}>
                <CodeBlock code={snippet.code} language={snippet.language} title={snippet.label} />
              </div>
            ))}
          </section>

          <section className="glass" style={{ padding: 20 }}>
            <div className="week-group-head">
              <Badge tone="warning"><Wrench size={11} /> Debugging guide</Badge>
              <h3>When something breaks</h3>
            </div>
            <ul className="bullet-list">
              {project.debuggingGuide.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <div className="two-even">
            <section className="glass" style={{ padding: 20 }}>
              <div className="week-group-head">
                <Badge tone="success"><TestTube2 size={11} /> Testing</Badge>
                <h3>Checklist before you call it done</h3>
              </div>
              <div className="checklist">
                {project.testingChecklist.map((item) => (
                  <div className="requirement-row" key={item}>
                    <span style={{ width: 15, height: 15, border: "1px solid var(--border-strong)", borderRadius: 4, flex: "none", marginTop: 1 }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass" style={{ padding: 20 }}>
              <div className="week-group-head">
                <Badge tone="success"><CheckCircle2 size={11} /> Acceptance</Badge>
                <h3>Definition of done</h3>
              </div>
              <div className="checklist">
                {project.acceptanceCriteria.map((item) => (
                  <div className="requirement-row" key={item}>
                    <span style={{ width: 15, height: 15, border: "1px solid var(--border-strong)", borderRadius: 4, flex: "none", marginTop: 1 }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="two-even">
            <section className="glass" style={{ padding: 20 }}>
              <div className="week-group-head">
                <Badge tone="violet"><Rocket size={11} /> Deployment</Badge>
                <h3>Ship and share it</h3>
              </div>
              <ul className="bullet-list">
                {project.deployment.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section className="glass" style={{ padding: 20 }}>
              <div className="week-group-head">
                <Badge tone="violet"><Star size={11} /> Portfolio notes</Badge>
                <h3>How to present this build</h3>
              </div>
              <ul className="bullet-list">
                {project.portfolioNotes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="glass" style={{ padding: 20 }}>
            <div className="week-group-head">
              <Badge tone="violet"><Code2 size={11} /> Reflection</Badge>
              <h3>Questions to answer in your notes</h3>
            </div>
            <ul className="bullet-list">
              {project.reflection.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <Link href="/notes" className="btn btn-secondary btn-sm" style={{ marginTop: 12 }}>
              Write a project note <ArrowRight size={13} />
            </Link>
          </section>
        </div>

        <aside className="project-side">
          <GlassCard className="glass" as="div">
            <div style={{ padding: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 9 }}>
              <ProgressRing value={percent} size={112} stroke={8} sublabel="complete" />
              <strong style={{ fontSize: "0.86rem" }}>{done === total ? "Project complete" : nextMilestone ? `Next: ${nextMilestone.title}` : "In progress"}</strong>
              <p className="muted" style={{ fontSize: "0.72rem", textAlign: "center", lineHeight: 1.5 }}>
                Tick a milestone only when its tasks are genuinely finished. Each first completion earns 150 XP.
              </p>
              {done === total ? (
                <Badge tone="success"><CheckCircle2 size={11} /> All milestones complete</Badge>
              ) : (
                <ProgressBar value={percent} size="thin" label="Project progress" />
              )}
            </div>
          </GlassCard>

          <section className="glass" style={{ padding: 18 }}>
            <div className="week-group-head">
              <Badge tone="violet"><Flag size={11} /> Milestones</Badge>
              <h3>{done}/{total} complete</h3>
            </div>
            <div className="milestone-list">
              {project.milestones.map((milestone) => {
                const milestoneDone = doneIds.has(`${project.id}:${milestone.id}`);
                return (
                  <div className={cn("milestone-item", milestoneDone && "done")} key={milestone.id}>
                    <div className="milestone-item-head">
                      <button
                        type="button"
                        className="milestone-check"
                        aria-pressed={milestoneDone}
                        aria-label={`${milestoneDone ? "Mark incomplete" : "Mark complete"}: ${milestone.title}`}
                        onClick={() => void toggleMilestone(project.id, milestone.id)}
                      >
                        {milestoneDone ? <Check size={14} /> : <Circle size={14} />}
                      </button>
                      <div className="milestone-copy">
                        <strong>{milestone.title}</strong>
                        <p>{milestone.description}</p>
                      </div>
                    </div>
                    <ul className="milestone-tasks">
                      {milestone.tasks.map((task) => (
                        <li key={task}>{task}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="glass" style={{ padding: 18 }}>
            <div className="week-group-head">
              <Badge tone="violet"><BookOpen size={11} /> Study days</Badge>
              <h3>Week {project.week} lessons</h3>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {weekLessons.map((lesson) => (
                <Link key={lesson.day} href={`/lessons/${lesson.day}`} className="btn btn-ghost btn-block btn-sm" style={{ justifyContent: "space-between" }}>
                  <span>Day {lesson.day} · {lesson.title}</span>
                  <ArrowRight size={12} />
                </Link>
              ))}
            </div>
          </section>

          <Callout tone="tip" title="A note on honesty">
            Milestones are self-reported. The app stores what you tick, not whether you actually built it. Use the acceptance criteria and testing checklist as your real definition of done, and write a short reflection so you can explain the work later.
          </Callout>
        </aside>
      </div>
    </div>
  );
}
