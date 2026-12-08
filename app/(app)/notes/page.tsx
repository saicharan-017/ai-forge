"use client";

import Link from "next/link";
import {
  Bookmark,
  BookOpen,
  Highlighter,
  NotebookPen,
  Plus,
  Save,
  Trash2,
  ArrowRight,
  FileText,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  Callout,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  StatCard,
  cn,
} from "@/components/ui";
import { getLesson } from "@/lib/curriculum";
import { relativeTime } from "@/lib/date";
import { useForge } from "@/lib/store";

type Tab = "notes" | "highlights" | "bookmarks";

interface Draft {
  id: string | null;
  title: string;
  body: string;
  dayId?: number;
}

const EMPTY_DRAFT: Draft = { id: null, title: "", body: "" };

export default function NotesPage() {
  const notes = useForge((state) => state.notes);
  const highlights = useForge((state) => state.highlights);
  const bookmarks = useForge((state) => state.bookmarks);
  const addNote = useForge((state) => state.addNote);
  const updateNote = useForge((state) => state.updateNote);
  const deleteNote = useForge((state) => state.deleteNote);
  const removeHighlight = useForge((state) => state.removeHighlight);
  const toggleBookmark = useForge((state) => state.toggleBookmark);
  const addToast = useForge((state) => state.addToast);

  const [tab, setTab] = useState<Tab>("notes");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [search, setSearch] = useState("");

  const sortedNotes = useMemo(
    () => [...notes].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)),
    [notes],
  );
  const filteredNotes = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return sortedNotes;
    return sortedNotes.filter((note) => `${note.title} ${note.body}`.toLowerCase().includes(term));
  }, [sortedNotes, search]);

  const selected = selectedId && selectedId !== "new" ? notes.find((note) => note.id === selectedId) ?? null : null;

  useEffect(() => {
    if (selectedId !== null || notes.length === 0) return;
    const first = [...notes].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0];
    setSelectedId(first.id);
    setDraft({ id: first.id, title: first.title, body: first.body, dayId: first.dayId });
  }, [notes, selectedId]);

  const pick = (id: string) => {
    const note = notes.find((item) => item.id === id);
    if (!note) return;
    setSelectedId(id);
    setDraft({ id: note.id, title: note.title, body: note.body, dayId: note.dayId });
  };

  const startNew = () => {
    setSelectedId("new");
    setDraft(EMPTY_DRAFT);
  };

  const save = async () => {
    const title = draft.title.trim() || "Untitled note";
    if (draft.id) {
      await updateNote(draft.id, { title, body: draft.body });
      setDraft((value) => ({ ...value, title }));
      addToast({ tone: "success", title: "Note saved", message: title });
    } else {
      const id = await addNote({ dayId: draft.dayId, title, body: draft.body });
      if (id) {
        setSelectedId(id);
        setDraft((value) => ({ ...value, id, title }));
        addToast({ tone: "success", title: "Note created", message: title });
      }
    }
  };

  const remove = async () => {
    if (!draft.id) return;
    await deleteNote(draft.id);
    setSelectedId(null);
    setDraft(EMPTY_DRAFT);
  };

  const lessonsWithNotes = new Set(notes.map((note) => note.dayId).filter((day): day is number => typeof day === "number")).size;

  return (
    <div>
      <PageHeader
        eyebrow="Notes & highlights"
        title="Your thinking, kept in one place"
        description="Write notes while a lesson is fresh, capture highlights from any section, and bookmark anything you want to revisit. Everything is stored on this device and is included in your data export."
        actions={
          <Button variant="primary" icon={<Plus size={15} />} onClick={startNew}>
            New note
          </Button>
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Notes" value={`${notes.length}`} icon={<NotebookPen size={15} />} hint={`${lessonsWithNotes} lessons referenced`} />
        <StatCard label="Highlights" value={`${highlights.length}`} icon={<Highlighter size={15} />} hint="Saved from lesson sections" />
        <StatCard label="Bookmarks" value={`${bookmarks.length}`} icon={<Bookmark size={15} />} hint="Lessons, sections, resources" />
        <StatCard label="Last note" value={sortedNotes[0] ? relativeTime(sortedNotes[0].updatedAt) : "—"} icon={<FileText size={15} />} hint={sortedNotes[0]?.title ?? "No notes yet"} />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap", marginBottom: 16 }}>
        <Button size="sm" variant={tab === "notes" ? "primary" : "ghost"} icon={<NotebookPen size={13} />} onClick={() => setTab("notes")}>
          Notes
        </Button>
        <Button size="sm" variant={tab === "highlights" ? "primary" : "ghost"} icon={<Highlighter size={13} />} onClick={() => setTab("highlights")}>
          Highlights
        </Button>
        <Button size="sm" variant={tab === "bookmarks" ? "primary" : "ghost"} icon={<Bookmark size={13} />} onClick={() => setTab("bookmarks")}>
          Bookmarks
        </Button>
      </div>

      {tab === "notes" ? (
        <div className="notes-layout">
          <div className="glass" style={{ padding: 14 }}>
            <input
              className="input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search notes"
              aria-label="Search notes"
              style={{ marginBottom: 10 }}
            />
            {filteredNotes.length === 0 ? (
              <p className="muted" style={{ fontSize: "0.74rem", padding: "6px 4px", lineHeight: 1.55 }}>
                {notes.length === 0 ? "No notes yet. Start with the button above." : "No notes match that search."}
              </p>
            ) : (
              <div className="notes-list">
                {filteredNotes.map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    className={cn("note-select", selectedId === note.id && "active")}
                    onClick={() => pick(note.id)}
                  >
                    <strong>{note.title}</strong>
                    <span>
                      {note.dayId ? `Day ${note.dayId}` : "Notebook"} · {relativeTime(note.updatedAt)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <section className="glass note-editor">
            <div className="note-editor-head">
              <div>
                <div className="eyebrow"><NotebookPen size={12} /> {selected ? `Editing note · ${selected.dayId ? `Day ${selected.dayId}` : "Notebook"}` : "New note"}</div>
                <h3 style={{ fontSize: "0.95rem", marginTop: 3 }}>{selected ? selected.title : draft.id ? "Note" : "Capture a thought"}</h3>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {draft.id ? (
                  <Button size="sm" variant="ghost" icon={<Trash2 size={13} />} onClick={() => setConfirmDelete(true)}>
                    Delete
                  </Button>
                ) : null}
                <Button size="sm" variant="primary" icon={<Save size={13} />} onClick={() => void save()} disabled={!draft.title.trim() && !draft.body.trim()}>
                  {draft.id ? "Save changes" : "Create note"}
                </Button>
              </div>
            </div>

            <label className="field-label" htmlFor="note-title">Title</label>
            <input
              id="note-title"
              className="input"
              value={draft.title}
              onChange={(event) => setDraft((value) => ({ ...value, title: event.target.value }))}
              placeholder="What is this note about?"
            />

            <label className="field-label" htmlFor="note-day" style={{ marginTop: 10 }}>Attach to a lesson (optional)</label>
            <select
              id="note-day"
              className="select"
              value={draft.dayId ?? ""}
              onChange={(event) => setDraft((value) => ({ ...value, dayId: event.target.value ? Number(event.target.value) : undefined }))}
            >
              <option value="">Notebook only</option>
              {Array.from({ length: 40 }, (_, index) => index + 1).map((day) => (
                <option key={day} value={day}>Day {day} · {getLesson(day)?.title ?? "Lesson"}</option>
              ))}
            </select>

            <label className="field-label" htmlFor="note-body" style={{ marginTop: 10 }}>Note</label>
            <textarea
              id="note-body"
              className="textarea"
              rows={12}
              value={draft.body}
              onChange={(event) => setDraft((value) => ({ ...value, body: event.target.value }))}
              placeholder="Write in your own words: what clicked, what is still unclear, and what you want to build with it."
            />

            {selected ? (
              <p className="muted" style={{ fontSize: "0.68rem", marginTop: 8 }}>
                Created {relativeTime(selected.createdAt)} · Updated {relativeTime(selected.updatedAt)}
              </p>
            ) : null}
          </section>
        </div>
      ) : null}

      {tab === "highlights" ? (
        <div>
          {highlights.length === 0 ? (
            <EmptyState
              icon={<Highlighter size={20} />}
              title="No highlights yet"
              action={<Link href="/lessons" className="btn btn-secondary"><BookOpen size={14} /> Open a lesson</Link>}
            >
              Select text inside any lesson section and save it as a highlight. Highlights appear here with a link back to the exact section.
            </EmptyState>
          ) : (
            <div className="highlight-grid">
              {highlights.map((highlight) => (
                <div key={highlight.id} className="glass" style={{ padding: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <Badge tone="violet">Day {highlight.dayId}</Badge>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon btn-sm"
                      aria-label="Delete highlight"
                      onClick={() => void removeHighlight(highlight.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <p style={{ fontSize: "0.82rem", lineHeight: 1.6, color: "var(--text-secondary)", marginTop: 10 }}>
                    “{highlight.text}”
                  </p>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 10 }}>
                    <span className="muted" style={{ fontSize: "0.66rem" }}>{relativeTime(highlight.createdAt)}</span>
                    <Link href={`/lessons/${highlight.dayId}#${highlight.sectionId}`} className="card-link">
                      Open section <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {tab === "bookmarks" ? (
        <div>
          {bookmarks.length === 0 ? (
            <EmptyState
              icon={<Bookmark size={20} />}
              title="No bookmarks yet"
              action={<Link href="/lessons" className="btn btn-secondary"><BookOpen size={14} /> Browse lessons</Link>}
            >
              Bookmark lessons, sections, questions, or resources while you study. Bookmarks are a fast way back to the parts you want to revisit.
            </EmptyState>
          ) : (
            <div className="glass" style={{ padding: 16 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {bookmarks.map((bookmark) => (
                  <div
                    key={bookmark.id}
                    style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 6px", borderBottom: "1px solid var(--border-soft)", flexWrap: "wrap" }}
                  >
                    <Badge tone="violet">{bookmark.kind}</Badge>
                    <div style={{ flex: 1, minWidth: 160 }}>
                      <strong style={{ fontSize: "0.8rem", display: "block" }}>{bookmark.label}</strong>
                      <span className="muted" style={{ fontSize: "0.67rem" }}>{relativeTime(bookmark.createdAt)}</span>
                    </div>
                    <Link href={bookmark.href} className="btn btn-secondary btn-sm">
                      Open <ArrowRight size={12} />
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={<Trash2 size={13} />}
                      onClick={() => void toggleBookmark(bookmark.kind, bookmark.refId, bookmark.label, bookmark.href)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}

      <div style={{ marginTop: 18 }}>
        <Callout tone="info" title="Notes are part of your export">
          Personal notes, highlights, and bookmarks live in the same local database as your lessons and assessments. Use Settings → Data to export a JSON backup, or import it on another browser.
        </Callout>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => void remove()}
        title="Delete this note?"
        description="The note will be removed from this device. This cannot be undone, but it does not affect lesson completion or assessment history."
        confirmLabel="Delete note"
        tone="danger"
      />
    </div>
  );
}
