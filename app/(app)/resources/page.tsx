"use client";

import {
  Bookmark,
  BookOpen,
  ExternalLink,
  Library,
  ListChecks,
  Search,
  Target,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, Callout, EmptyState, PageHeader, StatCard, cn } from "@/components/ui";
import { RESOURCES } from "@/lib/curriculum";
import { useForge } from "@/lib/store";

type WeekFilter = "all" | number;

export default function ResourcesPage() {
  const bookmarks = useForge((state) => state.bookmarks);
  const toggleBookmark = useForge((state) => state.toggleBookmark);
  const [week, setWeek] = useState<WeekFilter>("all");
  const [topic, setTopic] = useState("all");
  const [search, setSearch] = useState("");

  const topics = useMemo(() => [...new Set(RESOURCES.map((item) => item.topic))].sort((a, b) => a.localeCompare(b)), []);
  const bookmarkedIds = useMemo(() => new Set(bookmarks.filter((item) => item.kind === "resource").map((item) => item.refId)), [bookmarks]);

  const filtered = RESOURCES.filter((resource) => {
    if (week !== "all" && !resource.weeks.includes(week)) return false;
    if (topic !== "all" && resource.topic !== topic) return false;
    const term = search.trim().toLowerCase();
    if (term && !`${resource.title} ${resource.provider} ${resource.topic} ${resource.description}`.toLowerCase().includes(term)) return false;
    return true;
  });

  const providers = new Set(RESOURCES.map((item) => item.provider)).size;

  return (
    <div>
      <PageHeader
        eyebrow="Resources"
        title="A small, curated reading list"
        description="These are the external references worth your time, mapped to the week where they help most. They supplement the lessons; they do not replace doing the practicals."
        actions={<Badge tone="violet"><Library size={11} /> {RESOURCES.length} resources</Badge>}
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Curated resources" value={`${RESOURCES.length}`} icon={<Library size={15} />} hint="Every item has a specific reading note" />
        <StatCard label="Providers" value={`${providers}`} icon={<BookOpen size={15} />} hint="Official docs and trusted courses" />
        <StatCard label="Topics" value={`${topics.length}`} icon={<ListChecks size={15} />} hint="Filter by what you need now" />
        <StatCard label="Bookmarked" value={`${bookmarkedIds.size}`} icon={<Bookmark size={15} />} hint="Saved for later in this browser" />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <span className="eyebrow">Week</span>
        <Button size="sm" variant={week === "all" ? "primary" : "ghost"} onClick={() => setWeek("all")}>All</Button>
        {Array.from({ length: 8 }, (_, index) => index + 1).map((value) => (
          <Button key={value} size="sm" variant={week === value ? "primary" : "ghost"} onClick={() => setWeek(value)}>
            W{value}
          </Button>
        ))}
        <span style={{ marginLeft: "auto", display: "flex", gap: 8, flexWrap: "wrap" }}>
          <select className="select" value={topic} onChange={(event) => setTopic(event.target.value)} aria-label="Filter by topic" style={{ minWidth: 180 }}>
            <option value="all">All topics</option>
            {topics.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <span style={{ position: "relative", minWidth: 200 }}>
            <Search size={13} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--text-tertiary)" }} />
            <input
              className="input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search resources"
              aria-label="Search resources"
              style={{ paddingLeft: 32 }}
            />
          </span>
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Library size={20} />}
          title="No resources match those filters"
          action={<Button variant="secondary" onClick={() => { setWeek("all"); setTopic("all"); setSearch(""); }}>Clear filters</Button>}
        >
          Try another week, topic, or search term.
        </EmptyState>
      ) : (
        <div className="grid-3">
          {filtered.map((resource) => {
            const bookmarked = bookmarkedIds.has(resource.id);
            return (
              <article className="resource-card" key={resource.id}>
                <div className="resource-card-top">
                  <span className="resource-provider">{resource.provider}</span>
                  <button
                    type="button"
                    className={cn("btn btn-ghost btn-icon btn-sm")}
                    aria-pressed={bookmarked}
                    aria-label={bookmarked ? `Remove bookmark for ${resource.title}` : `Bookmark ${resource.title}`}
                    onClick={() => void toggleBookmark("resource", resource.id, resource.title, resource.url)}
                  >
                    <Bookmark size={14} style={{ color: bookmarked ? "var(--violet-soft)" : undefined }} fill={bookmarked ? "currentColor" : "none"} />
                  </button>
                </div>
                <h3>{resource.title}</h3>
                <p>{resource.description}</p>
                <div className="resource-readthis">
                  <strong style={{ fontSize: "0.68rem", color: "var(--text)" }}>Read this</strong>
                  <div style={{ marginTop: 2 }}>{resource.readThis}</div>
                </div>
                <div className="resource-weeks">
                  {resource.weeks.map((value) => (
                    <span className="resource-week" key={value}>Week {value}</span>
                  ))}
                  <Badge>{resource.topic}</Badge>
                </div>
                <a href={resource.url} target="_blank" rel="noreferrer noopener" className="btn btn-secondary btn-block btn-sm" style={{ marginTop: 12 }}>
                  Open resource <ExternalLink size={12} />
                </a>
              </article>
            );
          })}
        </div>
      )}

      <div style={{ display: "grid", gap: 16, marginTop: 20 }}>
        <Callout tone="tip" title="How to use an external resource without losing the week">
          Set a 20-minute limit, read only the section named in “Read this”, and return to the lesson to apply it. If a resource pulls you into a rabbit hole, bookmark it and move on. The practical is where the learning consolidates.
        </Callout>
        <section className="glass" style={{ padding: 18 }}>
          <div className="week-group-head">
            <Badge tone="violet"><Target size={11} /> Reading rhythm</Badge>
            <h3>Supplement, do not substitute</h3>
          </div>
          <div className="grid-3" style={{ marginTop: 4 }}>
            <div>
              <strong style={{ fontSize: "0.8rem" }}>Before the lesson</strong>
              <p className="muted" style={{ fontSize: "0.74rem", lineHeight: 1.55, marginTop: 3 }}>
                Skim the named section so the lesson vocabulary is familiar. Do not try to master it yet.
              </p>
            </div>
            <div>
              <strong style={{ fontSize: "0.8rem" }}>During the lesson</strong>
              <p className="muted" style={{ fontSize: "0.74rem", lineHeight: 1.55, marginTop: 3 }}>
                Keep the resource open as a reference. Prefer the lesson&apos;s worked examples and checks over copying code from the docs.
              </p>
            </div>
            <div>
              <strong style={{ fontSize: "0.8rem" }}>After the practical</strong>
              <p className="muted" style={{ fontSize: "0.74rem", lineHeight: 1.55, marginTop: 3 }}>
                Return to the resource to fill one specific gap you noticed. Write the gap as a note so revision has a target.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
