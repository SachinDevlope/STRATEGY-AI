import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentUserId } from "@/lib/session";
import AuthShell from "@/components/AuthShell";
import CredentialsForm from "@/components/CredentialsForm";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import OrDivider from "@/components/OrDivider";
import { MIN_PASSWORD_LENGTH } from "@/lib/users";
import { MIN_AGE } from "@/lib/legal";
import { safeCallbackUrl } from "@/lib/safe-redirect";
import { signUpWithPassword } from "./actions";

export const metadata: Metadata = {
  title: "Sign up — Strategy-AI",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  // currentUserId() also rejects a password session that was revoked.
  if (await currentUserId()) redirect("/dashboard");

  const callbackUrl = safeCallbackUrl((await searchParams).callbackUrl);
  const loginHref =
    callbackUrl === "/dashboard" ? "/login" : `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  return (
    <AuthShell
      eyebrow="Get started"
      title="Create your Strategy-AI account"
      subtitle="Build an ATS-friendly resume, check it against a job description and practise with a live AI interviewer."
      footer={
        <>
          Already have an account?{" "}
          <Link href={loginHref} className="font-medium text-primary-fixed underline-offset-4 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <CredentialsForm
          mode="signup"
          action={signUpWithPassword}
          callbackUrl={callbackUrl}
          minPasswordLength={MIN_PASSWORD_LENGTH}
        />

        <OrDivider />

        <GoogleSignInButton label="Sign up with Google" callbackUrl={callbackUrl} />

        <p className="text-body-sm text-on-surface-variant">
          By creating an account, you agree to our{" "}
          <Link href="/terms" className="font-medium text-primary-fixed underline underline-offset-4">
            Terms of Use
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="font-medium text-primary-fixed underline underline-offset-4">
            Privacy Policy
          </Link>
          , and confirm you are at least {MIN_AGE} (or have a parent&rsquo;s consent if under 18).
        </p>
      </div>
    </AuthShell>
  );
}
