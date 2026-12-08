"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Moon, Search, Sun, Zap } from "lucide-react";
import { useForge } from "@/lib/store";
import { Kbd } from "@/components/ui";
import { titleForPath } from "./nav";

const COMPACT_QUERY = "(max-width: 980px)";

function subscribeToCompact(onChange: () => void) {
  const query = window.matchMedia(COMPACT_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useCompactNav() {
  return useSyncExternalStore(
    subscribeToCompact,
    () => window.matchMedia(COMPACT_QUERY).matches,
    () => false,
  );
}

export function Topbar({
  menuOpen,
  sidebarCollapsed,
  onToggleNavigation,
  onOpenCommand,
}: {
  menuOpen: boolean;
  sidebarCollapsed: boolean;
  onToggleNavigation: () => void;
  onOpenCommand: () => void;
}) {
  const pathname = usePathname();
  const settings = useForge((state) => state.settings);
  const stats = useForge((state) => state.stats);
  const updateSettings = useForge((state) => state.updateSettings);
  const crumbs = titleForPath(pathname);
  const compact = useCompactNav();
  const navExpanded = compact ? menuOpen : !sidebarCollapsed;
  const navLabel = compact
    ? menuOpen
      ? "Close navigation"
      : "Open navigation"
    : sidebarCollapsed
      ? "Expand sidebar"
      : "Collapse sidebar";

  return (
    <header className="topbar">
      <button
        type="button"
        className="topbar-icon sidebar-toggle"
        onClick={onToggleNavigation}
        aria-label={navLabel}
        title={navLabel}
        aria-expanded={navExpanded}
        aria-controls="primary-navigation"
      >
        <Menu />
      </button>

      <div className="topbar-breadcrumb">
        <span>{crumbs.section}</span>
        <ChevronRight aria-hidden="true" />
        <strong className="truncate">{crumbs.title}</strong>
      </div>

      <div className="topbar-spacer" />

      <button type="button" className="search-trigger" onClick={onOpenCommand} aria-label="Open command palette">
        <Search size={14} />
        <span>Search or jump to…</span>
        <Kbd>Ctrl K</Kbd>
      </button>

      <div className="topbar-stat" title="Verified learning XP">
        <Zap />
        <span>{stats.totalXP.toLocaleString()}</span>
      </div>

      <button
        type="button"
        className="topbar-icon"
        aria-label={settings.theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        title={settings.theme === "dark" ? "Light theme" : "Dark theme"}
        onClick={() => void updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })}
      >
        {settings.theme === "dark" ? <Sun /> : <Moon />}
      </button>
    </header>
  );
}
