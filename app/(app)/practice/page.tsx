"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Shuffle,
  Target,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Callout,
  GlassCard,
  PageHeader,
  ProgressBar,
  ProgressRing,
  StatCard,
  cn,
} from "@/components/ui";
import { QuestionView } from "@/components/questions/QuestionView";
import { LESSONS } from "@/lib/curriculum";
import { DOMAIN_LABELS } from "@/lib/stats";
import { evaluateQuestion } from "@/lib/grading";
import { useForge } from "@/lib/store";
import type { QuizQuestion, SkillDomain } from "@/lib/types";

interface PoolItem {
  question: QuizQuestion;
  day: number;
  lessonTitle: string;
}

const DOMAINS: SkillDomain[] = ["programming", "frontend", "backend", "ai", "rag", "agents", "product"];

function buildPool(): PoolItem[] {
  const byId = new Map<string, PoolItem>();
  for (const lesson of LESSONS) {
    const questions: QuizQuestion[] = [...lesson.quiz];
    for (const section of lesson.sections) {
      for (const block of section.blocks) {
        if (block.type === "check") questions.push(block.question);
      }
    }
    for (const question of questions) {
      if (question.type === "open") continue;
      if (byId.has(question.id)) continue;
      byId.set(question.id, { question, day: lesson.day, lessonTitle: lesson.title });
    }
  }
  return [...byId.values()];
}

const POOL = buildPool();
const TOPICS = [...new Set(POOL.map((item) => item.question.topic))].sort((a, b) => a.localeCompare(b));

