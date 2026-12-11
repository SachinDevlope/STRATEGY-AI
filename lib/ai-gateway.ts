import { AsyncLocalStorage } from "node:async_hooks";
import { createHash } from "node:crypto";
import type { Collection } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { UserError } from "@/lib/errors";
import { dayKey, type Feature } from "@/lib/plans";
import { assertQuota, recordQuotaUse } from "@/lib/quota";

/**
 * Every AI call goes through here. It provides:
 * - a usage record per call (who, which tool, model, tokens, estimated cost);
 * - a global daily budget, so a bug or abuse can't run up an unbounded bill;
 * - a kill switch per tool (`npm run ai:switch`), effective within 30 seconds;
 * - a lock per user and tool, so a double click can't pay for the same work twice;
 * - the per-user daily limits from lib/plans.ts.
 */

export type AiFeature = Feature | "transcribe";

type AiContext = { userId: string; feature: AiFeature };

const context = new AsyncLocalStorage<AiContext>();

// ---------------------------------------------------------------------------
// Kill switch

type Settings = { _id: string; disabled?: string[]; updatedAt?: Date };

const SETTINGS_CACHE_MS = 30_000;
let settingsCache: { at: number; disabled: string[] } | undefined;

const PAUSED_MESSAGE =
  "This tool is paused for maintenance. Your saved work is safe. Try again a little later.";

