/**
 * Plans and daily limits. Pure data and date maths, so it runs anywhere
 * (server, client components, tests).
 */

export type Plan = "free" | "pro";

/** The AI tools that count toward a daily limit. */
export type Feature = "resume" | "analysis" | "interview" | "star";

export const FEATURES: readonly Feature[] = ["resume", "analysis", "interview", "star"];

/** How each tool reads in a sentence: "1 resume", "2 mock interviews". */
export const FEATURE_NAMES: Record<Feature, { one: string; many: string; href: string }> = {
  resume: { one: "resume", many: "resumes", href: "/dashboard/resume/new" },
  analysis: { one: "resume analysis", many: "resume analyses", href: "/dashboard/resume/analyze" },
  interview: { one: "mock interview", many: "mock interviews", href: "/dashboard/interview" },
  star: { one: "STAR story", many: "STAR stories", href: "/dashboard/star" },
};

/** Uses per day. A day starts at midnight India time. */
export const DAILY_LIMITS: Record<Plan, Record<Feature, number>> = {
  // Enough to fix a resume and check it again the same day.
  free: { resume: 2, analysis: 3, interview: 2, star: 5 },
  pro: { resume: 10, analysis: 20, interview: 20, star: 50 },
};

/** Pro prices in rupees, GST included (prices shown to consumers in India must include it). */
export const PRO_PRICE = { monthly: 199, yearly: 1990 } as const;

export function isPlan(value: unknown): value is Plan {
  return value === "free" || value === "pro";
}

export function countPhrase(feature: Feature, count: number): string {
  const name = FEATURE_NAMES[feature];
  return `${count} ${count === 1 ? name.one : name.many}`;
}

// India has no daylight saving, so a fixed offset is exact.
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The India-time calendar day, e.g. "2026-12-11". Used as the counter key. */
export function dayKey(at: Date = new Date()): string {
  return new Date(at.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** The next midnight in India time, when daily limits reset. */
export function nextReset(at: Date = new Date()): Date {
  const istMidnight = Math.floor((at.getTime() + IST_OFFSET_MS) / DAY_MS + 1) * DAY_MS;
  return new Date(istMidnight - IST_OFFSET_MS);
}

/** The message shown when a daily limit is used up. */
export function limitReachedMessage(plan: Plan, feature: Feature): string {
  const limit = DAILY_LIMITS[plan][feature];
  const used = `You've used today's ${countPhrase(feature, limit)}`;
  if (plan === "pro") return `${used}. The limit resets at midnight India time.`;
  return `${used} on the free plan. The limit resets at midnight India time, or see Pricing for Pro.`;
}
