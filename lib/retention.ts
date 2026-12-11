import { getDb } from "@/lib/mongodb";
import { deleteBlobs, listBlobs } from "@/lib/blob";
import { USAGE_RETENTION_DAYS } from "@/lib/ai-gateway";

/**
 * How long each kind of data is kept. The privacy policy reads these values,
 * so the policy and the cleanup job can't drift apart.
 */
export const RETENTION = {
  /** Uploaded resume PDFs. The analysis report itself stays. */
  uploadedPdfDays: 90,
  /** An upload that never became an analysis (tab closed mid-way). */
  orphanUploadHours: 24,
  /** Unfinished resume-builder answers nobody has touched. */
  draftDays: 180,
  /** Per-call AI usage records (no prompts or answers, only counts and cost). */
  usageDays: USAGE_RETENTION_DAYS,
  /** Daily usage counters behind the plan limits. */
  dailyCounterDays: 30,
} as const;

const DAY_MS = 24 * 60 * 60 * 1000;
const UPLOAD_ROOT = "resume-uploads/";

/** Public triggers are harmless: a run within this window is skipped. */
const MIN_GAP_MS = 6 * 60 * 60 * 1000;

export type RetentionReport = {
  skipped?: boolean;
  pdfsDeleted: number;
  orphansDeleted: number;
  draftsDeleted: number;
  tokensDeleted: number;
};

/**
 * Deletes data past its retention time. Safe to run repeatedly. Records with
 * a time limit set by a TTL index (usage records, counters, rate limits) are
 * removed by MongoDB itself and aren't handled here.
 */
export async function runRetentionCleanup(now = new Date()): Promise<RetentionReport> {
  const db = await getDb();

  // Claim this run; a second trigger within the gap does nothing.
  const claimed = await db
    .collection<{ _id: string; lastRunAt: Date }>("app_settings")
    .findOneAndUpdate(
      { _id: "retention-run", lastRunAt: { $lt: new Date(now.getTime() - MIN_GAP_MS) } },
      { $set: { lastRunAt: now } },
      { upsert: true, returnDocument: "after" }
    )
    .catch((error: unknown) => {
      if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
        return null;
      }
      throw error;
    });
  if (!claimed) {
    return { skipped: true, pdfsDeleted: 0, orphansDeleted: 0, draftsDeleted: 0, tokensDeleted: 0 };
  }

  const analyses = db.collection("resume_analyses");

  // 1. PDFs older than the limit: delete the file, keep the report.
  const pdfCutoff = new Date(now.getTime() - RETENTION.uploadedPdfDays * DAY_MS);
  const expired = await analyses
    .find(
      { resumePathname: { $exists: true }, createdAt: { $lt: pdfCutoff } },
      { projection: { resumePathname: 1 } }
    )
    .toArray();
  const expiredPaths = expired.map((doc) => String(doc.resumePathname));
  if (expiredPaths.length) {
    await deleteBlobs(expiredPaths);
    await analyses.updateMany(
      { _id: { $in: expired.map((doc) => doc._id) } },
      { $unset: { resumePathname: "", resumeUrl: "" }, $set: { fileDeletedAt: now } }
    );
  }

  // 2. Uploads no analysis points to, once they're old enough not to be mid-flow.
  let orphansDeleted = 0;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const orphanCutoff = now.getTime() - RETENTION.orphanUploadHours * 60 * 60 * 1000;
    const old = (await listBlobs(UPLOAD_ROOT)).filter(
      (blob) => blob.uploadedAt.getTime() < orphanCutoff
    );
    if (old.length) {
      const referenced = new Set(
        (
          await analyses
            .find(
              { resumePathname: { $in: old.map((blob) => blob.pathname) } },
              { projection: { resumePathname: 1 } }
            )
            .toArray()
        ).map((doc) => String(doc.resumePathname))
      );
      const orphans = old.map((blob) => blob.pathname).filter((path) => !referenced.has(path));
      await deleteBlobs(orphans);
      orphansDeleted = orphans.length;
    }
  }

  // 3. Resume-builder drafts nobody has touched.
  const draftCutoff = new Date(now.getTime() - RETENTION.draftDays * DAY_MS);
  const drafts = await db.collection("resume_drafts").deleteMany({ updatedAt: { $lt: draftCutoff } });

  // 4. Expired sign-in links (Auth.js leaves them behind).
  const tokens = await db.collection("auth_verification_tokens").deleteMany({ expires: { $lt: now } });

  return {
    pdfsDeleted: expiredPaths.length,
    orphansDeleted,
    draftsDeleted: drafts.deletedCount,
    tokensDeleted: tokens.deletedCount,
  };
}
