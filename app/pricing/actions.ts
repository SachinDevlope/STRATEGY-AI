"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { userMessage } from "@/lib/errors";
import { requireUserId } from "@/lib/session";
import { joinWaitlist, leaveWaitlist } from "@/lib/waitlist";

export type WaitlistState = { joined: boolean; error: string | null };

export async function toggleWaitlistAction(prev: WaitlistState): Promise<WaitlistState> {
  try {
    const userId = await requireUserId();
    if (prev.joined) {
      await leaveWaitlist(userId);
    } else {
      const email = (await auth())?.user?.email;
      if (!email) return { joined: false, error: "Sign in again to join the waitlist." };
      await joinWaitlist(userId, email);
    }
    revalidatePath("/pricing");
    return { joined: !prev.joined, error: null };
  } catch (error) {
    return { joined: prev.joined, error: userMessage(error, "That didn't work. Try again.") };
  }
}
