import {
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardCheck,
  Code2,
  FolderKanban,
  LayoutDashboard,
  NotebookPen,
  RefreshCw,
  Settings,
  Target,
  Trophy,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  shortcut?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * Five primary destinations. Everything else stays reachable through the
 * command palette ("All pages") and contextual links inside each screen.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "",
    items: [
      { href: "/", label: "Home", icon: LayoutDashboard, shortcut: "G O" },
      { href: "/today", label: "Learn", icon: BookOpen, shortcut: "G T" },
      { href: "/playground", label: "Practice", icon: Code2 },
      { href: "/analytics", label: "Progress", icon: ChartNoAxesCombined },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export const MOBILE_NAV: NavItem[] = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/today", label: "Learn", icon: BookOpen },
  { href: "/playground", label: "Practice", icon: Code2 },
  { href: "/analytics", label: "Progress", icon: ChartNoAxesCombined },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function titleForPath(pathname: string): { section: string; title: string } {
  const map: Record<string, string> = {
    "/": "Home",
    "/today": "Learn",
    "/roadmap": "My Roadmap",
    "/lessons": "Lessons",
    "/playground": "Practice",
    "/practice": "Practice",
    "/tests": "Tests & Exams",
    "/projects": "Projects",
    "/revision": "Smart Revision",
    "/notes": "Notes & Highlights",
    "/analytics": "Progress",
    "/achievements": "Achievements",
    "/resources": "Resources",
    "/settings": "Settings",
  };
  if (pathname.startsWith("/lessons/")) {
    const day = pathname.split("/")[2];
    return { section: "Lessons", title: `Day ${day}` };
  }
  if (pathname.startsWith("/projects/")) {
    return { section: "Projects", title: "Project workspace" };
  }
  if (pathname.startsWith("/tests/")) {
    return { section: "Tests & Exams", title: "Assessment" };
  }
  return { section: "AI FORGE", title: map[pathname] ?? "Workspace" };
}

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const ACHIEVEMENT_ICONS: Record<string, LucideIcon> = {
  Footprints: Target,
  Flame: Trophy,
  ClipboardCheck,
  ListChecks: ClipboardCheck,
  Code2,
  CalendarCheck: CalendarDays,
  Gauge: ChartNoAxesCombined,
  TrendingUp: ChartNoAxesCombined,
  Activity: ChartNoAxesCombined,
  Zap: Trophy,
  Sparkles: Trophy,
  Flag: Trophy,
  FolderCheck: FolderKanban,
  RefreshCw,
  NotebookPen,
  GraduationCap: Trophy,
};
