import { beforeEach, describe, expect, it, vi } from "vitest";

// In-memory stand-in for the few MongoDB operations the gateway uses.
type Doc = Record<string, unknown> & { _id: unknown };
const store = new Map<string, Map<unknown, Doc>>();

function matches(doc: Doc, filter: Record<string, unknown>) {
  return Object.entries(filter).every(([key, condition]) => {
    const value = doc[key];
    if (condition && typeof condition === "object" && "$lt" in condition) {
      return value instanceof Date && value < (condition as { $lt: Date }).$lt;
    }
    return value === condition;
  });
}

function setPath(doc: Record<string, unknown>, path: string, apply: (old: unknown) => unknown) {
  const parts = path.split(".");
  let node = doc;
  for (const part of parts.slice(0, -1)) node = (node[part] ??= {}) as Record<string, unknown>;
  const last = parts[parts.length - 1];
  node[last] = apply(node[last]);
}

function collection(name: string) {
  if (!store.has(name)) store.set(name, new Map());
  const docs = store.get(name)!;
  return {
    createIndex: async () => "ok",
    findOne: async (filter: Record<string, unknown>) =>
      [...docs.values()].find((doc) => matches(doc, filter)) ?? null,
    insertOne: async (doc: Record<string, unknown>) => {
      const _id = doc._id ?? Math.random();
      docs.set(_id, { ...doc, _id });
    },
    deleteOne: async (filter: Record<string, unknown>) => {
      const found = [...docs.values()].find((doc) => matches(doc, filter));
      if (found) docs.delete(found._id);
    },
    updateOne: async (
      filter: Record<string, unknown>,
      update: Record<string, Record<string, unknown>>,
      options?: { upsert?: boolean }
    ) => {
      let doc = [...docs.values()].find((d) => matches(d, filter));
      if (!doc) {
        if (!options?.upsert) return;
        if (docs.has(filter._id)) throw Object.assign(new Error("duplicate key"), { code: 11000 });
        doc = { _id: filter._id, ...(update.$setOnInsert ?? {}) };
        docs.set(doc._id, doc);
      }
      for (const [key, value] of Object.entries(update.$set ?? {})) setPath(doc, key, () => value);
      for (const [key, value] of Object.entries(update.$inc ?? {})) {
        setPath(doc, key, (old) => Number(old ?? 0) + Number(value));
      }
    },
  };
}

vi.mock("@/lib/mongodb", () => ({
  getDb: async () => ({ collection }),
}));
vi.mock("@/lib/users", () => ({
  getUserPlan: async () => "free",
}));

const { runAiTask, recordAiCall, estimateCostUsd, promptVersion } = await import("@/lib/ai-gateway");
const { dayKey } = await import("@/lib/plans");

beforeEach(() => {
  store.clear();
  delete process.env.AI_DISABLED;
  delete process.env.AI_DAILY_CALL_LIMIT;
});

describe("runAiTask", () => {
  it("counts a use only when the task succeeds", async () => {
    await expect(
      runAiTask({ userId: "u1", feature: "resume", quota: "resume" }, async () => {
        throw new Error("model failed");
      })
    ).rejects.toThrow("model failed");

    // The failure used none of the free plan's 2 resumes: both still work.
    for (const attempt of ["first", "second"]) {
      await expect(
        runAiTask({ userId: "u1", feature: "resume", quota: "resume" }, async () => attempt)
      ).resolves.toBe(attempt);
    }

    // Now they're used up.
    await expect(
      runAiTask({ userId: "u1", feature: "resume", quota: "resume" }, async () => "again")
    ).rejects.toThrow(/today's 2 resumes/);
  });

  it("refuses a second run of the same tool while the first is still going", async () => {
    let finish!: () => void;
    const first = runAiTask({ userId: "u2", feature: "star" }, () => new Promise<void>((r) => (finish = r)));
    // Let the first run take its lock.
    await new Promise((r) => setTimeout(r, 0));

    await expect(runAiTask({ userId: "u2", feature: "star" }, async () => "dup")).rejects.toThrow(
      /already running/
    );
    // Another user, or another tool, is not blocked.
    await expect(runAiTask({ userId: "u3", feature: "star" }, async () => "ok")).resolves.toBe("ok");

    finish();
    await first;
    // Lock released: the same user can run again.
    await expect(runAiTask({ userId: "u2", feature: "star" }, async () => "next")).resolves.toBe("next");
  });

  it("lets voice phrases overlap when the lock is off", async () => {
    let finish!: () => void;
    const first = runAiTask({ userId: "u4", feature: "transcribe", lock: false }, () => new Promise<void>((r) => (finish = r)));
    await expect(
      runAiTask({ userId: "u4", feature: "transcribe", lock: false }, async () => "second")
    ).resolves.toBe("second");
    finish();
    await first;
  });

  it("stops a tool switched off with AI_DISABLED, and everything with 'all'", async () => {
    process.env.AI_DISABLED = "interview";
    await expect(runAiTask({ userId: "u5", feature: "interview" }, async () => "x")).rejects.toThrow(/paused/);
    await expect(runAiTask({ userId: "u5", feature: "star" }, async () => "ok")).resolves.toBe("ok");

    process.env.AI_DISABLED = "all";
    await expect(runAiTask({ userId: "u5", feature: "star" }, async () => "x")).rejects.toThrow(/paused/);
  });

  it("stops every tool once the global daily budget is spent", async () => {
    process.env.AI_DAILY_CALL_LIMIT = "2";
    const call = { kind: "chat" as const, model: "m", inputTokens: 1, outputTokens: 1, durationMs: 1, ok: true };
    await recordAiCall(call);
    await recordAiCall(call);
    expect(store.get("ai_daily_totals")?.get(dayKey())?.calls).toBe(2);

    await expect(runAiTask({ userId: "u6", feature: "star" }, async () => "x")).rejects.toThrow(
      /AI limit for today/
    );
  });

  it("records each call against the user and tool running it", async () => {
    await runAiTask({ userId: "u7", feature: "analysis" }, () =>
      recordAiCall({
        kind: "chat",
        model: "openai/gpt-oss-120b",
        inputTokens: 1_000_000,
        outputTokens: 0,
        durationMs: 5,
        ok: true,
      })
    );
    const [record] = store.get("ai_usage")!.values();
    expect(record).toMatchObject({ userId: "u7", feature: "analysis", costUsd: 0.15 });
  });
});

describe("helpers", () => {
  it("estimates cost from the price table, and 0 for unknown models", () => {
    expect(estimateCostUsd({ model: "openai/gpt-oss-120b", inputTokens: 1_000_000, outputTokens: 1_000_000 })).toBeCloseTo(0.75);
    expect(estimateCostUsd({ model: "unknown", inputTokens: 10, outputTokens: 10 })).toBe(0);
  });

  it("gives the same prompt the same short version, and a changed prompt a new one", () => {
    expect(promptVersion("You are a resume writer.")).toBe(promptVersion("You are a resume writer."));
    expect(promptVersion("You are a resume writer.")).not.toBe(promptVersion("You are a resume editor."));
    expect(promptVersion("x")).toHaveLength(8);
    expect(promptVersion(undefined)).toBeUndefined();
  });
});
