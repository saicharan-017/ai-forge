"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ChartNoAxesCombined,
  Command,
  FolderKanban,
  Library,
  ListChecks,
  Moon,
  Pause,
  Play,
  RefreshCw,
  Search,
  Settings,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { LESSONS, PROJECTS, RESOURCES } from "@/lib/curriculum";
import { buildSearchIndex, searchEntries, type SearchEntry } from "@/lib/search";
import { useForge } from "@/lib/store";
import { Kbd } from "@/components/ui";

interface ActionEntry {
  id: string;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  run: () => void;
  keywords: string;
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const settings = useForge((state) => state.settings);
  const timer = useForge((state) => state.timer);
  const todayDay = useForge((state) => state.todayDay);
  const updateSettings = useForge((state) => state.updateSettings);
  const startTimer = useForge((state) => state.startTimer);
  const pauseTimer = useForge((state) => state.pauseTimer);

  const index = useMemo(() => buildSearchIndex(LESSONS, PROJECTS, RESOURCES), []);

  const actions = useMemo<ActionEntry[]>(() => {
    return [
      {
        id: "action-theme",
        label: settings.theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
        subtitle: "Appearance",
        icon: settings.theme === "dark" ? <Sun size={14} /> : <Moon size={14} />,
        run: () => void updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" }),
        keywords: "theme dark light appearance",
      },
      {
        id: "action-sound",
        label: settings.soundEnabled ? "Mute sound effects" : "Enable sound effects",
        subtitle: "Preferences",
        icon: settings.soundEnabled ? <VolumeX size={14} /> : <Volume2 size={14} />,
        run: () => void updateSettings({ soundEnabled: !settings.soundEnabled }),
        keywords: "sound audio mute volume",
      },
      {
        id: "action-timer",
        label: timer.active ? "Pause study timer" : timer.seconds > 0 ? "Resume study timer" : "Start study timer",
        subtitle: "Focus",
        icon: timer.active ? <Pause size={14} /> : <Play size={14} />,
        run: () => (timer.active ? void pauseTimer() : startTimer(todayDay)),
        keywords: "timer focus start pause study",
      },
      {
        id: "action-today",
        label: "Continue today's lesson",
        subtitle: `Day ${todayDay}`,
        icon: <BookOpen size={14} />,
        run: () => router.push("/today"),
        keywords: "continue today lesson study",
      },
      {
        id: "action-revision",
        label: "Open smart revision",
        subtitle: "Flashcards and weak topics",
        icon: <RefreshCw size={14} />,
        run: () => router.push("/revision"),
        keywords: "revision flashcards review",
      },
      {
        id: "action-tests",
        label: "Open assessments",
        subtitle: "Daily, weekly and final tests",
        icon: <ListChecks size={14} />,
        run: () => router.push("/tests"),
        keywords: "tests exam assessment quiz",
      },
      {
        id: "action-settings",
        label: "Open settings",
        subtitle: "Preferences, data and accessibility",
        icon: <Settings size={14} />,
        run: () => router.push("/settings"),
        keywords: "settings preferences data export",
      },
    ];
  }, [settings.theme, settings.soundEnabled, timer.active, timer.seconds, todayDay, updateSettings, startTimer, pauseTimer, router]);

  const trimmed = query.trim().toLowerCase();
  const results = useMemo(() => {
    const pages = searchEntries(index, query, 12);
    const acts = trimmed
      ? actions.filter((action) => `${action.label} ${action.subtitle} ${action.keywords}`.toLowerCase().includes(trimmed))
      : actions.slice(0, 4);
    return { pages, acts };
  }, [index, query, actions, trimmed]);

  const flat = useMemo(
    () => [
      ...results.acts.map((action) => ({ kind: "action" as const, item: action })),
      ...results.pages.map((entry) => ({ kind: "page" as const, item: entry })),
    ],
    [results],
  );

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setCursor(0);
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setCursor((value) => Math.min(flat.length - 1, value + 1));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setCursor((value) => Math.max(0, value - 1));
      } else if (event.key === "Enter") {
        event.preventDefault();
        const target = flat[cursor];
        if (!target) return;
        if (target.kind === "action") {
          (target.item as ActionEntry).run();
        } else {
          router.push((target.item as SearchEntry).href);
        }
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, flat, cursor, onClose, router]);

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${cursor}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  if (!open) return null;

  const select = (target: (typeof flat)[number]) => {
    if (target.kind === "action") (target.item as ActionEntry).run();
    else router.push((target.item as SearchEntry).href);
    onClose();
  };

  const pageIcon = (entry: SearchEntry) => {
    switch (entry.kind) {
      case "lesson":
      case "section":
      case "glossary":
        return <BookOpen size={13} />;
      case "project":
        return <FolderKanban size={13} />;
      case "resource":
        return <Library size={13} />;
      case "question":
        return <ListChecks size={13} />;
      default:
        return <Command size={13} />;
    }
  };

  return (
    <div
      className="command-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => {
        // Handle Escape at render time as well as in the document effect, so closing
        // never depends on an effect having run first.
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
    >
      <div className="command" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="command-input-row">
          <Search size={17} />
          <input
            ref={inputRef}
            className="command-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search lessons, projects, pages, or actions…"
            aria-label="Search"
          />
          <Kbd>ESC</Kbd>
        </div>
        <div className="command-results" ref={listRef} role="listbox" aria-label="Results">
          {results.acts.length > 0 ? <div className="command-group-label">Actions</div> : null}
          {results.acts.map((action, i) => (
            <button
              key={action.id}
              type="button"
              data-index={i}
              className={`command-item${cursor === i ? " active" : ""}`}
              onMouseEnter={() => setCursor(i)}
              onClick={() => select({ kind: "action", item: action })}
              role="option"
              aria-selected={cursor === i}
            >
              <span className="icon-box">{action.icon}</span>
              <span className="command-item-copy">
                <strong>{action.label}</strong>
                <span>{action.subtitle}</span>
              </span>
            </button>
          ))}
          {results.pages.length > 0 ? <div className="command-group-label">Search results</div> : null}
          {results.pages.map((entry, i) => {
            const idx = results.acts.length + i;
            return (
              <button
                key={entry.id}
                type="button"
                data-index={idx}
                className={`command-item${cursor === idx ? " active" : ""}`}
                onMouseEnter={() => setCursor(idx)}
                onClick={() => select({ kind: "page", item: entry })}
                role="option"
                aria-selected={cursor === idx}
              >
                <span className="icon-box">{pageIcon(entry)}</span>
                <span className="command-item-copy">
                  <strong>{entry.title}</strong>
                  <span>{entry.subtitle}</span>
                </span>
              </button>
            );
          })}
          {flat.length === 0 ? (
            <div className="empty" style={{ border: 0 }}>
              <strong>No matches</strong>
              <p>Try a lesson topic, a project name, or an action such as “theme”.</p>
            </div>
          ) : null}
        </div>
        <div className="command-footer">
          <span><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
          <span><Kbd>↵</Kbd> open</span>
          <span><Kbd>ESC</Kbd> close</span>
          <span style={{ marginLeft: "auto" }}><ChartNoAxesCombined size={12} /> Local index</span>
        </div>
      </div>
    </div>
  );
}
