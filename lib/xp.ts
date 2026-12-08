import type { XPKind } from "./types";

export const XP_AMOUNTS: Record<Exclude<XPKind, "achievement">, number> = {
  lesson: 20,
  practice: 10,
  coding: 25,
  "daily-quiz": 20,
  "weekly-assessment": 100,
  project: 150,
};

export const XP_LABELS: Record<Exclude<XPKind, "achievement">, string> = {
  lesson: "Lesson completed",
  practice: "Practical completed",
  coding: "Coding challenge passed",
  "daily-quiz": "Daily quiz passed",
  "weekly-assessment": "Weekly assessment passed",
  project: "Project milestone completed",
};

export interface LevelDef {
  name: string;
  minXP: number;
}

export const LEVELS: LevelDef[] = [
  { name: "Explorer", minXP: 0 },
  { name: "Programming Apprentice", minXP: 200 },
  { name: "Web Developer", minXP: 500 },
  { name: "Full-Stack Builder", minXP: 1000 },
  { name: "AI Application Developer", minXP: 1800 },
  { name: "AI Product Builder", minXP: 3000 },
];

export function levelForXP(xp: number): { index: number; name: string; next?: LevelDef; progress: number; toNext: number } {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].minXP) index = i;
  }
  const current = LEVELS[index];
  const next = LEVELS[index + 1];
  const span = next ? next.minXP - current.minXP : 0;
  const progress = next ? Math.min(1, Math.max(0, (xp - current.minXP) / span)) : 1;
  return { index, name: current.name, next, progress, toNext: next ? Math.max(0, next.minXP - xp) : 0 };
}

export function ledgerId(kind: XPKind, refId: string): string {
  return `${kind}:${refId}`;
}
