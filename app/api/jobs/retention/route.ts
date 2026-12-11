import { handleSchedule } from "@vercel/schedules";
import { runRetentionCleanup } from "@/lib/retention";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Daily data-retention cleanup, run by Vercel Schedules (see vercel.json).
 * A second run within 6 hours does nothing, so an extra trigger is harmless.
 */
export const POST = handleSchedule(async (metadata) => {
  const report = await runRetentionCleanup();
  console.log(`Retention cleanup ${metadata.executionId}:`, JSON.stringify(report));
});
