import { describe, expect, it } from "vitest";
import { dueCards, isDue, nextReview } from "@/lib/srs";
import { weekdayOf } from "@/lib/date";
import type { FlashcardState } from "@/lib/types";

function card(overrides: Partial<FlashcardState> = {}): FlashcardState {
  return {
    id: "card-1",
    dayId: 1,
    term: "Variable",
    definition: "A named reference to a value.",
    dueDate: "2026-12-01",
    intervalDays: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
    createdAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("spaced repetition", () => {
  it("treats a new card as due", () => {
    expect(isDue(card({ lastReviewedAt: undefined }), "2026-12-06")).toBe(true);
  });

  it("resets to one day and lowers ease on Again", () => {
    const next = nextReview({ intervalDays: 7, ease: 2.5 }, "again");
    expect(next.intervalDays).toBe(1);
    expect(next.ease).toBeCloseTo(2.3, 5);
    expect(weekdayOf(next.dueDate)).toBeLessThanOrEqual(5);
  });

  it("moves through the 1, 3, 7, 14 day steps on Good", () => {
    expect(nextReview({ intervalDays: 0, ease: 2.5 }, "good").intervalDays).toBe(1);
    expect(nextReview({ intervalDays: 1, ease: 2.5 }, "good").intervalDays).toBe(3);
    expect(nextReview({ intervalDays: 3, ease: 2.5 }, "good").intervalDays).toBe(7);
    expect(nextReview({ intervalDays: 7, ease: 2.5 }, "good").intervalDays).toBe(14);
  });

  it("moves faster on Easy and never schedules a weekend review", () => {
    const next = nextReview({ intervalDays: 7, ease: 2.5 }, "easy");
    expect(next.intervalDays).toBeGreaterThan(14);
    expect(next.ease).toBeLessThanOrEqual(3.5);
    expect(weekdayOf(next.dueDate)).toBeLessThanOrEqual(5);
  });

  it("sorts due cards by due date and excludes future cards", () => {
    const cards = [
      card({ id: "later", dueDate: "2026-12-05", lastReviewedAt: "2026-12-01T00:00:00.000Z" }),
      card({ id: "sooner", dueDate: "2026-12-02", lastReviewedAt: "2026-12-01T00:00:00.000Z" }),
      card({ id: "future", dueDate: "2026-12-20", lastReviewedAt: "2026-12-01T00:00:00.000Z" }),
    ];
    expect(dueCards(cards, "2026-12-10").map((item) => item.id)).toEqual(["sooner", "later"]);
  });
});
