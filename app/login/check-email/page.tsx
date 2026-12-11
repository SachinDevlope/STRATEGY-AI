import Link from "next/link";
import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import { SIGN_IN_LINK_MINUTES } from "@/lib/email";

export const metadata: Metadata = {
  title: "Check your email — Strategy-AI",
};

/** Auth.js sends people here after it emails a sign-in link. */
export default function CheckEmailPage() {
  return (
    <AuthShell
      eyebrow="Almost there"
      title="Check your email"
      subtitle="We sent you a sign-in link. Open it on this device to continue."
      footer={
        <>
          Wrong address or no email?{" "}
          <Link
            href="/login#email-link"
            className="font-medium text-primary-fixed underline-offset-4 hover:underline"
          >
            Send another link
          </Link>
        </>
      }
    >
      <div role="status" className="glass-panel rounded-xl p-5 flex gap-4">
        <span aria-hidden className="w-11 h-11 shrink-0 rounded-xl bg-mint flex items-center justify-center">
          <span className="material-symbols-outlined text-[22px] text-primary-fixed">mark_email_read</span>
        </span>
        <ul className="flex flex-col gap-2 text-body-sm text-on-surface-variant list-disc pl-4">
          <li>The link works once and expires in {SIGN_IN_LINK_MINUTES} minutes.</li>
          <li>It can take a minute to arrive. Check your spam or promotions folder too.</li>
          <li>You can close this tab once you&apos;ve opened the link.</li>
        </ul>
      </div>
    </AuthShell>
  );
}
