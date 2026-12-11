"use server";

import { auth, signOut } from "@/auth";
import { deleteUserData } from "@/lib/account";
import { UserError, userMessage } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";
import { requireUserId } from "@/lib/session";

export type DeleteAccountResult = { ok: false; error: string };

/** Deletes the account and all its data, then signs out. Only returns on failure. */
export async function deleteAccountAction(): Promise<DeleteAccountResult> {
  let userId: string;
  try {
    userId = await requireUserId();
    await rateLimit(`delete-account:${userId}`, 5, 60 * 60);
    const email = (await auth())?.user?.email;
    if (!email) throw new UserError("Sign in again, then try deleting your account.");
    await deleteUserData(userId, email);
  } catch (error) {
    return {
      ok: false,
      error: userMessage(error, "Your account could not be deleted. Nothing was lost; try again."),
    };
  }
  // Outside the try: signOut redirects by throwing.
  await signOut({ redirectTo: "/goodbye" });
  return { ok: false, error: "Signed out." };
}
