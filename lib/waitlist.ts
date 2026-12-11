import { getDb } from "@/lib/mongodb";

/** People who asked to hear when Pro launches. One entry per user. */
type WaitlistEntry = { _id: string; email: string; createdAt: Date };

async function waitlist() {
  return (await getDb()).collection<WaitlistEntry>("pro_waitlist");
}

export async function joinWaitlist(userId: string, email: string) {
  await (await waitlist()).updateOne(
    { _id: userId },
    { $setOnInsert: { email, createdAt: new Date() } },
    { upsert: true }
  );
}

export async function leaveWaitlist(userId: string) {
  await (await waitlist()).deleteOne({ _id: userId });
}

export async function isOnWaitlist(userId: string): Promise<boolean> {
  return Boolean(await (await waitlist()).findOne({ _id: userId }, { projection: { _id: 1 } }));
}
