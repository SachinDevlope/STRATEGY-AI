"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { CredentialsFormState } from "@/app/login/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full h-12 rounded-lg border border-outline-variant bg-white text-ink font-medium hover:bg-surface-container hover:border-mint-line disabled:opacity-60 disabled:cursor-wait transition-colors"
    >
      {pending ? "Sending…" : "Email me a sign-in link"}
    </button>
  );
}

/**
 * Password-free sign-in. Also how someone gets back in after forgetting
 * their password. Collapsed by default so the page stays short.
 */
export default function EmailLinkForm({
  action,
  callbackUrl,
  open = false,
}: {
  action: (state: CredentialsFormState, formData: FormData) => Promise<CredentialsFormState>;
  callbackUrl: string;
  open?: boolean;
}) {
  const [state, formAction] = useActionState(action, { error: null });

  return (
    <details
      id="email-link"
      open={open || Boolean(state.error)}
      className="group rounded-xl border border-outline-variant bg-white"
    >
      <summary className="flex items-center justify-between gap-3 min-h-12 px-4 cursor-pointer list-none text-body-md font-medium text-ink [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2.5">
          <span aria-hidden className="material-symbols-outlined text-[20px] text-primary-fixed">
            mail
          </span>
          Forgot your password? Sign in by email
        </span>
        <span
          aria-hidden
          className="material-symbols-outlined text-[20px] text-on-surface-variant transition-transform group-open:rotate-180"
        >
          expand_more
        </span>
      </summary>

      <form action={formAction} className="flex flex-col gap-4 px-4 pb-4 pt-1">
        <p className="text-body-sm text-on-surface-variant">
          We&apos;ll email you a link that signs you in, no password needed. New here? The link
          creates your account.
        </p>

        {state.error ? (
          <p
            role="alert"
            className="text-body-sm text-error bg-error/10 border border-error/30 rounded-lg px-4 py-3"
          >
            {state.error}
          </p>
        ) : null}

        <input type="hidden" name="callbackUrl" value={callbackUrl} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="link-email" className="text-body-sm font-medium text-ink">
            Email
          </label>
          <input
            id="link-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            className="w-full bg-surface-container-lowest border border-outline-variant focus:border-surface-tint focus:outline-none rounded-lg px-4 h-12 text-body-md text-on-surface placeholder:text-outline transition-colors"
          />
        </div>

        <SubmitButton />

        <p className="text-[13px] text-on-surface-variant">
          New accounts agree to the{" "}
          <Link href="/terms" className="underline underline-offset-4 hover:text-primary-fixed">
            Terms of Use
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-primary-fixed">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </details>
  );
}
