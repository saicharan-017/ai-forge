// Date helpers deliberately work with local calendar dates to avoid timezone drift.

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1, 12, 0, 0, 0);
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function addDays(key: string, days: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function weekdayOf(key: string): number {
  const day = parseDateKey(key).getDay();
  return day === 0 ? 7 : day; // ISO: Monday = 1 ... Sunday = 7
}

export function isWeekendKey(key: string): boolean {
  return weekdayOf(key) >= 6;
}

export function startOfWeekKey(key: string): string {
  const weekday = weekdayOf(key);
  return addDays(key, -(weekday - 1));
}

export function formatDateKey(key: string, opts?: Intl.DateTimeFormatOptions): string {
  return parseDateKey(key).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...opts,
  });
}

export function formatShort(key: string): string {
  return parseDateKey(key).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatLong(key: string): string {
  return parseDateKey(key).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function daysBetween(a: string, b: string): number {
  const ms = parseDateKey(b).getTime() - parseDateKey(a).getTime();
  return Math.round(ms / 86400000);
}

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatShort(iso.slice(0, 10));
}

export function weekdayName(n: number): string {
  return ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][n - 1] ?? "";
}

export function nextWeekday(key: string, weekdays: number[]): string {
  let candidate = key;
  for (let i = 0; i < 14; i += 1) {
    if (weekdays.includes(weekdayOf(candidate))) return candidate;
    candidate = addDays(candidate, 1);
  }
  return candidate;
}

export function shiftOffWeekend(key: string): string {
  const weekday = weekdayOf(key);
  if (weekday === 6) return addDays(key, 2);
  if (weekday === 7) return addDays(key, 1);
  return key;
}

export function monthLabel(key: string): string {
  return parseDateKey(key).toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

export function monthGrid(anchor: string): { date: string; inMonth: boolean }[] {
  const base = parseDateKey(anchor);
  const first = new Date(base.getFullYear(), base.getMonth(), 1, 12);
  const offset = (first.getDay() + 6) % 7; // Monday-first grid
  const start = new Date(first);
  start.setDate(first.getDate() - offset);
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    return { date: toDateKey(date), inMonth: date.getMonth() === base.getMonth() };
  });
}