function seededShuffle<T>(items: T[], seed: number): T[] {
  let value = seed % 2147483647 || 7;
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    value = (value * 48271) % 2147483647;
    const j = value % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const DIFFICULTY_LABEL: Record<number, string> = { 1: "Warm-up", 2: "Core", 3: "Stretch" };

export default function PracticePage() {
  const practice = useForge((state) => state.practice);
  const stats = useForge((state) => state.stats);
  const recordPractice = useForge((state) => state.recordPractice);

  const [domain, setDomain] = useState<"all" | SkillDomain>("all");
  const [difficulty, setDifficulty] = useState<"all" | 1 | 2 | 3>("all");
  const [topic, setTopic] = useState("all");
  const [weakOnly, setWeakOnly] = useState(false);
  const [seed, setSeed] = useState(1);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<unknown>(undefined);
  const [revealed, setRevealed] = useState(false);
  const [sessionAnswered, setSessionAnswered] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);

  const weakTopicNames = useMemo(() => new Set(stats.weakTopics.map((item) => item.topic)), [stats.weakTopics]);

  const filtered = useMemo(
    () =>
      POOL.filter((item) => {
        const q = item.question;
        if (domain !== "all" && q.domain !== domain) return false;
        if (difficulty !== "all" && q.difficulty !== difficulty) return false;
        if (topic !== "all" && q.topic !== topic) return false;
        if (weakOnly && !weakTopicNames.has(q.topic)) return false;
        return true;
      }),
    [domain, difficulty, topic, weakOnly, weakTopicNames],
  );

  const questions = useMemo(() => seededShuffle(filtered, seed), [filtered, seed]);
  const current = questions[index];
  const finished = questions.length > 0 && index >= questions.length;
  const answered = practice.length;
  const correctAll = practice.filter((item) => item.correct).length;
  const accuracy = answered ? Math.round((correctAll / answered) * 100) : null;

  const reset = (nextSeed?: number) => {
    setIndex(0);
    setAnswer(undefined);
    setRevealed(false);
    setSessionAnswered(0);
    setSessionCorrect(0);
    if (nextSeed !== undefined) setSeed(nextSeed);
  };

  const pickDomain = (value: "all" | SkillDomain) => {
    setDomain(value);
    reset();
  };
  const pickDifficulty = (value: "all" | 1 | 2 | 3) => {
    setDifficulty(value);
    reset();
  };
  const pickTopic = (value: string) => {
    setTopic(value);
    reset();
  };
  const toggleWeak = () => {
    setWeakOnly((value) => !value);
    reset();
  };

  const submit = () => {
    if (!current || revealed) return;
    const result = evaluateQuestion(current.question, answer);
    const correct = result.correct === true;
    setRevealed(true);
    setSessionAnswered((value) => value + 1);
    if (correct) setSessionCorrect((value) => value + 1);
    void recordPractice(current.question.id, current.question.topic, current.question.domain, correct);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setIndex(questions.length);
    } else {
      setIndex((value) => value + 1);
      setAnswer(undefined);
      setRevealed(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Practice"
        title="Drill the questions that actually matter"
        description="Short, self-paced question drills built from every lesson check in the curriculum. Answers are graded instantly, explanations appear after submission, and correct answers earn XP once per question."
        actions={
          <Button variant="secondary" icon={<Shuffle size={15} />} onClick={() => reset(seed + 1)}>
            Shuffle drill
          </Button>
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Practice answers" value={`${answered}`} icon={<ListChecks size={15} />} hint="Stored on this device" />
        <StatCard label="Lifetime accuracy" value={accuracy === null ? "—" : `${accuracy}`} unit={accuracy === null ? undefined : "%"} icon={<Target size={15} />} hint={`${correctAll} correct`} />
        <StatCard label="Question bank" value={`${POOL.length}`} icon={<Lightbulb size={15} />} hint={`${TOPICS.length} topics`} />
        <StatCard label="Weak topics" value={`${stats.weakTopics.length}`} icon={<Target size={15} />} hint="Below 70% accuracy" />
      </div>

      <div className="two-column">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <GlassCard className="glass" as="div">
            <div style={{ padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                  <Badge tone="violet">Domain</Badge>
                  <Button size="sm" variant={domain === "all" ? "primary" : "ghost"} onClick={() => pickDomain("all")}>All</Button>
                  {DOMAINS.map((value) => (
                    <Button key={value} size="sm" variant={domain === value ? "primary" : "ghost"} onClick={() => pickDomain(value)}>
                      {DOMAIN_LABELS[value]}
                    </Button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
                <span className="eyebrow">Difficulty</span>
                {(["all", 1, 2, 3] as const).map((value) => (
                  <Button key={String(value)} size="sm" variant={difficulty === value ? "primary" : "ghost"} onClick={() => pickDifficulty(value)}>
                    {value === "all" ? "All" : DIFFICULTY_LABEL[value]}
                  </Button>
                ))}
                <Button size="sm" variant={weakOnly ? "primary" : "ghost"} icon={<Target size={12} />} onClick={toggleWeak}>
                  Weak topics only
                </Button>
                <span style={{ marginLeft: "auto", minWidth: 180, flex: "0 1 220px" }}>
                  <label className="field-label" htmlFor="practice-topic">Topic</label>
                  <select id="practice-topic" className="select" value={topic} onChange={(event) => pickTopic(event.target.value)}>
                    <option value="all">All topics</option>
                    {TOPICS.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </span>
              </div>

              {filtered.length === 0 ? (
                <div className="empty" style={{ marginTop: 16 }}>
                  <strong>No questions match those filters</strong>
                  <p>Try widening the domain, difficulty, or topic. Weak-topic mode only shows topics with at least two graded answers below 70%.</p>
                  <Button variant="secondary" onClick={() => { setDomain("all"); setDifficulty("all"); setTopic("all"); setWeakOnly(false); reset(); }}>
                    Clear filters
                  </Button>
                </div>
              ) : finished ? (
                <div style={{ padding: "28px 8px 14px", textAlign: "center" }}>
                  <ProgressRing value={sessionAnswered ? Math.round((sessionCorrect / sessionAnswered) * 100) : 0} size={112} stroke={8} sublabel="this drill" />
                  <h3 style={{ fontSize: "1.05rem", marginTop: 14 }}>Drill complete</h3>
                  <p className="muted" style={{ fontSize: "0.78rem", marginTop: 4 }}>
                    {sessionCorrect} of {sessionAnswered} answered correctly across {questions.length} questions.
                  </p>
                  <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
                    <Button variant="primary" icon={<Shuffle size={14} />} onClick={() => reset(seed + 1)}>New shuffled drill</Button>
                    <Button variant="ghost" icon={<RotateCcw size={14} />} onClick={() => reset()}>Repeat this set</Button>
                  </div>
                </div>
              ) : current ? (
                <div style={{ marginTop: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <Badge tone="violet">{current.question.topic}</Badge>
                      <Badge>{DOMAIN_LABELS[current.question.domain]}</Badge>
                      <Badge tone={current.question.difficulty === 3 ? "warning" : "default"}>{DIFFICULTY_LABEL[current.question.difficulty]}</Badge>
                      <Badge tone="info">Day {current.day}</Badge>
                    </div>
                    <span className="muted" style={{ fontSize: "0.7rem", fontVariantNumeric: "tabular-nums" }}>
                      Question {index + 1} / {questions.length} · {sessionCorrect}/{sessionAnswered} this drill
                    </span>
                  </div>

                  <ProgressBar value={((index + (revealed ? 1 : 0)) / questions.length) * 100} size="thin" label="Drill progress" />

                  <div className="question-prompt" style={{ marginTop: 14 }}>{current.question.prompt}</div>

                  <div style={{ marginTop: 12 }}>
                    <QuestionView
                      question={current.question}
                      value={answer}
                      onChange={setAnswer}
                      reveal={revealed}
                      disabled={revealed}
                    />
                  </div>

                  {revealed ? (
                    <div className={cn("check-feedback", evaluateQuestion(current.question, answer).correct ? "correct" : "incorrect")} style={{ marginTop: 12 }}>
                      <strong>{evaluateQuestion(current.question, answer).correct ? "Correct" : "Not quite"}</strong>
                      {current.question.explanation}
                    </div>
                  ) : null}

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                    <Link href={`/lessons/${current.day}`} className="btn btn-ghost btn-sm">
                      Read Day {current.day} <ArrowRight size={13} />
                    </Link>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {!revealed ? (
                        <Button
                          variant="primary"
                          icon={<CheckCircle2 size={14} />}
                          onClick={submit}
                          disabled={answer === undefined || (Array.isArray(answer) && answer.length === 0) || (typeof answer === "string" && !answer.trim())}
                        >
                          Check answer
                        </Button>
                      ) : (
                        <>
                          <Button variant="ghost" icon={<XCircle size={14} />} onClick={next}>Skip ahead</Button>
                          <Button variant="primary" icon={<ArrowRight size={14} />} onClick={next}>
                            {index + 1 >= questions.length ? "Finish drill" : "Next question"}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </GlassCard>

          <section className="glass" style={{ padding: 18 }}>
            <div className="week-group-head">
              <Badge tone="violet"><Code2 size={11} /> Coding drills</Badge>
              <h3>Practice with a real editor</h3>
            </div>
            <p className="muted" style={{ fontSize: "0.76rem", marginBottom: 12 }}>
              Question drills strengthen recall. Coding practice builds the skill itself. Open any lesson practical, or use the free playground to experiment.
            </p>
            <div className="grid-2">
              <Link href="/lessons" className="btn btn-secondary btn-block btn-sm"><ListChecks size={13} /> Lesson practicals</Link>
              <Link href="/playground" className="btn btn-secondary btn-block btn-sm"><Code2 size={13} /> Open playground</Link>
            </div>
          </section>
        </div>

        <aside className="revision-side">
          <GlassCard className="glass" as="div">
            <div style={{ padding: 18 }}>
              <div className="eyebrow"><Target size={12} /> Weak topics</div>
              {stats.weakTopics.length === 0 ? (
                <p className="muted" style={{ fontSize: "0.74rem", marginTop: 8, lineHeight: 1.55 }}>
                  No weak topics yet. Weak topics appear once you have answered at least two graded questions on a topic and accuracy is below 70%.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 9 }}>
                  {stats.weakTopics.map((item) => (
                    <div key={item.topic} className="weak-topic-card">
                      <strong>{item.topic}</strong>
                      <span>{item.accuracy}% accuracy · {item.wrong} missed of {item.attempts}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        style={{ marginTop: 6 }}
                        icon={<Target size={12} />}
                        onClick={() => { setWeakOnly(true); setDomain("all"); setDifficulty("all"); setTopic(item.topic); reset(); }}
                      >
                        Drill this topic
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassCard>

          <GlassCard className="glass" as="div">
            <div style={{ padding: 18 }}>
              <div className="eyebrow"><ListChecks size={12} /> Recent answers</div>
              {practice.length === 0 ? (
                <p className="muted" style={{ fontSize: "0.74rem", marginTop: 8 }}>Nothing answered yet. Submit your first drill to start a real accuracy history.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                  {practice.slice(0, 8).map((item) => (
                    <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: "0.73rem" }}>
                      {item.correct ? <CheckCircle2 size={13} style={{ color: "var(--success)", flex: "none" }} /> : <XCircle size={13} style={{ color: "var(--error)", flex: "none" }} />}
                      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.topic}</span>
                      <span className="muted" style={{ fontSize: "0.64rem" }}>{DOMAIN_LABELS[item.domain]}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassCard>

          <Callout tone="tip" title="What practice does not do">
            Practice answers are not a substitute for the daily assessment. A study day is complete only when the required sections, practical, and an assessment attempt are all recorded.
          </Callout>
        </aside>
      </div>
    </div>
  );
}
