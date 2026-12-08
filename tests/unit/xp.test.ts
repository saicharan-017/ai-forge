import { describe, expect, it } from "vitest";
import { ledgerId, levelForXP, LEVELS, XP_AMOUNTS } from "@/lib/xp";

describe("XP and levels", () => {
  it("uses the documented XP amounts", () => {
    expect(XP_AMOUNTS).toMatchObject({
      lesson: 20,
      practice: 10,
      coding: 25,
      "daily-quiz": 20,
      "weekly-assessment": 100,
      project: 150,
    });
  });

  it("starts at Explorer and reports progress to the next level", () => {
    const level = levelForXP(0);
    expect(level.name).toBe("Explorer");
    expect(level.index).toBe(0);
    expect(level.next?.name).toBe(LEVELS[1].name);
    expect(level.progress).toBe(0);
    expect(level.toNext).toBe(LEVELS[1].minXP);
  });

  it("advances at exact thresholds", () => {
    expect(levelForXP(LEVELS[1].minXP).name).toBe(LEVELS[1].name);
    expect(levelForXP(LEVELS[1].minXP - 1).name).toBe(LEVELS[0].name);
    expect(levelForXP(LEVELS[LEVELS.length - 1].minXP).name).toBe(LEVELS[LEVELS.length - 1].name);
  });

  it("reports full progress and no next level at the top", () => {
    const top = levelForXP(999999);
    expect(top.next).toBeUndefined();
    expect(top.progress).toBe(1);
    expect(top.toNext).toBe(0);
  });

  it("builds stable ledger ids", () => {
    expect(ledgerId("lesson", "12")).toBe("lesson:12");
    expect(ledgerId("project", "p1:m1")).toBe("project:p1:m1");
  });
});
