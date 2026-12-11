import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { deleteBlobs, listBlobs } from "@/lib/blob";
import { uploadPrefix } from "@/lib/analysis";

/** Collections of per-user documents keyed by a string `userId` field. */
const USER_COLLECTIONS = [
  "resumes",
  "job_descriptions",
  "resume_analyses",
  "mock_interviews",
  "star_stories",
  "daily_usage",
  "ai_usage",
] as const;

/** Collections whose _id is the user id. */
const SINGLE_DOC_COLLECTIONS = ["resume_drafts", "pro_waitlist"] as const;

/** The adapter stores userId as an ObjectId; match the string form too. */
function idForms(userId: string) {
  return ObjectId.isValid(userId) ? [userId, new ObjectId(userId)] : [userId];
}

/**
 * Everything stored about a user, as plain JSON (the DPDP right to a copy).
 * Secrets are left out: the password hash and OAuth tokens.
 */
export async function exportUserData(userId: string) {
  const db = await getDb();
  const ids = idForms(userId);

  const user = ObjectId.isValid(userId)
    ? await db.collection("auth_users").findOne({ _id: new ObjectId(userId) })
    : null;
  const accounts = await db
    .collection("auth_accounts")
    .find(
      { userId: { $in: ids } },
      { projection: { provider: 1, type: 1, providerAccountId: 1, _id: 0 } }
    )
    .toArray();

  const collections: Record<string, unknown> = {};
  for (const name of USER_COLLECTIONS) {
    collections[name] = await db
      .collection(name)
      .find({ userId })
      .project({ userId: 0, resumeUrl: 0, resumePathname: 0 })
      .toArray();
  }
  for (const name of SINGLE_DOC_COLLECTIONS) {
    collections[name] = await db.collection<{ _id: string }>(name).findOne({ _id: userId });
  }

  return {
    exportedAt: new Date().toISOString(),
    account: user
      ? {
          name: user.name ?? null,
          email: user.email,
          emailVerified: user.emailVerified ?? null,
          image: user.image ?? null,
          plan: user.plan ?? "free",
          hasPassword: Boolean(user.passwordHash),
          signInMethods: accounts.map((a) => a.provider),
        }
      : null,
    ...collections,
  };
}

/**
 * Deletes the account and everything linked to it, immediately.
 * Files go first: if anything fails midway, the account still exists and the
 * user can retry, instead of leaving files nobody can reach.
 */
export async function deleteUserData(userId: string, email: string) {
  const db = await getDb();
  const ids = idForms(userId);

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const files = await listBlobs(uploadPrefix(userId));
    await deleteBlobs(files.map((file) => file.pathname));
  }

  for (const name of USER_COLLECTIONS) {
    await db.collection(name).deleteMany({ userId });
  }
  for (const name of SINGLE_DOC_COLLECTIONS) {
    await db.collection<{ _id: string }>(name).deleteOne({ _id: userId });
  }

  await db.collection("auth_verification_tokens").deleteMany({ identifier: email });
  await db.collection("auth_sessions").deleteMany({ userId: { $in: ids } });
  await db.collection("auth_accounts").deleteMany({ userId: { $in: ids } });
  // Last, so a partial failure leaves a working account to retry from.
  if (ObjectId.isValid(userId)) {
    await db.collection("auth_users").deleteOne({ _id: new ObjectId(userId) });
  }
}

/** How this user can sign in, for the account page. */
export async function signInMethods(userId: string): Promise<{ password: boolean; google: boolean }> {
  if (!ObjectId.isValid(userId)) return { password: false, google: false };
  const db = await getDb();
  const [user, google] = await Promise.all([
    db.collection("auth_users").findOne({ _id: new ObjectId(userId) }, { projection: { passwordHash: 1 } }),
    db.collection("auth_accounts").countDocuments({ userId: { $in: idForms(userId) }, provider: "google" }),
  ]);
  return { password: Boolean(user?.passwordHash), google: google > 0 };
}
