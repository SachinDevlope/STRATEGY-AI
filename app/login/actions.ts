"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { UserError } from "@/lib/errors";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { normalizeEmail } from "@/lib/users";
import { safeCallbackUrl } from "@/lib/safe-redirect";
import { emailConfigured } from "@/lib/email";

/** Form state. `error: null` = nothing failed yet. */
export type CredentialsFormState = { error: string | null };

export async function loginWithPassword(
  _prev: CredentialsFormState,
  formData: FormData
): Promise<CredentialsFormState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const callbackUrl = safeCallbackUrl(formData.get("callbackUrl"));

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  try {
    // Per IP and per email, so one address can't be brute-forced from many IPs.
    await rateLimit(`login-ip:${await clientIp()}`, 30, 15 * 60);
    await rateLimit(`login-email:${email}`, 10, 15 * 60);
  } catch (error) {
    if (error instanceof UserError) return { error: error.message };
    throw error;
  }

  try {
    await signIn("credentials", { email, password, redirectTo: callbackUrl });
  } catch (error) {
    // Success throws NEXT_REDIRECT, so only AuthError is a real failure.
    if (error instanceof AuthError) {
      return {
        error:
          error.type === "CredentialsSignin"
            ? // Vague on purpose: don't reveal which emails exist.
              "Wrong email or password. If you signed up with Google, use the Google button."
            : "Sign-in failed. Try again.",
      };
    }
    throw error;
  }

  return { error: null };
}

/** Emails a sign-in link (Auth.js Nodemailer provider), then shows /login/check-email. */
export async function sendSignInLink(
  _prev: CredentialsFormState,
  formData: FormData
): Promise<CredentialsFormState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const callbackUrl = safeCallbackUrl(formData.get("callbackUrl"));

  if (!emailConfigured()) {
    return { error: "Email sign-in is not available right now. Use your password or Google." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { error: "Enter a valid email address." };
  }

  try {
    // Each link is a real email: keep this tight so nobody can flood an inbox.
    await rateLimit(`link-ip:${await clientIp()}`, 10, 60 * 60);
    await rateLimit(`link-email:${email}`, 3, 15 * 60);
  } catch (error) {
    if (error instanceof UserError) return { error: error.message };
    throw error;
  }

  try {
    await signIn("nodemailer", { email, redirectTo: callbackUrl });
  } catch (error) {
    // Success throws NEXT_REDIRECT to the check-email page.
    if (error instanceof AuthError) {
      console.error("Sign-in email failed:", error.type);
      return { error: "We couldn't send the email. Check the address and try again in a minute." };
    }
    throw error;
  }

  return { error: null };
}
