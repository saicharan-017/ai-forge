import type { Lesson, Project } from "./types";

export interface SearchEntry {
  id: string;
  kind: "page" | "lesson" | "section" | "glossary" | "project" | "resource" | "question";
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
}

export const STATIC_PAGES: SearchEntry[] = [
  { id: "page-overview", kind: "page", title: "Overview", subtitle: "Dashboard and today's objective", href: "/", keywords: "dashboard home overview progress" },
  { id: "page-roadmap", kind: "page", title: "My Roadmap", subtitle: "40-day study calendar", href: "/roadmap", keywords: "calendar schedule missed reschedule" },
  { id: "page-today", kind: "page", title: "Today's Learning", subtitle: "Current study session and timer", href: "/today", keywords: "today study timer session" },
  { id: "page-lessons", kind: "page", title: "Lessons Library", subtitle: "All 40 lessons", href: "/lessons", keywords: "lessons library curriculum" },
  { id: "page-playground", kind: "page", title: "Coding Playground", subtitle: "Python, JavaScript, HTML, CSS, SQL", href: "/playground", keywords: "code editor compiler python javascript sql" },
  { id: "page-practice", kind: "page", title: "Practice Zone", subtitle: "Question bank and coding drills", href: "/practice", keywords: "practice questions exercises" },
  { id: "page-tests", kind: "page", title: "Tests and Exams", subtitle: "Daily, weekly, final assessments", href: "/tests", keywords: "tests exam assessment quiz" },
  { id: "page-projects", kind: "page", title: "Projects", subtitle: "Guided projects and capstone", href: "/projects", keywords: "projects capstone milestones" },
  { id: "page-revision", kind: "page", title: "Smart Revision", subtitle: "Flashcards and weak topics", href: "/revision", keywords: "revision flashcards spaced repetition" },
  { id: "page-notes", kind: "page", title: "My Notes", subtitle: "Personal notebook and highlights", href: "/notes", keywords: "notes bookmarks highlights" },
  { id: "page-analytics", kind: "page", title: "Analytics", subtitle: "Real learning metrics", href: "/analytics", keywords: "analytics stats hours xp" },
  { id: "page-achievements", kind: "page", title: "Achievements", subtitle: "Milestones and badges", href: "/achievements", keywords: "achievements rewards badges xp levels" },
  { id: "page-resources", kind: "page", title: "Learning Resources", subtitle: "Curated official documentation", href: "/resources", keywords: "resources links documentation" },
  { id: "page-settings", kind: "page", title: "Settings", subtitle: "Preferences, data, accessibility", href: "/settings", keywords: "settings theme sound export import reset" },
];

export function buildSearchIndex(lessons: Lesson[], projects: Project[], resources: { id: string; title: string; provider: string; description: string; weeks: number[] }[]): SearchEntry[] {
  const entries: SearchEntry[] = [...STATIC_PAGES];
  for (const lesson of lessons) {
    entries.push({
      id: `lesson-${lesson.day}`,
      kind: "lesson",
      title: `Day ${lesson.day}: ${lesson.title}`,
      subtitle: `Week ${lesson.week} · ${lesson.subtitle}`,
      href: `/lessons/${lesson.day}`,
      keywords: `${lesson.title} ${lesson.subtitle} ${lesson.domains.join(" ")} ${lesson.objectives.join(" ")} ${lesson.cheatsheet
        .map((item) => `${item.term} ${item.def}`)
        .join(" ")}`,
    });
    for (const section of lesson.sections) {
      entries.push({
        id: `lesson-${lesson.day}-${section.id}`,
        kind: "section",
        title: section.title,
        subtitle: `Day ${lesson.day} · ${lesson.title}`,
        href: `/lessons/${lesson.day}#${section.id}`,
        keywords: `${section.title} ${lesson.title} ${section.blocks
          .map((block) => ("content" in block ? String(block.content) : ""))
          .join(" ")}`,
      });
    }
    for (const item of lesson.glossary) {
      entries.push({
        id: `glossary-${lesson.day}-${item.term}`,
        kind: "glossary",
        title: item.term,
        subtitle: `Day ${lesson.day} · ${lesson.title}`,
        href: `/lessons/${lesson.day}`,
        keywords: `${item.term} ${item.def} glossary`,
      });
    }
  }
  for (const project of projects) {
    entries.push({
      id: `project-${project.id}`,
      kind: "project",
      title: project.title,
      subtitle: `Week ${project.week} · ${project.difficulty}`,
      href: `/projects/${project.id}`,
      keywords: `${project.title} ${project.tagline} ${project.objectives.join(" ")} ${project.features.join(" ")} capstone project`,
    });
  }
  for (const resource of resources) {
    entries.push({
      id: `resource-${resource.id}`,
      kind: "resource",
      title: resource.title,
      subtitle: `${resource.provider} · ${resource.description}`,
      href: `/resources#${resource.id}`,
      keywords: `${resource.title} ${resource.provider} ${resource.description} resource`,
    });
  }
  return entries;
}

export function searchEntries(entries: SearchEntry[], query: string, limit = 18): SearchEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return entries.slice(0, 8);
  const tokens = normalized.split(/\s+/).filter(Boolean);
  const scored = entries
    .map((entry) => {
      const title = entry.title.toLowerCase();
      const haystack = `${title} ${entry.subtitle} ${entry.keywords}`.toLowerCase();
      if (!tokens.every((token) => haystack.includes(token))) return null;
      let score = 0;
      for (const token of tokens) {
        if (title.startsWith(token)) score += 12;
        else if (title.includes(token)) score += 8;
        else if (entry.subtitle.toLowerCase().includes(token)) score += 3;
        else score += 1;
      }
      const kindBonus = entry.kind === "lesson" ? 2 : entry.kind === "page" ? 3 : 0;
      return { entry, score: score + kindBonus };
    })
    .filter((value): value is { entry: SearchEntry; score: number } => Boolean(value))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  return scored.map((item) => item.entry);
}
