"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Layers,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Callout,
  EmptyState,
  GlassCard,
  PageHeader,
  ProgressBar,
  StatCard,
} from "@/components/ui";
import { getLesson } from "@/lib/curriculum";
import { formatShort, todayKey } from "@/lib/date";
import { dueCards } from "@/lib/srs";
import { weekOfDay } from "@/lib/scheduling";
import { useForge } from "@/lib/store";
import type { FlashcardRating } from "@/lib/types";

const RATINGS: { value: FlashcardRating; label: string; hint: string; className: string }[] = [
  { value: "again", label: "Again", hint: "1 day", className: "again" },
  { value: "hard", label: "Hard", hint: "shorter", className: "hard" },
  { value: "good", label: "Good", hint: "3–7 days", className: "good" },
  { value: "easy", label: "Easy", hint: "longest", className: "easy" },
];

export default function RevisionPage() {
  const cards = useForge((state) => state.cards);
  const stats = useForge((state) => state.stats);
  const todayDay = useForge((state) => state.todayDay);
  const reviewCard = useForge((state) => state.reviewCard);
  const ensureCardsForCompleted = useForge((state) => state.ensureCardsForCompleted);
  const ensureCardsForDay = useForge((state) => state.ensureCardsForDay);
  const addToast = useForge((state) => state.addToast);

  const [revealed, setRevealed] = useState(false);
  const [week, setWeek] = useState<"all" | number>("all");
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const allDue = useMemo(() => dueCards(cards), [cards]);
  const queue = useMemo(
    () => (week === "all" ? allDue : allDue.filter((card) => weekOfDay(card.dayId) === week)),
    [allDue, week],
  );
  const current = queue[0];
  const reviewedCount = cards.filter((card) => card.lastReviewedAt).length;
  const lapses = cards.reduce((sum, card) => sum + card.lapses, 0);
  const upcoming = useMemo(
    () =>
      [...cards]
        .filter((card) => card.lastReviewedAt && card.dueDate > todayKey())
        .sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1))
        .slice(0, 6),
    [cards],
  );

  const generate = async () => {
    setGenerating(true);
    const fromCompleted = await ensureCardsForCompleted();
    const fromToday = await ensureCardsForDay(todayDay);
    setGenerating(false);
    const total = fromCompleted + fromToday;
    addToast({
      tone: total > 0 ? "success" : "info",
      title: total > 0 ? `${total} new card${total === 1 ? "" : "s"} added` : "No new cards",
      message: total > 0 ? "Cards are built from lesson glossaries." : "Finish a lesson or review the day's glossary to create more.",
    });
  };

  const rate = async (rating: FlashcardRating) => {
    if (!current) return;
    setRevealed(false);
    setSessionReviewed((value) => value + 1);
    setLastAction(`${current.term} · ${rating}`);
    await reviewCard(current.id, rating);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Smart revision"
        title="Remember what you learn"
        description="Flashcards are built from lesson glossaries. Rate how well you recalled each definition and the schedule adapts. Reviews are spaced over 1, 3, 7, and 14+ days, with due dates shifted off weekends."
        actions={
          <Button variant="secondary" icon={<Sparkles size={15} />} onClick={() => void generate()} disabled={generating}>
            {generating ? "Building cards…" : "Add cards from completed days"}
          </Button>
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Due now" value={`${allDue.length}`} icon={<RefreshCw size={15} />} hint="Across every study day" />
        <StatCard label="Cards reviewed" value={`${reviewedCount}`} unit={`/ ${cards.length}`} icon={<CheckCircle2 size={15} />} hint={`${lapses} lapses recorded`} />
        <StatCard label="This session" value={`${sessionReviewed}`} icon={<Layers size={15} />} hint={lastAction ? `Last: ${lastAction}` : "No reviews yet"} />
        <StatCard label="Today" value={formatShort(todayKey())} icon={<Clock3 size={15} />} hint="Weekends are shifted automatically" />
      </div>

      <div className="revision-layout">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="eyebrow">Week</span>
            <Button size="sm" variant={week === "all" ? "primary" : "ghost"} onClick={() => { setWeek("all"); setRevealed(false); }}>All</Button>
            {Array.from({ length: 8 }, (_, index) => index + 1).map((value) => (
              <Button key={value} size="sm" variant={week === value ? "primary" : "ghost"} onClick={() => { setWeek(value); setRevealed(false); }}>
                W{value}
              </Button>
            ))}
            <span className="muted" style={{ marginLeft: "auto", fontSize: "0.7rem" }}>{queue.length} due in this view</span>
          </div>

          {current ? (
            <div className="flashcard">
              <div className="flashcard-kicker">
                <span>
                  Day {current.dayId} · Week {weekOfDay(current.dayId)} · {getLesson(current.dayId)?.title ?? "Lesson glossary"}
                </span>
                <Badge tone={current.reps === 0 ? "violet" : "default"}>
                  {current.reps === 0 ? "New card" : `${current.intervalDays} day interval`}
                </Badge>
              </div>
              <div className="flashcard-body">
                <div className="flashcard-term">{current.term}</div>
                {revealed ? (
                  <div className="flashcard-def">{current.definition}</div>
                ) : (
                  <p className="question-hint" style={{ textAlign: "center" }}>
                    Say or write the definition from memory, then reveal it. Honest ratings keep the schedule useful.
                  </p>
                )}
              </div>
              <div className="flashcard-actions">
                {revealed ? (
                  RATINGS.map((rating) => (
                    <button
                      key={rating.value}
                      type="button"
                      className={`rating-btn ${rating.className}`}
                      onClick={() => void rate(rating.value)}
                    >
                      {rating.label}
                      <span>{rating.hint}</span>
                    </button>
                  ))
                ) : (
                  <Button variant="primary" onClick={() => setRevealed(true)} icon={<RefreshCw size={14} />}>
                    Reveal definition
                  </Button>
                )}
              </div>
              <div style={{ marginTop: 14 }}>
                <ProgressBar
                  value={cards.length ? (reviewedCount / Math.max(1, cards.length)) * 100 : 0}
                  size="thin"
                  label="Cards reviewed overall"
                />
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<RefreshCw size={20} />}
              title={cards.length === 0 ? "No flashcards yet" : "You are caught up"}
              action={
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                  <Button variant="primary" icon={<Sparkles size={14} />} onClick={() => void generate()} disabled={generating}>
                    {generating ? "Building cards…" : "Add cards from completed days"}
                  </Button>
                  <Link href="/lessons" className="btn btn-secondary"><BookOpen size={14} /> Browse lessons</Link>
                </div>
              }
            >
              {cards.length === 0
                ? "Cards are created from the glossary of each lesson. Complete a study day, then generate cards here or from the lesson page."
                : week === "all"
                  ? `All ${cards.length} cards are scheduled for a future date. Build more cards as you complete lessons, or come back on the next due date.`
                  : `No cards from Week ${week} are due right now. Switch to All or review another week.`}
            </EmptyState>
          )}

          <section className="glass" style={{ padding: 18 }}>
            <div className="week-group-head">
              <Badge tone="violet"><RefreshCw size={11} /> Quick actions</Badge>
              <h3>Keep the habit small</h3>
            </div>
            <div className="grid-3" style={{ marginTop: 4 }}>
              <Link href={`/lessons/${todayDay}`} className="btn btn-secondary btn-block btn-sm">Today&apos;s lesson <ArrowRight size={12} /></Link>
              <Link href="/practice" className="btn btn-secondary btn-block btn-sm">Question drills <ArrowRight size={12} /></Link>
              <Link href="/notes" className="btn btn-secondary btn-block btn-sm">Review notes <ArrowRight size={12} /></Link>
            </div>
          </section>
        </div>

        <aside className="revision-side">
          <GlassCard className="glass" as="div">
            <div style={{ padding: 18 }}>
              <div className="eyebrow"><Layers size={12} /> Library</div>
              <div className="revision-stat-row">
                <span>Total cards</span>
                <strong>{cards.length}</strong>
              </div>
              <div className="revision-stat-row">
                <span>Due now</span>
                <strong>{allDue.length}</strong>
              </div>
              <div className="revision-stat-row">
                <span>Reviewed at least once</span>
                <strong>{reviewedCount}</strong>
              </div>
              <div className="revision-stat-row">
                <span>Cards in session</span>
                <strong>{sessionReviewed}</strong>
              </div>
              <div className="revision-stat-row">
                <span>Weak topics tracked</span>
                <strong>{stats.weakTopics.length}</strong>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="glass" as="div">
            <div style={{ padding: 18 }}>
              <div className="eyebrow"><Clock3 size={12} /> How ratings change the date</div>
              <div className="revision-stat-row">
                <span>Again</span>
                <strong>+1 day</strong>
              </div>
              <div className="revision-stat-row">
                <span>Hard</span>
                <strong>shorter step</strong>
              </div>
              <div className="revision-stat-row">
                <span>Good</span>
                <strong>next step</strong>
              </div>
              <div className="revision-stat-row">
                <span>Easy</span>
                <strong>skip ahead</strong>
              </div>
              <p className="muted" style={{ fontSize: "0.7rem", lineHeight: 1.5, marginTop: 9 }}>
                Steps are 1, 3, 7, 14, 30, and 60 days. A date that lands on a weekend moves to the next study weekday.
              </p>
            </div>
          </GlassCard>

          <GlassCard className="glass" as="div">
            <div style={{ padding: 18 }}>
              <div className="eyebrow"><Clock3 size={12} /> Coming up</div>
              {upcoming.length === 0 ? (
                <p className="muted" style={{ fontSize: "0.73rem", marginTop: 8 }}>No future reviews scheduled yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 8 }}>
                  {upcoming.map((card) => (
                    <div key={card.id} className="revision-stat-row" style={{ padding: "6px 0" }}>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", paddingRight: 8 }}>{card.term}</span>
                      <strong>{formatShort(card.dueDate)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassCard>

          {stats.weakTopics.length ? (
            <GlassCard className="glass" as="div">
              <div style={{ padding: 18 }}>
                <div className="eyebrow"><Target size={12} /> Weak topics</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 8 }}>
                  {stats.weakTopics.slice(0, 4).map((topic) => (
                    <div key={topic.topic} className="weak-topic-card">
                      <strong>{topic.topic}</strong>
                      <span>{topic.accuracy}% accuracy · {topic.attempts} answers</span>
                    </div>
                  ))}
                </div>
                <Link href="/practice" className="btn btn-ghost btn-block btn-sm" style={{ marginTop: 10 }}>
                  Practice weak topics <RotateCcw size={12} />
                </Link>
              </div>
            </GlassCard>
          ) : null}

          <Callout tone="tip" title="Why weekends shift">
            Your study calendar protects Saturday and Sunday. When a review would land on a weekend, it moves to the next study weekday so the queue stays realistic instead of piling up on a rest day.
          </Callout>
        </aside>
      </div>
    </div>
  );
}
