import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentUserId } from "@/lib/session";
import AuthShell from "@/components/AuthShell";
import CredentialsForm from "@/components/CredentialsForm";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import OrDivider from "@/components/OrDivider";
import EmailLinkForm from "@/components/EmailLinkForm";
import { emailConfigured } from "@/lib/email";
import { MIN_PASSWORD_LENGTH } from "@/lib/users";
import { safeCallbackUrl } from "@/lib/safe-redirect";
import { loginWithPassword, sendSignInLink } from "./actions";

export const metadata: Metadata = {
  title: "Log in — Strategy-AI",
};

const ERRORS: Record<string, string> = {
  // Only hit when JS is off. Kept vague so it doesn't reveal which emails exist.
  CredentialsSignin:
    "Wrong email or password. If you signed up with Google, use the Google button.",
  OAuthAccountNotLinked:
    "That email is already linked to a different sign-in method.",
  AccessDenied: "Google sign-in was cancelled.",
  Configuration: "Google sign-in is unavailable right now. Use email and password, or try again later.",
  Verification: "That sign-in link has expired or was already used. Ask for a new one below.",
  EmailSignin: "We couldn't send the sign-in email. Try again in a minute.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  // currentUserId() also rejects a password session that was revoked.
  if (await currentUserId()) redirect("/dashboard");

  const { error, callbackUrl: rawCallback } = await searchParams;
  const callbackUrl = safeCallbackUrl(rawCallback);
  const signupHref =
    callbackUrl === "/dashboard" ? "/signup" : `/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  const message = error ? (ERRORS[error] ?? "Sign-in failed. Try again.") : null;

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Log in to Strategy-AI"
      subtitle="Pick up where you left off: your resumes, analyses and interview scorecards are saved."
      footer={
        <>
          New here?{" "}
          <Link href={signupHref} className="font-medium text-primary-fixed underline-offset-4 hover:underline">
            Create a free account
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* OAuth errors only; password errors show inside the form. */}
        {message ? (
          <p
            role="alert"
            className="text-body-sm text-error bg-error/10 border border-error/30 rounded-lg px-4 py-3"
          >
            {message}
          </p>
        ) : null}

        <CredentialsForm
          mode="login"
          action={loginWithPassword}
          callbackUrl={callbackUrl}
          minPasswordLength={MIN_PASSWORD_LENGTH}
        />

        <OrDivider />

        <GoogleSignInButton
          label="Log in with Google"
          callbackUrl={callbackUrl}
        />

        {emailConfigured() ? (
          <EmailLinkForm
            action={sendSignInLink}
            callbackUrl={callbackUrl}
            open={error === "Verification" || error === "EmailSignin"}
          />
        ) : null}
      </div>
    </AuthShell>
  );
}