/** Tools switched off, from the database (`npm run ai:switch`) and from AI_DISABLED. */
export async function disabledFeatures(): Promise<Set<string>> {
  if (!settingsCache || Date.now() - settingsCache.at > SETTINGS_CACHE_MS) {
    try {
      const doc = await (await getDb()).collection<Settings>("app_settings").findOne({ _id: "ai" });
      settingsCache = { at: Date.now(), disabled: doc?.disabled ?? [] };
    } catch (error) {
      // Keep the last known state rather than failing every request.
      console.error("Could not read the AI kill switch:", error);
      settingsCache = { at: Date.now(), disabled: settingsCache?.disabled ?? [] };
    }
  }
  const fromEnv = (process.env.AI_DISABLED ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return new Set([...fromEnv, ...settingsCache.disabled]);
}

async function assertFeatureOn(feature: AiFeature | undefined) {
  const off = await disabledFeatures();
  if (off.has("all") || (feature && off.has(feature))) throw new UserError(PAUSED_MESSAGE);
}

// ---------------------------------------------------------------------------
// Global daily budget

type DailyTotals = {
  _id: string;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  updatedAt: Date;
};

function envNumber(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

/** Defaults sized for a small launch; raise them with the env vars. */
export function dailyBudget() {
  return {
    calls: envNumber("AI_DAILY_CALL_LIMIT", 5_000),
    tokens: envNumber("AI_DAILY_TOKEN_LIMIT", 3_000_000),
  };
}

async function totalsCollection(): Promise<Collection<DailyTotals>> {
  return (await getDb()).collection<DailyTotals>("ai_daily_totals");
}

async function assertGlobalBudget() {
  const totals = await (await totalsCollection()).findOne({ _id: dayKey() });
  if (!totals) return;
  const budget = dailyBudget();
  if (totals.calls >= budget.calls || totals.inputTokens + totals.outputTokens >= budget.tokens) {
    console.error(`Daily AI budget reached for ${totals._id}:`, {
      calls: totals.calls,
      tokens: totals.inputTokens + totals.outputTokens,
    });
    throw new UserError(
      "Strategy-AI has reached its AI limit for today. Your saved work is safe. Try again after midnight India time."
    );
  }
}

// ---------------------------------------------------------------------------
// Usage records

/** US dollars per million tokens, from Groq's price list. Update when prices or models change. */
const PRICES: Record<string, { input: number; output: number }> = {
  "openai/gpt-oss-120b": { input: 0.15, output: 0.6 },
  "openai/gpt-oss-20b": { input: 0.075, output: 0.3 },
};

export type AiCall = {
  kind: "chat" | "transcription";
  model: string;
  inputTokens: number;
  outputTokens: number;
  durationMs: number;
  ok: boolean;
  /** Short hash of the system prompt, so results can be traced to a prompt version. */
  promptVersion?: string;
  audioBytes?: number;
};

type UsageRecord = AiCall & {
  userId: string | null;
  feature: AiFeature | "unknown";
  costUsd: number;
  createdAt: Date;
};

/** Usage records are kept for 180 days, then MongoDB deletes them. */
export const USAGE_RETENTION_DAYS = 180;

let usageIndexReady: Promise<unknown> | undefined;

async function usageCollection(): Promise<Collection<UsageRecord>> {
  const collection = (await getDb()).collection<UsageRecord>("ai_usage");
  usageIndexReady ??= Promise.all([
    collection.createIndex(
      { createdAt: 1 },
      { expireAfterSeconds: USAGE_RETENTION_DAYS * 24 * 60 * 60 }
    ),
    collection.createIndex({ userId: 1, createdAt: -1 }),
  ]).catch((error) => {
    usageIndexReady = undefined;
    console.error("Could not create the ai_usage indexes:", error);
  });
  return collection;
}

export function estimateCostUsd(call: Pick<AiCall, "model" | "inputTokens" | "outputTokens">): number {
  const price = PRICES[call.model];
  if (!price) return 0;
  return (call.inputTokens * price.input + call.outputTokens * price.output) / 1_000_000;
}

export function promptVersion(system: string | undefined): string | undefined {
  if (!system) return undefined;
  return createHash("sha256").update(system).digest("hex").slice(0, 8);
}

/** Checks the kill switch and the global budget. Called before every AI request. */
export async function beforeAiCall() {
  await assertFeatureOn(context.getStore()?.feature);
  await assertGlobalBudget();
}

/** Saves one call. Never throws: a lost record must not fail the user's request. */
export async function recordAiCall(call: AiCall) {
  const current = context.getStore();
  const costUsd = estimateCostUsd(call);
  try {
    await Promise.all([
      (await usageCollection()).insertOne({
        ...call,
        userId: current?.userId ?? null,
        feature: current?.feature ?? "unknown",
        costUsd,
        createdAt: new Date(),
      }),
      (await totalsCollection()).updateOne(
        { _id: dayKey() },
        {
          $inc: {
            calls: 1,
            inputTokens: call.inputTokens,
            outputTokens: call.outputTokens,
            costUsd,
          },
          $set: { updatedAt: new Date() },
        },
        { upsert: true }
      ),
    ]);
  } catch (error) {
    console.error("Could not record AI usage:", error);
  }
}

// ---------------------------------------------------------------------------
// Duplicate-click lock

type Lock = { _id: string; expiresAt: Date };

/** Longer than any single generation; a crashed request frees the lock after this. */
const LOCK_MS = 3 * 60 * 1000;

let lockIndexReady: Promise<unknown> | undefined;

async function locks(): Promise<Collection<Lock>> {
  const collection = (await getDb()).collection<Lock>("ai_locks");
  lockIndexReady ??= collection
    .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
    .catch(() => (lockIndexReady = undefined));
  return collection;
}

async function acquireLock(key: string): Promise<boolean> {
  const now = new Date();
  try {
    // Takes a missing or expired lock. A live one makes the upsert hit a duplicate _id.
    await (await locks()).updateOne(
      { _id: key, expiresAt: { $lt: now } },
      { $set: { expiresAt: new Date(now.getTime() + LOCK_MS) } },
      { upsert: true }
    );
    return true;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return false;
    }
    throw error;
  }
}

async function releaseLock(key: string) {
  await (await locks()).deleteOne({ _id: key });
}

// ---------------------------------------------------------------------------

export type AiTaskOptions = {
  userId: string;
  feature: AiFeature;
  /** Count one use of this daily limit when the task succeeds. */
  quota?: Feature;
  /** One run at a time per user and tool. On by default; off for voice phrases. */
  lock?: boolean;
};

/**
 * Runs `task` with every check above. Each AI call inside it is recorded
 * against this user and tool. A daily-limit use is counted only on success.
 */
export async function runAiTask<T>(options: AiTaskOptions, task: () => Promise<T>): Promise<T> {
  const { userId, feature, quota, lock = true } = options;

  await assertFeatureOn(feature);
  await assertGlobalBudget();
  if (quota) await assertQuota(userId, quota);

  const lockKey = `${userId}:${feature}`;
  if (lock && !(await acquireLock(lockKey))) {
    throw new UserError(
      "That's already running, probably from a double click or another tab. Wait for it to finish."
    );
  }

  try {
    const result = await context.run({ userId, feature }, task);
    if (quota) await recordQuotaUse(userId, quota);
    return result;
  } finally {
    if (lock) {
      await releaseLock(lockKey).catch((error) => console.error("Could not release an AI lock:", error));
    }
  }
}
