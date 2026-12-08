import { addDays, shiftOffWeekend, todayKey } from "./date";
import type { FlashcardRating, FlashcardState } from "./types";

const STEPS = [1, 3, 7, 14, 30, 60];

export function nextReview(
  state: Pick<FlashcardState, "intervalDays" | "ease">,
  rating: FlashcardRating,
): { intervalDays: number; ease: number; dueDate: string } {
  let ease = state.ease || 2.5;
  let interval = state.intervalDays || 0;
  switch (rating) {
    case "again":
      interval = 1;
      ease = Math.max(1.3, ease - 0.2);
      break;
    case "hard":
      interval = interval < 1 ? 1 : Math.max(1, Math.round(interval * 1.2));
      ease = Math.max(1.3, ease - 0.05);
      break;
    case "good": {
      const next = STEPS.find((step) => step > interval);
      interval = next ?? Math.min(120, Math.max(1, Math.round((interval || 1) * 2.2)));
      ease = Math.min(3.2, ease + 0.05);
      break;
    }
    case "easy": {
      const nextIndex = STEPS.findIndex((step) => step > interval);
      interval = nextIndex >= 0 ? (STEPS[nextIndex + 2] ?? STEPS[STEPS.length - 1]) : Math.min(150, Math.round((interval || 1) * 2.5));
      ease = Math.min(3.5, ease + 0.15);
      break;
    }
  }
  const due = shiftOffWeekend(addDays(todayKey(), interval));
  return { intervalDays: interval, ease, dueDate: due };
}

export function isDue(state: FlashcardState, today = todayKey()): boolean {
  return !state.lastReviewedAt || state.dueDate <= today;
}

export function dueCards(cards: FlashcardState[], today = todayKey()): FlashcardState[] {
  return cards
    .filter((card) => isDue(card, today))
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0));
}
