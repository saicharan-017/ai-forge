"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Command, Flame, Pause, Play, Timer, X } from "lucide-react";
import { useForge } from "@/lib/store";
import { formatClock, formatXP } from "@/lib/format";
import { NAV_GROUPS, isActivePath } from "./nav";
import { ProgressBar } from "@/components/ui";

export function Sidebar({
  open,
  collapsed,
  onNavigate,
}: {
  open: boolean;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const stats = useForge((state) => state.stats);
  const timer = useForge((state) => state.timer);
  const todayDay = useForge((state) => state.todayDay);
  const startTimer = useForge((state) => state.startTimer);
  const pauseTimer = useForge((state) => state.pauseTimer);

  const openCommandPalette = () => {
    onNavigate();
    window.dispatchEvent(new CustomEvent("forge:command"));
  };

  return (
    <aside
      id="primary-navigation"
      className={`sidebar${open ? " open" : ""}${collapsed ? " collapsed" : ""}`}
      aria-label="Primary navigation"
    >
      <button type="button" className="sidebar-close" aria-label="Close menu" onClick={onNavigate}>
        <X size={17} />
      </button>

      <Link href="/" className="sidebar-brand" onClick={onNavigate}>
        <span className="brand-mark">
          <Flame size={19} />
        </span>
        <span className="brand-copy">
          <strong>AI FORGE</strong>
          <span>Learn · Practice · Build</span>
        </span>
      </Link>

      <div className="sidebar-scroll">
        {NAV_GROUPS.map((group) => (
          <div className="nav-group" key={group.label || "primary"}>
            {group.label ? <div className="nav-label">{group.label}</div> : null}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-item${active ? " active" : ""}`}
                  aria-current={active ? "page" : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  title={item.label}
                  onClick={onNavigate}
                >
                  <Icon />
                  <span>{item.label}</span>
                  {item.href === "/today" ? <span className="nav-count">{stats.completedDays}/40</span> : null}
                </Link>
              );
            })}
          </div>
        ))}

        <button
          type="button"
          className="nav-item nav-more"
          onClick={openCommandPalette}
          aria-label="All pages"
          title="All pages"
        >
          <Command />
          <span>All pages</span>
          <span className="nav-count">⌘K</span>
        </button>
      </div>

      <div className="sidebar-footer">
        <div className="level-mini">
          <div className="level-mini-head">
            <strong>{stats.level.name}</strong>
            <span>{formatXP(stats.totalXP)}</span>
          </div>
          <ProgressBar value={Math.round(stats.level.progress * 100)} size="thin" label="Level progress" />
        </div>
        <div className="sidebar-timer">
          <Timer size={14} style={{ color: timer.active ? "var(--violet-bright)" : "var(--text-tertiary)" }} />
          <span>{timer.active ? "Focus session" : timer.seconds > 0 ? "Paused session" : "Study timer"}</span>
          <strong>{formatClock(timer.seconds)}</strong>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm"
            style={{ width: 26, height: 26, minHeight: 26 }}
            aria-label={timer.active ? "Pause study timer" : timer.seconds > 0 ? "Resume study timer" : "Start study timer"}
            title={timer.active ? "Pause study timer" : timer.seconds > 0 ? "Resume study timer" : "Start study timer"}
            onClick={() => (timer.active ? void pauseTimer() : startTimer(todayDay))}
          >
            {timer.active ? <Pause size={13} /> : <Play size={13} />}
          </button>
        </div>
      </div>
    </aside>
  );
}
