import type { Collection } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { UserError } from "@/lib/errors";
import {
  DAILY_LIMITS,
  FEATURES,
  dayKey,
  limitReachedMessage,
  nextReset,
  type Feature,
  type Plan,
} from "@/lib/plans";
import { getUserPlan } from "@/lib/users";

/** One user's successful uses on one India-time day. */
type DailyUsage = {
  _id: string;
  userId: string;
  day: string;
  counts: Partial<Record<Feature, number>>;
  /** MongoDB deletes the counter 30 days after its day ends. */
  expiresAt: Date;
};

const KEEP_COUNTERS_MS = 30 * 24 * 60 * 60 * 1000;

let indexReady: Promise<unknown> | undefined;

async function counters(): Promise<Collection<DailyUsage>> {
  const collection = (await getDb()).collection<DailyUsage>("daily_usage");
  indexReady ??= Promise.all([
    collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    collection.createIndex({ userId: 1 }),
  ]).catch((error) => {
    indexReady = undefined;
    console.error("Could not create the daily_usage indexes:", error);
  });
  return collection;
}

export type UsageToday = {
  plan: Plan;
  used: Record<Feature, number>;
  limits: Record<Feature, number>;
  resetsAt: Date;
};

export async function getUsageToday(userId: string): Promise<UsageToday> {
  const [plan, doc] = await Promise.all([
    getUserPlan(userId),
    (await counters()).findOne({ _id: `${userId}:${dayKey()}` }),
  ]);
  const used = Object.fromEntries(FEATURES.map((f) => [f, doc?.counts[f] ?? 0])) as Record<
    Feature,
    number
  >;
  return { plan, used, limits: DAILY_LIMITS[plan], resetsAt: nextReset() };
}

/** Throws a UserError when today's limit for `feature` is used up. */
export async function assertQuota(userId: string, feature: Feature) {
  const { plan, used, limits } = await getUsageToday(userId);
  if (used[feature] >= limits[feature]) {
    throw new UserError(limitReachedMessage(plan, feature));
  }
}

/** Counts one successful use. Failed generations are never counted. */
export async function recordQuotaUse(userId: string, feature: Feature) {
  const day = dayKey();
  await (await counters()).updateOne(
    { _id: `${userId}:${day}` },
    {
      $inc: { [`counts.${feature}`]: 1 },
      $setOnInsert: { userId, day, expiresAt: new Date(nextReset().getTime() + KEEP_COUNTERS_MS) },
    },
    { upsert: true }
  );
}
