import { describe, expect, it } from "vitest";
import { addDays, daysBetween, shiftOffWeekend, startOfWeekKey, weekdayOf } from "@/lib/date";

describe("date helpers", () => {
  it("adds days across month boundaries", () => {
    expect(addDays("2026-01-30", 3)).toBe("2026-02-02");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("uses ISO weekday numbers with Monday as 1", () => {
    // 2026-12-07 is a Monday, 2026-12-12 a Saturday, 2026-12-13 a Sunday.
    expect(weekdayOf("2026-12-07")).toBe(1);
    expect(weekdayOf("2026-12-11")).toBe(5);
    expect(weekdayOf("2026-12-12")).toBe(6);
    expect(weekdayOf("2026-12-13")).toBe(7);
  });

  it("moves weekend dates to the next Monday and leaves weekdays alone", () => {
    expect(shiftOffWeekend("2026-12-11")).toBe("2026-12-11");
    expect(shiftOffWeekend("2026-12-12")).toBe("2026-12-14");
    expect(shiftOffWeekend("2026-12-13")).toBe("2026-12-14");
  });

  it("counts whole days between keys", () => {
    expect(daysBetween("2026-12-07", "2026-12-11")).toBe(4);
    expect(daysBetween("2026-12-11", "2026-12-07")).toBe(-4);
  });

  it("returns the Monday that starts the week", () => {
    expect(startOfWeekKey("2026-12-10")).toBe("2026-12-07");
    expect(startOfWeekKey("2026-12-13")).toBe("2026-12-07");
  });
});
