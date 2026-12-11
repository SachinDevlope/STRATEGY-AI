import { describe, expect, it } from "vitest";
import {
  DAILY_LIMITS,
  countPhrase,
  dayKey,
  limitReachedMessage,
  nextReset,
} from "@/lib/plans";

describe("dayKey", () => {
  it("uses the India-time date, not UTC", () => {
    // 20:00 UTC on 10 Dec is 01:30 on 11 Dec in India.
    expect(dayKey(new Date("2026-12-10T20:00:00Z"))).toBe("2026-12-11");
    // 18:00 UTC is 23:30 in India: still the same day.
    expect(dayKey(new Date("2026-12-10T18:00:00Z"))).toBe("2026-12-10");
  });
});

describe("nextReset", () => {
  it("returns the next midnight in India time", () => {
    // 23:30 IST on 10 Dec resets at 00:00 IST on 11 Dec = 18:30 UTC on 10 Dec.
    expect(nextReset(new Date("2026-12-10T18:00:00Z")).toISOString()).toBe("2026-12-10T18:30:00.000Z");
  });

  it("at exactly midnight, moves to the following midnight", () => {
    expect(nextReset(new Date("2026-12-10T18:30:00Z")).toISOString()).toBe("2026-12-11T18:30:00.000Z");
  });
});

describe("limits and messages", () => {
  it("free limits match the published plan", () => {
    expect(DAILY_LIMITS.free).toEqual({ resume: 1, analysis: 1, interview: 2, star: 5 });
  });

  it("Pro is never lower than free", () => {
    for (const [feature, limit] of Object.entries(DAILY_LIMITS.free)) {
      expect(DAILY_LIMITS.pro[feature as keyof typeof DAILY_LIMITS.free]).toBeGreaterThanOrEqual(limit);
    }
  });

  it("uses singular and plural", () => {
    expect(countPhrase("resume", 1)).toBe("1 resume");
    expect(countPhrase("star", 5)).toBe("5 STAR stories");
    expect(countPhrase("analysis", 2)).toBe("2 resume analyses");
  });

  it("points free users to Pricing, but not Pro users", () => {
    expect(limitReachedMessage("free", "interview")).toContain("2 mock interviews");
    expect(limitReachedMessage("free", "interview")).toContain("Pricing");
    expect(limitReachedMessage("pro", "interview")).not.toContain("Pricing");
  });
});
